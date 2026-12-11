import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { findWalkById } from '../data/walks';
import { useAppStore } from '../store/useAppStore';

const LOOK_SENSITIVITY = 0.0042;
const MAX_PITCH = Math.PI * 0.36; // ~65 degrees up/down

/**
 * Eye-level Walk Camera Controller + 3D Walk Path Visuals.
 * - Smoothly descends from aerial orbit view to eye level (~1.6 m above walking surface).
 * - Follows hand-authored 3D waypoints (platforms, stairs, stepped street) at steady adjustable speed.
 * - Supports pause & drag-to-look-around (mouse & touch) at any time without fighting OrbitControls.
 */
export const WalkController: React.FC = () => {
  const { camera, gl } = useThree();
  const mode = useAppStore((s) => s.mode);
  const activeWalkId = useAppStore((s) => s.activeWalkId);
  const activeStopIndex = useAppStore((s) => s.activeStopIndex);
  const isWalking = useAppStore((s) => s.isWalking);
  const walkSpeed = useAppStore((s) => s.walkSpeed);
  const setWalkStop = useAppStore((s) => s.setWalkStop);
  const setIsWalking = useAppStore((s) => s.setIsWalking);
  const setWalkProgress = useAppStore((s) => s.setWalkProgress);

  const walk = useMemo(() => findWalkById(activeWalkId), [activeWalkId]);
  const currentStop = walk?.stops[activeStopIndex];
  const nextStop = walk?.stops[activeStopIndex + 1];

  // Camera yaw/pitch state for free look-around while paused
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());
  const currentLookRef = useRef(new THREE.Vector3());

  // Path traversal state
  const progressRef = useRef(0);
  const lastReportedProgressRef = useRef(0);
  const draggingRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const tempEuler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const tempDir = useMemo(() => new THREE.Vector3(), []);
  const tempAhead = useMemo(() => new THREE.Vector3(), []);

  // Build centripetal Catmull-Rom curve for current stop -> next stop so it never overshoots walls
  const activeCurve = useMemo(() => {
    if (!currentStop || !nextStop) return null;
    const rawPts: THREE.Vector3[] = [
      new THREE.Vector3(...currentStop.position),
      ...(currentStop.pathToNext ?? []).map((p) => new THREE.Vector3(...p)),
      new THREE.Vector3(...nextStop.position),
    ];
    return new THREE.CatmullRomCurve3(rawPts, false, 'centripetal', 0.5);
  }, [currentStop, nextStop]);

  const activeCurveLength = useMemo(
    () => (activeCurve ? Math.max(1, activeCurve.getLength()) : 1),
    [activeCurve],
  );

  // Full walk trail points for subtle ground-level visual guidance in walk mode
  const fullTrailPoints = useMemo(() => {
    if (!walk) return [];
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < walk.stops.length; i++) {
      const st = walk.stops[i];
      const next = walk.stops[i + 1];
      if (!next) break;
      const segPts = [
        new THREE.Vector3(...st.position),
        ...(st.pathToNext ?? []).map((p) => new THREE.Vector3(...p)),
        new THREE.Vector3(...next.position),
      ];
      const curve = new THREE.CatmullRomCurve3(segPts, false, 'centripetal', 0.5);
      const sampled = curve.getPoints(48);
      for (const p of sampled) {
        // Draw trail just above the walking surface (eye level - 1.35 m)
        pts.push([p.x, p.y - 1.35, p.z]);
      }
    }
    return pts;
  }, [walk]);

  // Helper to sync yaw/pitch from camera position -> lookAt target
  const syncAnglesFromLookAt = (from: THREE.Vector3, lookAt: THREE.Vector3) => {
    tempDir.copy(lookAt).sub(from).normalize();
    pitchRef.current = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, Math.asin(tempDir.y)));
    yawRef.current = Math.atan2(-tempDir.x, -tempDir.z);
  };

  // Trigger smooth descent/transition whenever entering walk mode or changing stops
  useEffect(() => {
    if (mode !== 'walk' || !currentStop) {
      isTransitioningRef.current = false;
      return;
    }
    targetPosRef.current.set(...currentStop.position);
    targetLookRef.current.set(...currentStop.lookAt);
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

    // 1. Walking along waypoint curve toward next stop
    if (isWalking && activeCurve && nextStop) {
      isTransitioningRef.current = false;
      const stepT = (walkSpeed * delta) / activeCurveLength;
      progressRef.current = Math.min(1, progressRef.current + stepT);

      const pos = activeCurve.getPointAt(progressRef.current);
      camera.position.lerp(pos, Math.min(1, delta * 9));

      // Gently look ahead along the path unless user is actively dragging to look around
      if (!draggingRef.current) {
        const lookT = Math.min(1, progressRef.current + 0.025);
        activeCurve.getPointAt(lookT, tempAhead);
        if (progressRef.current > 0.94) {
          tempAhead.lerp(new THREE.Vector3(...nextStop.lookAt), (progressRef.current - 0.94) / 0.06);
        }
        syncAnglesFromLookAt(camera.position, tempAhead);
      }

      tempEuler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.slerp(new THREE.Quaternion().setFromEuler(tempEuler), Math.min(1, delta * 6));

      if (Math.abs(progressRef.current - lastReportedProgressRef.current) >= 0.02 || progressRef.current >= 1) {
        lastReportedProgressRef.current = progressRef.current;
        setWalkProgress(progressRef.current);
      }

      if (progressRef.current >= 1) {
        setIsWalking(false);
        setWalkStop(activeStopIndex + 1);
      }
      return;
    }

    // 2. Smooth descent / transition to stop eye-level position & lookAt
    if (isTransitioningRef.current) {
      const alpha = Math.min(1, delta * 3.8);
      camera.position.lerp(targetPosRef.current, alpha);
      currentLookRef.current.lerp(targetLookRef.current, alpha);
      camera.lookAt(currentLookRef.current);

      if (camera.position.distanceTo(targetPosRef.current) < 0.45) {
        camera.position.copy(targetPosRef.current);
        camera.lookAt(targetLookRef.current);
        syncAnglesFromLookAt(camera.position, targetLookRef.current);
        isTransitioningRef.current = false;
      }
      return;
    }

    // 3. Paused at stop or mid-path: free eye-level 360-degree look-around
    tempEuler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.slerp(new THREE.Quaternion().setFromEuler(tempEuler), Math.min(1, delta * 12));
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
          opacity={0.75}
        />
      )}
      {walk.stops.map((st, idx) => {
        const isCurrent = idx === activeStopIndex;
        return (
          <mesh
            key={st.id}
            position={[st.position[0], st.position[1] - 1.45, st.position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.2, isCurrent ? 2.1 : 1.7, 32]} />
            <meshBasicMaterial
              color={isCurrent ? '#facc15' : '#d4af37'}
              transparent
              opacity={isCurrent ? 0.9 : 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};
