import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, Lightformer, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  getJerusalemSunPosition,
  TEMPLE_MOUNT,
  WORLD_EXTENT_X,
  WORLD_EXTENT_Z,
} from '../core/constants';
import { latLonToXZ, MODERN_OTTOMAN_WALL_GPS } from '../core/geo';
import { createMuseumMaterials } from '../core/materials';
import { getTerrainSlope, getTerrainY } from '../core/terrain';
import { buildTempleMountGroup } from '../builders/templeMount';
import { buildSanctuaryGroup } from '../builders/sanctuary';
import { buildCityWallsGroup } from '../builders/cityWalls';
import { buildHeroLandmarksGroup } from '../builders/heroLandmarks';
import { buildCityFabricGroup } from '../builders/cityFabric';
import { LANDMARKS } from '../data/landmarks';
import { PASSION_STAGES, VIA_DOLOROSA_TRADITIONAL } from '../data/routes';
import { useAppStore } from '../store/useAppStore';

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

      const elevT = Math.max(0, Math.min(1, (y + 125) / 205));
      const slope = Math.min(1, getTerrainSlope(x, z, 5.0) * 1.4);
      const r = 0.78 + elevT * 0.13 + slope * 0.08;
      const g = 0.72 + elevT * 0.14 + slope * 0.07;
      const b = 0.61 + elevT * 0.14 + slope * 0.07;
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
      {/* Chamfered Museum Plinth Base (Israel Museum Holyland Model framing) */}
      <mesh position={[0, -210, 0]} material={plinthMat} receiveShadow>
        <boxGeometry args={[WORLD_EXTENT_X + 60, 150, WORLD_EXTENT_Z + 60]} />
      </mesh>
    </group>
  );
}

