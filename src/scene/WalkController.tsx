import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { jerusalemSoundscape } from '../core/soundscape';
import {
  buildHarmonizedCurve,
  getWalkSurfaceY,
  harmonizeWalkPoint,
  WALK_EYE_HEIGHT,
} from '../core/walkSurface';
import { findWalkById } from '../data/walks';
import { useAppStore } from '../store/useAppStore';

const LOOK_SENSITIVITY = 0.0042;
const MAX_PITCH = Math.PI * 0.36; // ~65 degrees up/down when free-looking
const WALK_AUTO_PITCH_MAX = 0.22; // ~12.6 degrees max auto-pitch while walking on stairs/slopes

/**
 * Eye-level Walk Camera Controller + Ground-Harmonized 3D Walk Path Visuals.
 * - Samples true walkable surfaces (Temple Mount esplanade, Southern Steps, Robinson's Arch
 *   staircase, Wilson's Arch, hero podiums, bedrock) so the camera never clips underground or
 *   slices through solid retaining walls.
 * - Uses a gentle elevated arc when teleporting between distant stops so transitions stay clear
 *   of intermediate buildings.
 * - Smoothly clamps look-ahead pitch while walking and supports free 360-degree drag-to-look.
 * - Syncs optional procedural Web Audio ambient soundscape (off by default).
 */
