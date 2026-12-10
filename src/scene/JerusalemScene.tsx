import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getJerusalemSunPosition,
  PLAT_LOCAL,
  PLAT_ORIGIN_OFFSET_X,
  PLAT_ORIGIN_OFFSET_Z,
  TEMPLE_MOUNT,
  WORLD_EXTENT_X,
  WORLD_EXTENT_Z,
} from '../core/constants';
import { latLonToXZ, MODERN_OTTOMAN_WALL_GPS } from '../core/geo';
import { createMuseumMaterials } from '../core/materials';
import { getTerrainSlope, getTerrainY } from '../core/terrain';
import { buildTempleMountGroup } from '../builders/templeMount';
import { buildSanctuaryGroup } from '../builders/sanctuary';
import { buildCityWallsGroup, buildHolylandAD66Overlay } from '../builders/cityWalls';
import { buildHeroLandmarksGroup } from '../builders/heroLandmarks';
import { buildCityFabricGroup } from '../builders/cityFabric';
import { buildLifeAndPropsGroup } from '../builders/lifeAndProps';
import { CinematicAtmosphere } from './CinematicAtmosphere';
import { LivingWorld } from './LivingWorld';
import { DISTRICTS, LANDMARKS, LandmarkCategory } from '../data/landmarks';
import { PASSION_STAGES, VIA_DOLOROSA_TRADITIONAL } from '../data/routes';
import { useAppStore } from '../store/useAppStore';

const CATEGORY_DOT_COLORS: Record<LandmarkCategory, string> = {
  temple: 'bg-gold-400',
  palace: 'bg-amber-400',
  gate: 'bg-sky-400',
  water: 'bg-cyan-400',
  civic: 'bg-emerald-400',
  monument: 'bg-rose-400',
};

