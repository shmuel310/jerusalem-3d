import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line, OrbitControls, Sky } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getJerusalemSolarTelemetry,
  TEMPLE_MOUNT,
  WORLD_EXTENT_X,
  WORLD_EXTENT_Z,
} from '../core/constants';
import { latLonToXZ, MODERN_OTTOMAN_WALL_GPS } from '../core/geo';
import { createMuseumMaterials } from '../core/materials';
import { getTerrainY } from '../core/terrain';
import { buildTempleMountGroup } from '../builders/templeMount';
import { buildSanctuaryGroup } from '../builders/sanctuary';
import { buildCityWallsGroup, buildHolylandAD66Overlay } from '../builders/cityWalls';
import { buildHeroLandmarksGroup } from '../builders/heroLandmarks';
import { buildCityFabricGroup } from '../builders/cityFabric';
import { buildRoadNetworkGroup } from '../builders/roadNetwork';
import { buildLifeAndPropsGroup } from '../builders/lifeAndProps';
import { CinematicAtmosphere } from './CinematicAtmosphere';
import { LivingWorld } from './LivingWorld';
import { WalkController } from './WalkController';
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
 * Seamless 9.6 km surrounding Judean Hills horizon skirt stitched cleanly to the
 * exact boundary elevations of the 2400×2200 m real satellite DEM grid.
 */
function SurroundingJudeanHills({ material }: { material: THREE.MeshStandardMaterial }) {
  const geom = useMemo(() => {
    const outerX = 9600;
    const outerZ = 9200;
    const halfInX = WORLD_EXTENT_X / 2 - 4;
    const halfInZ = WORLD_EXTENT_Z / 2 - 4;
    const segs = 128;

    const plane = new THREE.PlaneGeometry(outerX, outerZ, segs, segs);
    plane.rotateX(-Math.PI / 2);

    const pos = plane.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      const clampedX = Math.max(-halfInX, Math.min(halfInX, x));
      const clampedZ = Math.max(-halfInZ, Math.min(halfInZ, z));
      const dx = Math.abs(x) - halfInX;
      const dz = Math.abs(z) - halfInZ;
      const distOut = Math.hypot(Math.max(0, dx), Math.max(0, dz));

      if (distOut <= 0.01) {
        // Tuck interior vertices cleanly beneath the high-res DEM mesh so there is zero Z-fighting
        const y = getTerrainY(clampedX, clampedZ) - 18;
        pos.setY(i, y);
        col.setRGB(0.76, 0.7, 0.59);
      } else {
        const edgeY = getTerrainY(clampedX, clampedZ);
        const blend = Math.min(1, distOut / 900);
        const smoothBlend = blend * blend * (3 - 2 * blend);

        // Rolling Judean Hill Country ridges (Mount Scopus north, Judean Desert east, Bethlehem south)
        const ridge1 = Math.sin(x * 0.0011 + z * 0.0007) * 58;
        const ridge2 = Math.cos(x * 0.0023 - z * 0.0019 + 1.4) * 32;
        const ridge3 = Math.sin(x * 0.0048 + z * 0.0041) * 14;
        // East drops gently toward the Judean Wilderness / Dead Sea Rift; West/North stay highland
        const eastDrop = x > halfInX ? -Math.min(180, (x - halfInX) * 0.048) : 0;
        const northLift = z < -halfInZ ? Math.min(55, (-halfInZ - z) * 0.018) : 0;

        const y = edgeY + (ridge1 + ridge2 + ridge3 + eastDrop + northLift) * smoothBlend - 0.6;
        pos.setY(i, y);

        const elevT = Math.max(0, Math.min(1, (y + 180) / 280));
        const arid = x > 600 ? Math.min(1, (x - 600) / 2800) : 0;
        col.setRGB(
          0.76 + elevT * 0.14 + arid * 0.05,
          0.71 + elevT * 0.12 + arid * 0.01,
          0.6 + elevT * 0.1 - arid * 0.05,
        );
      }
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    plane.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    plane.computeVertexNormals();
    return plane;
  }, []);

  return <mesh name="SurroundingJudeanHills" geometry={geom} material={material} receiveShadow />;
}