export const WalkController: React.FC = () => {
  const { camera, gl } = useThree();
  const mode = useAppStore((s) => s.mode);
  const activeWalkId = useAppStore((s) => s.activeWalkId);
  const activeStopIndex = useAppStore((s) => s.activeStopIndex);
  const isWalking = useAppStore((s) => s.isWalking);
  const walkSpeed = useAppStore((s) => s.walkSpeed);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setWalkStop = useAppStore((s) => s.setWalkStop);
  const setIsWalking = useAppStore((s) => s.setIsWalking);
  const setWalkProgress = useAppStore((s) => s.setWalkProgress);

  const walk = useMemo(() => findWalkById(activeWalkId), [activeWalkId]);
  const currentStop = walk?.stops[activeStopIndex];
  const nextStop = walk?.stops[activeStopIndex + 1];

  // Camera yaw/pitch state for free look-around
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const transitionElapsedRef = useRef(0);
  const transitionDurationRef = useRef(1.25);
  const transitionStartPosRef = useRef(new THREE.Vector3());
  const transitionPeakYRef = useRef(0);
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const currentLookRef = useRef(new THREE.Vector3());

  // Path traversal state
  const progressRef = useRef(0);
  const lastReportedProgressRef = useRef(0);
  const draggingRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const tempEuler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempDir = useMemo(() => new THREE.Vector3(), []);
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempAhead = useMemo(() => new THREE.Vector3(), []);
  const tempNextLook = useMemo(() => new THREE.Vector3(), []);

  // Build ground-harmonized centripetal Catmull-Rom curve for current stop -> next stop
  const activeCurve = useMemo(() => {
    if (!currentStop || !nextStop) return null;
    return buildHarmonizedCurve(currentStop.position, currentStop.pathToNext, nextStop.position);
  }, [currentStop, nextStop]);

  const activeCurveLength = useMemo(
    () => (activeCurve ? Math.max(1, activeCurve.getLength()) : 1),
    [activeCurve],
  );

  // Full walk trail points resting cleanly 0.25 m above the actual walkable surface
  const fullTrailPoints = useMemo(() => {
    if (!walk) return [];
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < walk.stops.length; i++) {
      const st = walk.stops[i];
      const next = walk.stops[i + 1];
      if (!next) break;
      const curve = buildHarmonizedCurve(st.position, st.pathToNext, next.position);
      const sampled = curve.getPoints(64);
      for (const p of sampled) {
        const surfaceY = getWalkSurfaceY(p.x, p.z);
        pts.push([p.x, Math.max(surfaceY + 0.25, p.y - WALK_EYE_HEIGHT + 0.25), p.z]);
      }
    }
    return pts;
  }, [walk]);

  // Helper to sync yaw/pitch from camera position -> lookAt target
  const syncAnglesFromLookAt = (
    from: THREE.Vector3,
    lookAt: THREE.Vector3,
    maxPitch = MAX_PITCH,
  ) => {
    tempDir.copy(lookAt).sub(from);
    if (tempDir.lengthSq() < 1e-6) return;
    tempDir.normalize();
    pitchRef.current = Math.max(-maxPitch, Math.min(maxPitch, Math.asin(tempDir.y)));
    yawRef.current = Math.atan2(-tempDir.x, -tempDir.z);
  };

  // Sync optional procedural Web Audio soundscape with walk mode & active stop
  useEffect(() => {
    if (mode !== 'walk' || !soundEnabled || !currentStop) {
      jerusalemSoundscape.setEnabled(false);
      return;
    }
    const mood = currentStop.soundscape ?? 'colonnade';
    jerusalemSoundscape.setEnabled(true, mood);
  }, [mode, soundEnabled, currentStop]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      jerusalemSoundscape.setEnabled(false);
    };
  }, []);

  // Trigger smooth arc transition whenever entering walk mode or changing stops
  useEffect(() => {
    if (mode !== 'walk' || !currentStop) {
      isTransitioningRef.current = false;
      return;
    }
    const harmonizedTarget = harmonizeWalkPoint(new THREE.Vector3(...currentStop.position));
    targetPosRef.current.copy(harmonizedTarget);
    targetLookRef.current.set(...currentStop.lookAt);

    transitionStartPosRef.current.copy(camera.position);
    const dist = camera.position.distanceTo(harmonizedTarget);

    // If arriving smoothly at the end of a walk segment (< 6 m away), glide straight in.
    // If jumping across the city or descending from orbit, lift gently over rooftops/walls.
    const arcLift = dist < 8 ? 0 : Math.min(55, Math.max(12, dist * 0.14));
    transitionPeakYRef.current = Math.max(camera.position.y, harmonizedTarget.y) + arcLift;
    transitionDurationRef.current = dist < 8 ? 0.45 : Math.min(1.65, Math.max(0.85, dist / 320));
    transitionElapsedRef.current = 0;

    camera.getWorldDirection(tempDir);
    currentLookRef.current.copy(camera.position).addScaledVector(tempDir, 25);
    progressRef.current = 0;
    lastReportedProgressRef.current = 0;
    isTransitioningRef.current = true;
  }, [mode, activeWalkId, activeStopIndex, currentStop, camera, tempDir]);

  // Pointer drag-to-look-around listener on WebGL canvas (only active in walk mode)
  useEffect(() => {
    if (mode !== 'walk') return;
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      draggingRef.current = true;
      pointerRef.current = { x: e.clientX, y: e.clientY };
      isTransitioningRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - pointerRef.current.x;
      const dy = e.clientY - pointerRef.current.y;
      pointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current += dx * LOOK_SENSITIVITY;
      pitchRef.current = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, pitchRef.current + dy * LOOK_SENSITIVITY),
      );
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [mode, gl]);

  useFrame((_, rawDelta) => {
    if (mode !== 'walk' || !currentStop) return;
    const delta = Math.min(0.05, rawDelta);

    // 1. Walking along ground-harmonized waypoint curve toward next stop
    if (isWalking && activeCurve && nextStop) {
      isTransitioningRef.current = false;
      const stepT = (walkSpeed * delta) / activeCurveLength;
      progressRef.current = Math.min(1, progressRef.current + stepT);

      activeCurve.getPointAt(progressRef.current, tempPos);
      harmonizeWalkPoint(tempPos, WALK_EYE_HEIGHT);

      camera.position.lerp(tempPos, Math.min(1, delta * 9));
      // Strict per-frame ground clamp so lerp never dips below terrain/stairs
      harmonizeWalkPoint(camera.position, WALK_EYE_HEIGHT);

      // Gently look ahead along the path with clamped pitch unless user is dragging
      if (!draggingRef.current) {
        const lookT = Math.min(1, progressRef.current + 0.025);
        activeCurve.getPointAt(lookT, tempAhead);
        harmonizeWalkPoint(tempAhead, WALK_EYE_HEIGHT);

        if (progressRef.current > 0.92) {
          const blend = (progressRef.current - 0.92) / 0.08;
          tempNextLook.set(...nextStop.lookAt);
          tempAhead.lerp(tempNextLook, blend);
          syncAnglesFromLookAt(camera.position, tempAhead, MAX_PITCH);
        } else {
          syncAnglesFromLookAt(camera.position, tempAhead, WALK_AUTO_PITCH_MAX);
        }
      }

      tempEuler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      tempQuat.setFromEuler(tempEuler);
      camera.quaternion.slerp(tempQuat, Math.min(1, delta * 6));

      if (
        Math.abs(progressRef.current - lastReportedProgressRef.current) >= 0.02 ||
        progressRef.current >= 1
      ) {
        lastReportedProgressRef.current = progressRef.current;
        setWalkProgress(progressRef.current);
      }

      if (progressRef.current >= 1) {
        setIsWalking(false);
        setWalkStop(activeStopIndex + 1);
      }
      return;
    }

    // 2. Smooth elevated-arc transition to stop eye-level position & lookAt
    if (isTransitioningRef.current) {
      transitionElapsedRef.current += delta;
      const rawT = Math.min(1, transitionElapsedRef.current / transitionDurationRef.current);
      // Cubic smoothstep easing
      const t = rawT * rawT * (3 - 2 * rawT);

      tempPos.lerpVectors(transitionStartPosRef.current, targetPosRef.current, t);
      const linearY =
        transitionStartPosRef.current.y * (1 - t) + targetPosRef.current.y * t;
      const arcBoost =
        Math.sin(t * Math.PI) * Math.max(0, transitionPeakYRef.current - linearY);
      tempPos.y = linearY + arcBoost;

      // Never dip below ground or platform during transition
      harmonizeWalkPoint(tempPos, WALK_EYE_HEIGHT);
      camera.position.copy(tempPos);

      currentLookRef.current.lerp(targetLookRef.current, Math.min(1, delta * 5.2));
      camera.lookAt(currentLookRef.current);

      if (rawT >= 1) {
        camera.position.copy(targetPosRef.current);
        camera.lookAt(targetLookRef.current);
        syncAnglesFromLookAt(camera.position, targetLookRef.current, MAX_PITCH);
        isTransitioningRef.current = false;
      }
      return;
    }

    // 3. Paused at stop or mid-path: free eye-level 360-degree look-around
    tempEuler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    tempQuat.setFromEuler(tempEuler);
    camera.quaternion.slerp(tempQuat, Math.min(1, delta * 12));
  });

  if (mode !== 'walk' || !walk) return null;

  return (
    <group name="WalkableCommentaryPath">
      {fullTrailPoints.length >= 2 && (
        <Line
          points={fullTrailPoints}
          color="#d4af37"
          lineWidth={2.5}
          dashed
          dashSize={4}
          gapSize={3}
          transparent
          opacity={0.8}
        />
      )}
      {walk.stops.map((st, idx) => {
        const isCurrent = idx === activeStopIndex;
        const groundY = getWalkSurfaceY(st.position[0], st.position[2]) + 0.16;
        return (
          <mesh
            key={st.id}
            position={[st.position[0], groundY, st.position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.2, isCurrent ? 2.1 : 1.7, 32]} />
            <meshBasicMaterial
              color={isCurrent ? '#facc15' : '#d4af37'}
              transparent
              opacity={isCurrent ? 0.92 : 0.48}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};