function getHdriUrl(): string {
  try {
    const base = (import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL ?? './';
    return `${base.endsWith('/') ? base : `${base}/`}hdri/kloppenheim_06_puresky_1k.hdr`;
  } catch {
    return './hdri/kloppenheim_06_puresky_1k.hdr';
  }
}

/**
 * Computes realistic walkable ground height at (x, z), seamlessly supporting:
 *  - Temple Mount Esplanade paving
 *  - Southern Monumental Steps ascent/descent
 *  - Bedrock DEM terrain everywhere else across Jerusalem
 */
function getWalkGroundY(x: number, z: number): number {
  const swX = PLAT_LOCAL.SW[0] + PLAT_ORIGIN_OFFSET_X;
  const seX = PLAT_LOCAL.SE[0] + PLAT_ORIGIN_OFFSET_X;
  const nwZ = PLAT_LOCAL.NW[1] + PLAT_ORIGIN_OFFSET_Z;
  const swZ = PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z;
  const stoaCenterX = (swX + seX) / 2;
  const doubleGateX = stoaCenterX - 30;

  // Inside Temple Mount Esplanade
  if (x >= swX + 1.5 && x <= seX - 1.5 && z >= nwZ + 1.5 && z <= swZ - 1.5) {
    return TEMPLE_MOUNT.esplanadeY + 0.15;
  }

  // On the Southern Monumental Steps (Double Gate)
  if (Math.abs(x - doubleGateX) <= 33 && z >= swZ + 1.0 && z <= swZ + 31.5) {
    const t = Math.max(0, Math.min(1, (z - (swZ + 1.0)) / 30.5));
    const topY = TEMPLE_MOUNT.esplanadeY - 6.5;
    const footY = getTerrainY(x, swZ + 32.5) + 0.5;
    return topY * (1 - t) + footY * t;
  }

  return getTerrainY(x, z) + 0.55;
}

function BedrockTerrainAndPlinth({
  terrainMat,
  plinthMat,
}: {
  terrainMat: THREE.MeshStandardMaterial;
  plinthMat: THREE.MeshStandardMaterial;
}) {
  const terrainGeom = useMemo(() => {
    const segs = 384;
    const geom = new THREE.PlaneGeometry(WORLD_EXTENT_X, WORLD_EXTENT_Z, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainY(x, z);
      pos.setY(i, y);

      // Photorealistic Judean geology: pale limestone strata on steep ridges,
      // warm Mediterranean terra rossa in valleys, subtle dry olive-scrub tint on eastern hills
      const elevT = Math.max(0, Math.min(1, (y + 125) / 205));
      const slope = Math.min(1, getTerrainSlope(x, z, 5.0) * 1.55);
      const eastScrub = x > 220 ? Math.min(1, (x - 220) / 360) * (1 - slope * 0.7) : 0;

      const r = 0.78 + elevT * 0.13 + slope * 0.08 - eastScrub * 0.08;
      const g = 0.72 + elevT * 0.13 + slope * 0.07 - eastScrub * 0.02;
      const b = 0.6 + elevT * 0.13 + slope * 0.07 - eastScrub * 0.1;
      col.setRGB(Math.min(1, r), Math.min(1, g), Math.min(1, b));
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  return (
    <group name="TerrainAndMuseumPlinth">
      <mesh geometry={terrainGeom} material={terrainMat} receiveShadow />
      <mesh position={[0, -210, 0]} material={plinthMat} receiveShadow>
        <boxGeometry args={[WORLD_EXTENT_X + 60, 150, WORLD_EXTENT_Z + 60]} />
      </mesh>
    </group>
  );
}

function ArchitecturalModel() {
  const showRoofs = useAppStore((s) => s.showRoofs);
  const showCutaway = useAppStore((s) => s.showCutaway);
  const showHolyland66 = useAppStore((s) => s.showHolyland66);
  const { gl } = useThree();

  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const clippingPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), []);
  const materials = useMemo(
    () => createMuseumMaterials(showCutaway ? [clippingPlane] : [], maxAnisotropy),
    [showCutaway, clippingPlane, maxAnisotropy],
  );

  // Smoothly animate 4K normal-mapped water ripples across all Jerusalem pools & mikva'ot
  useFrame((_, delta) => {
    if (materials.waterNormalMap) {
      materials.waterNormalMap.offset.x = (materials.waterNormalMap.offset.x + delta * 0.022) % 1;
      materials.waterNormalMap.offset.y = (materials.waterNormalMap.offset.y + delta * 0.015) % 1;
    }
  });

  const templeMount = useMemo(
    () => buildTempleMountGroup(materials, { showRoofs }),
    [materials, showRoofs],
  );
  const sanctuary = useMemo(
    () => buildSanctuaryGroup(materials, { showRoofs }),
    [materials, showRoofs],
  );
  const cityWalls = useMemo(() => buildCityWallsGroup(materials), [materials]);
  const holyland66Overlay = useMemo(() => buildHolylandAD66Overlay(materials), [materials]);
  const heroLandmarks = useMemo(() => buildHeroLandmarksGroup(materials), [materials]);
  const cityFabric = useMemo(() => buildCityFabricGroup(materials), [materials]);
  const lifeAndProps = useMemo(() => buildLifeAndPropsGroup(materials), [materials]);

  return (
    <group>
      <BedrockTerrainAndPlinth
        terrainMat={materials.bedrockTerrain}
        plinthMat={materials.plinthWood}
      />
      <primitive object={templeMount} />
      <primitive object={sanctuary} />
      <primitive object={cityWalls} />
      {showHolyland66 && <primitive object={holyland66Overlay} />}
      <primitive object={heroLandmarks} />
      <primitive object={cityFabric} />
      <primitive object={lifeAndProps} />
      <LivingWorld materials={materials} />
    </group>
  );
}

function ScholarlyOverlays() {
  const showSquare500 = useAppStore((s) => s.showSquare500);
  const showModernOverlay = useAppStore((s) => s.showModernOverlay);

  const squarePoints = useMemo(() => {
    const half = TEMPLE_MOUNT.sacredSquareSize / 2;
    const y = TEMPLE_MOUNT.esplanadeY + 2.5;
    const raw: Array<[number, number]> = [
      [-half, -half],
      [half, -half],
      [half, half],
      [-half, half],
      [-half, -half],
    ];
    const cos = Math.cos(TEMPLE_MOUNT.sacredSquareSkewRad);
    const sin = Math.sin(TEMPLE_MOUNT.sacredSquareSkewRad);
    return raw.map(([rx, rz]): [number, number, number] => [
      rx * cos - rz * sin,
      y,
      rx * sin + rz * cos,
    ]);
  }, []);

  const modernWallPoints = useMemo(
    () =>
      MODERN_OTTOMAN_WALL_GPS.map(([lat, lon]): [number, number, number] => {
        const [x, z] = latLonToXZ(lat, lon);
        return [x, getTerrainY(x, z) + 24, z];
      }),
    [],
  );

  return (
    <group>
      {showSquare500 && (
        <Line points={squarePoints} color="#d4af37" lineWidth={3} dashed dashSize={8} gapSize={5} />
      )}
      {showModernOverlay && (
        <Line
          points={modernWallPoints}
          color="#38bdf8"
          lineWidth={2.5}
          dashed
          dashSize={14}
          gapSize={8}
        />
      )}
    </group>
  );
}

function PassionRouteRibbon() {
  const era = useAppStore((s) => s.era);
  const activeStage = useAppStore((s) => s.activeStage);
  const showViaDolorosa = useAppStore((s) => s.showViaDolorosa);

  const activePoints = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= activeStage && i < PASSION_STAGES.length; i++) {
      for (const [x, z] of PASSION_STAGES[i].waypoints) {
        const y = getTerrainY(x, z) + 22;
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(last[0] - x, last[2] - z) > 2) {
          pts.push([x, y, z]);
        }
      }
    }
    return pts;
  }, [activeStage]);

  const viaDolorosaPts = useMemo(
    () =>
      VIA_DOLOROSA_TRADITIONAL.map(([x, z]): [number, number, number] => [
        x,
        getTerrainY(x, z) + 30,
        z,
      ]),
    [],
  );

  if (era !== 'lastday' && era !== 'all') return null;

  return (
    <group>
      {activePoints.length >= 2 && (
        <Line points={activePoints} color="#e63946" lineWidth={4.5} />
      )}
      {activePoints.length >= 1 && (
        <mesh position={activePoints[activePoints.length - 1]}>
          <sphereGeometry args={[9, 16, 16]} />
          <meshStandardMaterial color="#f4a261" emissive="#e63946" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      )}
      {showViaDolorosa && (
        <Line
          points={viaDolorosaPts}
          color="#a855f7"
          lineWidth={3}
          dashed
          dashSize={12}
          gapSize={8}
        />
      )}
    </group>
  );
}