function BedrockTerrainAndPlinth({
  terrainMat,
  horizonMat,
  plinthMat,
  showHorizonHills,
}: {
  terrainMat: THREE.MeshStandardMaterial;
  horizonMat: THREE.MeshStandardMaterial;
  plinthMat: THREE.MeshStandardMaterial;
  showHorizonHills: boolean;
}) {
  const terrainGeom = useMemo(() => {
    const segs = 384;
    const geom = new THREE.PlaneGeometry(WORLD_EXTENT_X, WORLD_EXTENT_Z, segs, segs);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainY(x, z));
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  return (
    <group name="TerrainAndMuseumPlinth">
      <mesh geometry={terrainGeom} material={terrainMat} receiveShadow />
      {showHorizonHills ? (
        <SurroundingJudeanHills material={horizonMat} />
      ) : (
        <mesh position={[0, -210, 0]} material={plinthMat} receiveShadow>
          <boxGeometry args={[WORLD_EXTENT_X + 60, 150, WORLD_EXTENT_Z + 60]} />
        </mesh>
      )}
    </group>
  );
}

function ArchitecturalModel() {
  const showRoofs = useAppStore((s) => s.showRoofs);
  const showCutaway = useAppStore((s) => s.showCutaway);
  const showHolyland66 = useAppStore((s) => s.showHolyland66);
  const showHorizonHills = useAppStore((s) => s.showHorizonHills);
  const renderStyle = useAppStore((s) => s.renderStyle);
  const showContours = useAppStore((s) => s.showContours);
  const { gl } = useThree();

  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const clippingPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), []);
  const materials = useMemo(
    () => createMuseumMaterials(showCutaway ? [clippingPlane] : [], maxAnisotropy),
    [showCutaway, clippingPlane, maxAnisotropy],
  );

  // Instant zero-rebuild GPU uniform syncing for ArchViz Render Style, Contours & Foliage Breeze
  useFrame(({ clock }, delta) => {
    materials.uniforms.uTime.value = clock.getElapsedTime();
    const targetClay = renderStyle === 'clay' ? 1.0 : 0.0;
    const targetGis = renderStyle === 'gis' ? 1.0 : 0.0;
    const targetContours = showContours || renderStyle === 'gis' ? 1.0 : 0.0;
    const lerpSpeed = Math.min(1, delta * 8);
    materials.uniforms.uClayMode.value += (targetClay - materials.uniforms.uClayMode.value) * lerpSpeed;
    materials.uniforms.uGisMode.value += (targetGis - materials.uniforms.uGisMode.value) * lerpSpeed;
    materials.uniforms.uShowContours.value = targetContours;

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
  const roadNetwork = useMemo(() => buildRoadNetworkGroup(materials), [materials]);
  const lifeAndProps = useMemo(() => buildLifeAndPropsGroup(materials), [materials]);

  return (
    <group>
      <BedrockTerrainAndPlinth
        terrainMat={materials.bedrockTerrain}
        horizonMat={materials.horizonHills}
        plinthMat={materials.plinthWood}
        showHorizonHills={showHorizonHills}
      />
      <primitive object={roadNetwork} />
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
  const mode = useAppStore((s) => s.mode);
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

  if (mode === 'walk' || (era !== 'lastday' && era !== 'all')) return null;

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
  const mode = useAppStore((s) => s.mode);
  const lang = useAppStore((s) => s.lang);
  const showLabels = useAppStore((s) => s.showLabels);
  const showDistricts = useAppStore((s) => s.showDistricts);
  const selectLandmark = useAppStore((s) => s.selectLandmark);

  if (mode === 'walk' || !showLabels || !showDistricts) return null;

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
              className="pointer-events-auto whitespace-nowrap rounded-md border border-gold-400/30 bg-limestone-900/75 px-2.5 py-0.5 font-serif text-[11px] font-semibold tracking-[0.14em] text-gold-400/95 shadow backdrop-blur-sm transition hover:border-gold-400/80 hover:bg-limestone-900/90"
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
  const mode = useAppStore((s) => s.mode);
  const walkLens = useAppStore((s) => s.walkLens);
  const era = useAppStore((s) => s.era);
  const lang = useAppStore((s) => s.lang);
  const showLabels = useAppStore((s) => s.showLabels);
  const showHolyland66 = useAppStore((s) => s.showHolyland66);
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

  if (mode === 'walk' || (mode === 'orbit' && !showLabels) || walkLens === 'inFront') return null;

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
                  : 'border-limestone-300/40 bg-limestone-900/80 text-limestone-50 hover:border-gold-400/80'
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

function CameraController({
  controlsRef,
}: {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const mode = useAppStore((s) => s.mode);
  const cameraRequest = useAppStore((s) => s.cameraRequest);
  const clearCameraRequest = useAppStore((s) => s.clearCameraRequest);
  const saveOrbitCamera = useAppStore((s) => s.saveOrbitCamera);
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const prevModeRef = useRef(mode);

  useEffect(() => {
    if (prevModeRef.current === 'orbit' && mode === 'walk' && controlsRef.current) {
      saveOrbitCamera({
        position: [camera.position.x, camera.position.y, camera.position.z],
        target: [
          controlsRef.current.target.x,
          controlsRef.current.target.y,
          controlsRef.current.target.z,
        ],
      });
      desiredPos.current = null;
      desiredTarget.current = null;
    }
    prevModeRef.current = mode;
  }, [mode, camera, saveOrbitCamera, controlsRef]);

  useEffect(() => {
    if (mode === 'orbit' && cameraRequest) {
      desiredPos.current = new THREE.Vector3(...cameraRequest.position);
      desiredTarget.current = new THREE.Vector3(...cameraRequest.target);
      clearCameraRequest();
    }
  }, [mode, cameraRequest, clearCameraRequest]);

  useFrame((_, delta) => {
    if (mode !== 'orbit') return;
    if (!desiredPos.current || !desiredTarget.current || !controlsRef.current) return;
    const alpha = Math.min(1, delta * 3.5);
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

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={mode === 'orbit'}
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.025}
      minDistance={14}
      maxDistance={2100}
      target={[-120, 15, 60]}
    />
  );
}

/** Sync WebGL renderer tone mapping cleanly between High (EffectComposer ACES) and Light (native ACES). */
function QualityRendererSync() {
  const quality = useAppStore((s) => s.quality);
  const { gl } = useThree();

  useEffect(() => {
    gl.toneMapping =
      quality === 'high' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = quality === 'high' ? 1.0 : 1.02;
  }, [gl, quality]);

  return null;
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
 * Concept Studio ArchViz Solar Lighting Engine:
 *  - Physically accurate Jerusalem sun vector (31.778°N, 35.235°E) across seasons
 *  - Focus-tracked adaptive 4K shadow cascade (tightens frustum dynamically from ±980m down to ±170m
 *    for razor-sharp architectural column, stair, and alley shadows with zero texel shimmer)
 *  - Physically synchronized Rayleigh/Mie atmospheric Sky dome + sun-azimuth-aligned CC0 HDRI IBL
 */
function DynamicSolarLighting({
  controlsRef,
}: {
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}) {
  const hour = useAppStore((s) => s.hour);
  const season = useAppStore((s) => s.season);
  const quality = useAppStore((s) => s.quality);
  const renderStyle = useAppStore((s) => s.renderStyle);
  const mode = useAppStore((s) => s.mode);
  const { camera } = useThree();

  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const sunTargetObj = useMemo(() => new THREE.Object3D(), []);
  const telemetry = useMemo(
    () => getJerusalemSolarTelemetry(hour, 1200, season),
    [hour, season],
  );
  const hdriUrl = useMemo(() => getHdriUrl(), []);

  const altDeg = telemetry.altitudeDeg;
  const isNight = altDeg < -2.0;
  const isGolden = altDeg >= -2.0 && altDeg < 22.0;
  const goldenT = isGolden ? Math.max(0, Math.min(1, (22.0 - altDeg) / 22.0)) : 0;
  const shadowMapSize = quality === 'high' ? 4096 : 1024;

  const sunColor = useMemo(() => {
    if (isNight) return '#7da3e0';
    if (renderStyle === 'clay') {
      return isGolden ? '#ffe0bc' : '#fffaf0';
    }
    const midday = new THREE.Color('#fff7e8');
    const golden = new THREE.Color('#ffae62');
    return `#${midday.lerp(golden, goldenT * 0.88).getHexString()}`;
  }, [isNight, isGolden, goldenT, renderStyle]);

  const sunIntensity = isNight
    ? 0.48
    : renderStyle === 'clay'
      ? 2.85
      : 3.15 - goldenT * 0.45;
  const hemiIntensity = isNight ? 0.34 : renderStyle === 'clay' ? 0.85 : 0.68 - goldenT * 0.08;
  const bounceIntensity = isNight ? 0.14 : isGolden ? 0.56 : 0.46;
  const envIntensity = isNight ? 0.2 : renderStyle === 'clay' ? 0.65 : isGolden ? 0.85 : 1.02;

  const sunDir = useMemo(() => {
    const [sx, sy, sz] = telemetry.position;
    // Allow true low-angle golden hour raking shadows while staying cleanly above horizon
    const clampedY = isNight ? 280 : Math.max(58, sy);
    return new THREE.Vector3(sx, clampedY, sz).normalize();
  }, [telemetry, isNight]);

  // Focus-tracked adaptive shadow frustum with texel-snapping (zero shadow shimmer!)
  useFrame(() => {
    const light = sunLightRef.current;
    if (!light) return;

    let focusX = 0;
    let focusY = 0;
    let focusZ = 0;
    let halfExtent = 960;

    if (mode === 'walk') {
      focusX = camera.position.x;
      focusY = camera.position.y;
      focusZ = camera.position.z;
      halfExtent = 185;
    } else if (controlsRef.current) {
      const tgt = controlsRef.current.target;
      const dist = camera.position.distanceTo(tgt);
      focusX = tgt.x;
      focusY = tgt.y;
      focusZ = tgt.z;
      halfExtent = Math.max(175, Math.min(980, dist * 0.68));
    }

    // Snap focus coordinates to 4m grid to eliminate shadow edge crawl while panning
    const snap = Math.max(2, halfExtent / 128);
    focusX = Math.round(focusX / snap) * snap;
    focusZ = Math.round(focusZ / snap) * snap;

    sunTargetObj.position.set(focusX, focusY, focusZ);
    sunTargetObj.updateMatrixWorld();

    light.position.set(
      focusX + sunDir.x * 1300,
      focusY + sunDir.y * 1300,
      focusZ + sunDir.z * 1300,
    );

    const cam = light.shadow.camera;
    if (Math.abs(cam.right - halfExtent) > 8) {
      cam.left = -halfExtent;
      cam.right = halfExtent;
      cam.top = halfExtent;
      cam.bottom = -halfExtent;
      cam.updateProjectionMatrix();
    }
  });

  const skySunPosition = useMemo((): [number, number, number] => {
    const [sx, sy, sz] = telemetry.position;
    return [sx, Math.max(8, sy), sz];
  }, [telemetry]);

  return (
    <>
      <primitive object={sunTargetObj} />

      {!isNight && renderStyle !== 'clay' && (
        <Sky
          distance={450000}
          sunPosition={skySunPosition}
          turbidity={isGolden ? 5.4 : 2.6}
          rayleigh={isGolden ? 1.85 : 0.72}
          mieCoefficient={isGolden ? 0.008 : 0.0035}
          mieDirectionalG={0.82}
        />
      )}

      {!isNight && renderStyle === 'clay' && <color attach="background" args={['#e8e4dc']} />}

      <Suspense fallback={<FallbackIblEnvironment isNight={isNight} isGolden={isGolden} />}>
        <Environment
          files={hdriUrl}
          background={false}
          environmentRotation={[0, -telemetry.azimuthRad, 0]}
          environmentIntensity={envIntensity}
        />
      </Suspense>

      <hemisphereLight
        args={[
          renderStyle === 'clay' ? '#f5f2ec' : isGolden ? '#edd3b4' : '#c6def6',
          renderStyle === 'clay' ? '#9e978b' : '#7a6345',
          hemiIntensity,
        ]}
      />

      <directionalLight
        ref={sunLightRef}
        key={`sun-${shadowMapSize}`}
        target={sunTargetObj}
        position={[telemetry.position[0], Math.max(58, telemetry.position[1]), telemetry.position[2]]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-960}
        shadow-camera-right={960}
        shadow-camera-top={960}
        shadow-camera-bottom={-960}
        shadow-camera-near={60}
        shadow-camera-far={3000}
        shadow-bias={-0.00022}
        shadow-normalBias={0.28}
        shadow-radius={quality === 'high' ? 2.1 : 1.3}
      />

      <directionalLight
        position={[-telemetry.position[0] * 0.65, 290, -telemetry.position[2] * 0.65]}
        intensity={bounceIntensity}
        color={renderStyle === 'clay' ? '#dfe6ee' : isGolden ? '#ecc89e' : '#e4d4ba'}
      />
    </>
  );
}

export const JerusalemScene: React.FC = () => {
  const quality = useAppStore((s) => s.quality);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <Canvas
      shadows="percentage"
      dpr={quality === 'high' ? [1, 2] : [1, 1]}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        localClippingEnabled: true,
        toneMapping: THREE.NoToneMapping,
      }}
      camera={{ position: [740, 480, 760], fov: 44, near: 0.5, far: 12000 }}
      className="h-full w-full"
    >
      <QualityRendererSync />
      <DynamicSolarLighting controlsRef={controlsRef} />
      <ArchitecturalModel />
      <ScholarlyOverlays />
      <PassionRouteRibbon />
      <DistrictLabels />
      <LandmarkPins />
      <CinematicAtmosphere />
      <CameraController controlsRef={controlsRef} />
      <WalkController />
    </Canvas>
  );
};