function ArchitecturalModel() {
  const showRoofs = useAppStore((s) => s.showRoofs);
  const showCutaway = useAppStore((s) => s.showCutaway);
  const { gl } = useThree();

  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const clippingPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), []);
  const materials = useMemo(
    () => createMuseumMaterials(showCutaway ? [clippingPlane] : [], maxAnisotropy),
    [showCutaway, clippingPlane, maxAnisotropy],
  );

  const templeMount = useMemo(
    () => buildTempleMountGroup(materials, { showRoofs }),
    [materials, showRoofs],
  );
  const sanctuary = useMemo(
    () => buildSanctuaryGroup(materials, { showRoofs }),
    [materials, showRoofs],
  );
  const cityWalls = useMemo(() => buildCityWallsGroup(materials), [materials]);
  const heroLandmarks = useMemo(() => buildHeroLandmarksGroup(materials), [materials]);
  const cityFabric = useMemo(() => buildCityFabricGroup(materials), [materials]);

  return (
    <group>
      <BedrockTerrainAndPlinth
        terrainMat={materials.bedrockTerrain}
        plinthMat={materials.plinthWood}
      />
      <primitive object={templeMount} />
      <primitive object={sanctuary} />
      <primitive object={cityWalls} />
      <primitive object={heroLandmarks} />
      <primitive object={cityFabric} />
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
          <meshStandardMaterial color="#f4a261" emissive="#e63946" emissiveIntensity={0.85} />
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

function LandmarkPins() {
  const era = useAppStore((s) => s.era);
  const lang = useAppStore((s) => s.lang);
  const showLabels = useAppStore((s) => s.showLabels);
  const selectedId = useAppStore((s) => s.selectedLandmarkId);
  const selectLandmark = useAppStore((s) => s.selectLandmark);

  const visibleLandmarks = useMemo(
    () => (era === 'all' ? LANDMARKS : LANDMARKS.filter((l) => l.eras.includes(era))),
    [era],
  );

  if (!showLabels) return null;

  return (
    <group>
      {visibleLandmarks.map((lm) => {
        const [x, z] = lm.position;
        const y = getTerrainY(x, z) + (lm.yOffset ?? 24);
        const isSelected = selectedId === lm.id;
        return (
          <Html key={lm.id} position={[x, y, z]} center distanceFactor={680} zIndexRange={[10, 0]}>
            <button
              type="button"
              onClick={() =>
                selectLandmark(lm.id, {
                  position: [x + 170, y + 105, z + 170],
                  target: [x, y - 10, z],
                })
              }
              className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium shadow-lg backdrop-blur-md transition ${
                isSelected
                  ? 'scale-105 border-gold-400 bg-limestone-900/95 text-gold-400'
                  : 'border-limestone-300/40 bg-limestone-900/75 text-limestone-50 hover:border-gold-400/80'
              }`}
            >
              {lm.name[lang]}
            </button>
          </Html>
        );
      })}
    </group>
  );
}

function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const cameraRequest = useAppStore((s) => s.cameraRequest);
  const clearCameraRequest = useAppStore((s) => s.clearCameraRequest);
  const desiredPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (cameraRequest) {
      desiredPos.current = new THREE.Vector3(...cameraRequest.position);
      desiredTarget.current = new THREE.Vector3(...cameraRequest.target);
      clearCameraRequest();
    }
  }, [cameraRequest, clearCameraRequest]);

  useFrame((_, delta) => {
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
      enableDamping
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2 - 0.03}
      minDistance={25}
      maxDistance={1900}
      target={[-120, 15, 60]}
    />
  );
}

function DynamicSolarLighting() {
  const hour = useAppStore((s) => s.hour);
  const sunPos = useMemo(() => getJerusalemSunPosition(hour, 950), [hour]);
  const isNight = hour < 5.6 || hour > 18.8;
  const isDawnDusk = (hour >= 5.6 && hour <= 7.4) || (hour >= 16.8 && hour <= 18.8);

  const skyColor = isNight ? '#111724' : isDawnDusk ? '#523b2c' : '#2d333d';
  const sunColor = isNight ? '#8ba5d6' : isDawnDusk ? '#ffbe7d' : '#fff3dc';
  const sunIntensity = isNight ? 0.65 : isDawnDusk ? 2.15 : 2.55;
  const hemiIntensity = isNight ? 0.45 : 0.85;
  const bounceIntensity = isNight ? 0.18 : 0.5;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 1650, 3600]} />

      {/* Full-hemisphere sunlit Mediterranean IBL dome so gold, bronze & marble gleam photographically */}
      <Environment resolution={256} frames={1}>
        {/* Bright sunlit sky zenith */}
        <mesh scale={100}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial
            color={isNight ? '#1b263b' : isDawnDusk ? '#f4c794' : '#e8eff7'}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Warm sunlit golden overhead ring */}
        <Lightformer
          form="ring"
          intensity={isNight ? 0.8 : 2.6}
          color={isDawnDusk ? '#ffd59e' : '#fff8e8'}
          scale={[60, 60, 1]}
          position={[0, 30, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Sun disk reflection highlight */}
        <Lightformer
          form="circle"
          intensity={isNight ? 0.5 : 4.2}
          color="#fff4d2"
          scale={18}
          position={[28, 18, 22]}
          target={[0, 0, 0]}
        />
        {/* Warm Jerusalem limestone ground bounce hemisphere */}
        <Lightformer
          form="rect"
          intensity={isNight ? 0.25 : 1.5}
          color="#ebd8b7"
          scale={[80, 80, 1]}
          position={[0, -25, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <hemisphereLight args={['#eef4fc', '#6b5a45', hemiIntensity]} />

      {/* Primary 4K-Shadow Solar Key Light */}
      <directionalLight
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
        shadow-camera-near={100}
        shadow-camera-far={2600}
        shadow-bias={-0.00022}
        shadow-normalBias={0.35}
      />

      {/* Warm Limestone Sky Bounce Fill Light */}
      <directionalLight
        position={[-sunPos[0] * 0.6, 260, -sunPos[2] * 0.6]}
        intensity={bounceIntensity}
        color="#dfd0b8"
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
        antialias: true,
        localClippingEnabled: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      camera={{ position: [740, 480, 760], fov: 42, near: 2, far: 5800 }}
      className="h-full w-full"
    >
      <DynamicSolarLighting />
      <ArchitecturalModel />
      <ScholarlyOverlays />
      <PassionRouteRibbon />
      <LandmarkPins />
      <CameraController />
    </Canvas>
  );
};