function DistrictLabels() {
  const lang = useAppStore((s) => s.lang);
  const showLabels = useAppStore((s) => s.showLabels);
  const showDistricts = useAppStore((s) => s.showDistricts);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const selectLandmark = useAppStore((s) => s.selectLandmark);

  if (!showLabels || !showDistricts || cameraMode === 'walk') return null;

  return (
    <group>
      {DISTRICTS.map((dist) => {
        const [x, z] = dist.position;
        const y = getTerrainY(x, z) + dist.yOffset;
        return (
          <Html key={dist.id} position={[x, y, z]} center distanceFactor={920} zIndexRange={[4, 0]}>
            <button
              type="button"
              onClick={() =>
                selectLandmark(null, {
                  position: [x + 260, y + 150, z + 260],
                  target: [x, y - 40, z],
                })
              }
              title={dist.subtitle[lang]}
              className="pointer-events-auto whitespace-nowrap rounded-md border border-gold-400/30 bg-limestone-900/55 px-2.5 py-0.5 font-serif text-[11px] font-semibold tracking-[0.14em] text-gold-400/95 shadow backdrop-blur-sm transition hover:border-gold-400/80 hover:bg-limestone-900/80"
            >
              {dist.name[lang]}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

function LandmarkPins() {
  const era = useAppStore((s) => s.era);
  const lang = useAppStore((s) => s.lang);
  const showLabels = useAppStore((s) => s.showLabels);
  const showHolyland66 = useAppStore((s) => s.showHolyland66);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const selectedId = useAppStore((s) => s.selectedLandmarkId);
  const selectLandmark = useAppStore((s) => s.selectLandmark);

  const visibleLandmarks = useMemo(
    () =>
      LANDMARKS.filter((l) => {
        if (l.requiresHolyland66 && !showHolyland66) return false;
        return era === 'all' || l.eras.includes(era);
      }),
    [era, showHolyland66],
  );

  if (!showLabels || cameraMode === 'walk') return null;

  return (
    <group>
      {visibleLandmarks.map((lm) => {
        const [x, z] = lm.position;
        const y = getTerrainY(x, z) + (lm.yOffset ?? 24);
        const isSelected = selectedId === lm.id;
        const dotColor = CATEGORY_DOT_COLORS[lm.category];
        return (
          <Html key={lm.id} position={[x, y, z]} center distanceFactor={680} zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={() =>
                selectLandmark(lm.id, {
                  position: [x + 165, y + 95, z + 165],
                  target: [x, y - 10, z],
                })
              }
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium shadow-lg backdrop-blur-md transition ${
                isSelected
                  ? 'scale-105 border-gold-400 bg-limestone-900/95 text-gold-400'
                  : 'border-limestone-300/40 bg-limestone-900/75 text-limestone-50 hover:border-gold-400/80'
              }`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
              <span>{lm.name[lang]}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}

/**
 * Dual-Mode Camera Controller:
 *  - Orbit Mode: smooth damped architectural orbit + fly-to presets
 *  - Street-Level Walk Mode: eye-level (1.75 m) WASD/Arrows walking + Shift sprint + mouse-drag look
 */
function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, gl } = useThree();
  const cameraMode = useAppStore((s) => s.cameraMode);
  const setCameraMode = useAppStore((s) => s.setCameraMode);
  const cameraRequest = useAppStore((s) => s.cameraRequest);
  const clearCameraRequest = useAppStore((s) => s.clearCameraRequest);
  const walkSpawnRequest = useAppStore((s) => s.walkSpawnRequest);
  const clearWalkSpawnRequest = useAppStore((s) => s.clearWalkSpawnRequest);

  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);

  // Walk-mode state refs
  const yawRef = useRef(0);
  const pitchRef = useRef(0.1);
  const keysRef = useRef<Record<string, boolean>>({});
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const bobPhaseRef = useRef(0);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (cameraRequest && cameraMode === 'orbit') {
      desiredPos.current = new THREE.Vector3(...cameraRequest.position);
      desiredTarget.current = new THREE.Vector3(...cameraRequest.target);
      clearCameraRequest();
    }
  }, [cameraRequest, cameraMode, clearCameraRequest]);

  // Apply street-level spawn point whenever entering or teleporting in Walk Mode
  useEffect(() => {
    if (cameraMode === 'walk' && walkSpawnRequest) {
      const [sx, , sz] = walkSpawnRequest.position;
      const groundY = getWalkGroundY(sx, sz);
      camera.position.set(sx, groundY + 1.75, sz);
      yawRef.current = walkSpawnRequest.yaw;
      pitchRef.current = walkSpawnRequest.pitch ?? 0.08;
      euler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);
      clearWalkSpawnRequest();
    }
  }, [cameraMode, walkSpawnRequest, camera, euler, clearWalkSpawnRequest]);

  // Keyboard & mouse-drag listeners for Street-Level Walk Mode
  useEffect(() => {
    if (cameraMode !== 'walk') {
      keysRef.current = {};
      isDraggingRef.current = false;
      return;
    }

    const dom = gl.domElement;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'Escape') {
        setCameraMode('orbit');
        return;
      }
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.0038;
      pitchRef.current = Math.max(-1.15, Math.min(1.15, pitchRef.current - dy * 0.0034));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [cameraMode, gl.domElement, setCameraMode]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);

    if (cameraMode === 'walk') {
      const k = keysRef.current;
      const moveF = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
      const moveR = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      const speed = k.ShiftLeft || k.ShiftRight ? 16.5 : 7.2;

      euler.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      if (moveF !== 0 || moveR !== 0) {
        forwardVec.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
        rightVec.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
        const len = Math.hypot(moveF, moveR) || 1;
        const stepX = ((forwardVec.x * moveF + rightVec.x * moveR) / len) * speed * dt;
        const stepZ = ((forwardVec.z * moveF + rightVec.z * moveR) / len) * speed * dt;

        const nextX = Math.max(-860, Math.min(860, camera.position.x + stepX));
        const nextZ = Math.max(-860, Math.min(860, camera.position.z + stepZ));
        camera.position.x = nextX;
        camera.position.z = nextZ;
        bobPhaseRef.current += dt * (k.ShiftLeft || k.ShiftRight ? 11.5 : 7.5);
      }

      const groundY = getWalkGroundY(camera.position.x, camera.position.z);
      const headBob = moveF !== 0 || moveR !== 0 ? Math.sin(bobPhaseRef.current) * 0.075 : 0;
      const targetY = groundY + 1.75 + headBob;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, Math.min(1, dt * 10));
      return;
    }

    // Orbit Mode smooth fly-to transition
    if (!desiredPos.current || !desiredTarget.current || !controlsRef.current) return;
    const alpha = Math.min(1, dt * 3.5);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 1.5 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 1.5
    ) {
      desiredPos.current = null;
      desiredTarget.current = null;
    }
  });

  if (cameraMode === 'walk') return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.02}
      minDistance={12}
      maxDistance={1900}
      target={[-120, 15, 60]}
    />
  );
}

function FallbackIblEnvironment({ isNight, isGolden }: { isNight: boolean; isGolden: boolean }) {
  return (
    <Environment resolution={256} frames={1}>
      <mesh scale={100}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial
          color={isNight ? '#162138' : isGolden ? '#f0be8c' : '#cde0f5'}
          side={THREE.BackSide}
        />
      </mesh>
      <Lightformer
        form="ring"
        intensity={isNight ? 0.7 : 2.6}
        color={isGolden ? '#ffd296' : '#fff8e8'}
        scale={[60, 60, 1]}
        position={[0, 30, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </Environment>
  );
}

/**
 * Phase 1 Realistic HDRI Sky & Sun Lighting + Adaptive Street-Level Soft Shadows.
 * Uses Poly Haven CC0 `kloppenheim_06_puresky_1k.hdr` for physically-based sky & reflections.
 */
function DynamicSolarLighting() {
  const hour = useAppStore((s) => s.hour);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const sunPos = useMemo(() => getJerusalemSunPosition(hour, 950), [hour]);
  const hdriUrl = useMemo(() => getHdriUrl(), []);
  const lightRef = useRef<THREE.DirectionalLight | null>(null);
  const targetObj = useMemo(() => new THREE.Object3D(), []);
  const { camera } = useThree();

  const isNight = hour < 5.6 || hour > 18.8;
  const isGolden = (hour >= 5.6 && hour <= 8.0) || (hour >= 15.5 && hour <= 18.8);

  const sunColor = isNight ? '#7fa2db' : isGolden ? '#ffbe78' : '#fff5e4';
  const sunIntensity = isNight ? 0.45 : isGolden ? 2.65 : 2.95;
  const hemiIntensity = isNight ? 0.35 : isGolden ? 0.62 : 0.72;
  const bounceIntensity = isNight ? 0.14 : isGolden ? 0.52 : 0.44;
  const envIntensity = isNight ? 0.22 : isGolden ? 0.88 : 1.0;

  // Keep the high-res 4K shadow frustum tightly focused around the walker in Street-Level Mode
  useFrame(() => {
    const light = lightRef.current;
    if (!light) return;
    const frustum = cameraMode === 'walk' ? 165 : 1050;
    const cx = cameraMode === 'walk' ? camera.position.x : 0;
    const cy = cameraMode === 'walk' ? camera.position.y : 0;
    const cz = cameraMode === 'walk' ? camera.position.z : 0;

    targetObj.position.set(cx, cy, cz);
    targetObj.updateMatrixWorld();
    light.target = targetObj;
    light.position.set(cx + sunPos[0] * (cameraMode === 'walk' ? 0.45 : 1), Math.max(120, cy + sunPos[1] * (cameraMode === 'walk' ? 0.45 : 1)), cz + sunPos[2] * (cameraMode === 'walk' ? 0.45 : 1));

    const cam = light.shadow.camera;
    if (cam.right !== frustum) {
      cam.left = -frustum;
      cam.right = frustum;
      cam.top = frustum;
      cam.bottom = -frustum;
      cam.far = cameraMode === 'walk' ? 1200 : 2600;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <primitive object={targetObj} />

      {/* Poly Haven CC0 Realistic Photographic HDRI Sky Dome & IBL Reflections */}
      <Suspense fallback={<FallbackIblEnvironment isNight={isNight} isGolden={isGolden} />}>
        <Environment
          files={hdriUrl}
          background={!isNight}
          backgroundBlurriness={0.025}
          backgroundIntensity={isGolden ? 0.92 : 1.05}
          environmentIntensity={envIntensity}
        />
      </Suspense>

      {/* Cool Mediterranean azure sky zenith vs warm ochre Jerusalem limestone ground bounce */}
      <hemisphereLight args={[isGolden ? '#e6cfb3' : '#c8dff5', '#735c40', hemiIntensity]} />

      {/* Primary 4K Soft-Shadow Solar Key Light */}
      <directionalLight
        ref={lightRef}
        position={[sunPos[0], Math.max(165, sunPos[1]), sunPos[2]]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-left={-1050}
        shadow-camera-right={1050}
        shadow-camera-top={1050}
        shadow-camera-bottom={-1050}
        shadow-camera-near={40}
        shadow-camera-far={2600}
        shadow-bias={-0.00025}
        shadow-normalBias={0.32}
        shadow-radius={2.4}
      />

      {/* Warm Limestone Indirect Bounce Fill Light */}
      <directionalLight
        position={[-sunPos[0] * 0.6, 260, -sunPos[2] * 0.6]}
        intensity={bounceIntensity}
        color={isGolden ? '#e8c79e' : '#e2d1b6'}
      />
    </>
  );
}

export const JerusalemScene: React.FC = () => {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{
        antialias: false, // Handled cleanly by EffectComposer MSAA (multisampling=4)
        powerPreference: 'high-performance',
        localClippingEnabled: true,
        toneMapping: THREE.NoToneMapping, // ACES Filmic applied inside EffectComposer
      }}
      camera={{ position: [740, 480, 760], fov: 44, near: 0.35, far: 6200 }}
      className="h-full w-full"
    >
      <DynamicSolarLighting />
      <ArchitecturalModel />
      <ScholarlyOverlays />
      <PassionRouteRibbon />
      <DistrictLabels />
      <LandmarkPins />
      <CinematicAtmosphere />
      <CameraController />
    </Canvas>
  );
};
