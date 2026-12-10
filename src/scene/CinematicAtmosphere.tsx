import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { TEMPLE_MOUNT } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { getTerrainY } from '../core/terrain';
import { useAppStore } from '../store/useAppStore';

/** Graceful fallback so post-processing never breaks on restricted WebGL drivers. */
class PostFXErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Upgraded Layered Volumetric Sacrificial Smoke Plume + Rising Embers
 * drifting gently in the Jerusalem breeze from the Altar of Burnt Sacrifice.
 */
function AltarIncenseSmoke() {
  const count = 64;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const emberRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const seeds = useMemo(() => {
    const arr: Array<{
      phase: number;
      speed: number;
      driftX: number;
      driftZ: number;
      size: number;
      wobble: number;
    }> = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        phase: i / count,
        speed: 0.042 + (i % 7) * 0.0045,
        driftX: 18 + (i % 7) * 2.5,
        driftZ: -11 + (i % 6) * 2.6,
        size: 1.5 + (i % 5) * 0.65,
        wobble: 0.9 + (i % 4) * 0.4,
      });
    }
    return arr;
  }, []);

  // Altar sits ~45 m east of Sanctuary center along the 4.223 deg skewed axis
  const baseX = 27.5;
  const baseY = TEMPLE_MOUNT.esplanadeY + 13.6;
  const baseZ = -2.0;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const life = (t * s.speed + s.phase) % 1;
        const y = baseY + life * 54;
        const x = baseX + Math.pow(life, 1.32) * s.driftX + Math.sin(t * 0.75 + i) * s.wobble;
        const z = baseZ + Math.pow(life, 1.32) * s.driftZ + Math.cos(t * 0.58 + i) * s.wobble;
        const env = Math.sin(life * Math.PI);
        const scale = s.size * (0.4 + life * 2.6) * env;
        dummy.position.set(x, y, z);
        dummy.scale.set(scale * 1.12, scale * 0.72, scale * 1.12);
        dummy.rotation.set(life * 0.8, t * 0.16 + i, 0);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);

        // Warm ember-lit tint near the altar transitioning to sunlit pale grey smoke aloft
        const warm = Math.max(0, 1 - life * 3.5);
        color.setRGB(
          0.86 + warm * 0.14,
          0.82 + warm * 0.04,
          0.77 - warm * 0.14,
        );
        meshRef.current.setColorAt(i, color);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    }

    if (emberRef.current) {
      for (let i = 0; i < 18; i++) {
        const life = (t * 0.18 + i / 18) % 1;
        const y = baseY - 0.3 + life * 12.5;
        const x = baseX + Math.sin(t * 2.2 + i * 1.9) * (1.8 + life * 2.2);
        const z = baseZ + Math.cos(t * 1.8 + i * 2.3) * (1.8 + life * 2.2);
        const sc = (1 - life) * 0.22;
        dummy.position.set(x, y, z);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        emberRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="AltarSmokeAndEmbers">
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial
          color="#ebe2d5"
          transparent
          opacity={0.16}
          depthWrite={false}
          roughness={1.0}
        />
      </instancedMesh>
      <instancedMesh ref={emberRef} args={[undefined, undefined, 18]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial
          color="#ff8a3d"
          emissive="#ff5e14"
          emissiveIntensity={3.2}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Animated Soaring Doves / Birds circling peacefully over the Temple Mount & Kidron Valley.
 */
function SoaringBirds() {
  const count = 34;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const specs = useMemo(() => {
    const arr: Array<{ cx: number; cz: number; rx: number; rz: number; y: number; speed: number; offset: number }> = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        cx: i < 20 ? 30 + (i % 5) * 28 : 260 + (i % 4) * 35,
        cz: i < 20 ? -40 + (i % 7) * 32 : -80 + (i % 6) * 45,
        rx: 48 + (i % 5) * 18,
        rz: 38 + (i % 4) * 16,
        y: 62 + (i % 6) * 12,
        speed: 0.14 + (i % 5) * 0.025,
        offset: (i / count) * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const b = specs[i];
      const ang = t * b.speed + b.offset;
      const x = b.cx + Math.cos(ang) * b.rx;
      const z = b.cz + Math.sin(ang) * b.rz;
      const y = b.y + Math.sin(t * 1.4 + i) * 2.5;
      const heading = Math.atan2(-Math.sin(ang) * b.rx, Math.cos(ang) * b.rz);
      const wingFlap = 0.75 + Math.sin(t * 9.5 + i * 1.7) * 0.35;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, heading, Math.sin(t * 2.0 + i) * 0.18);
      dummy.scale.set(2.4, 0.22 * wingFlap, 0.9);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#f5f1e8" roughness={0.85} />
    </instancedMesh>
  );
}

/**
 * Flickering Dusk & Night Torchlight Braziers illuminating the Temple Porch, Altar,
 * Southern Steps Plaza, Royal Stoa, and Herod's Royal Palace.
 */
function DuskNightTorches({ hour }: { hour: number }) {
  const isDuskOrNight = hour < 6.4 || hour > 17.2;
  const nightFactor = isDuskOrNight
    ? hour < 6.4
      ? Math.min(1, (6.4 - hour) / 1.2)
      : Math.min(1, (hour - 17.2) / 1.2)
    : 0;

  const [palX, palZ] = useMemo(() => latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]), []);
  const palY = useMemo(() => getTerrainY(palX, palZ) + 22, [palX, palZ]);
  const light1 = useRef<THREE.PointLight | null>(null);
  const light2 = useRef<THREE.PointLight | null>(null);

  useFrame(({ clock }) => {
    if (nightFactor <= 0) return;
    const flicker = 0.92 + Math.sin(clock.getElapsedTime() * 11.3) * 0.08;
    if (light1.current) light1.current.intensity = 1800 * nightFactor * flicker;
    if (light2.current) light2.current.intensity = 1400 * nightFactor * flicker;
  });

  if (nightFactor <= 0.01) return null;

  return (
    <group>
      {/* Temple Sanctuary Porch & Altar Firelight */}
      <pointLight
        ref={light1}
        position={[24, TEMPLE_MOUNT.esplanadeY + 22, 0]}
        color="#ff9b3d"
        distance={260}
        decay={1.5}
      />
      {/* Royal Stoa & Southern Steps Plaza Torch Glow */}
      <pointLight
        ref={light2}
        position={[12, TEMPLE_MOUNT.esplanadeY - 6, 265]}
        color="#ffa852"
        distance={220}
        decay={1.5}
      />
      {/* Herod's Royal Palace Courtyard Torches */}
      <pointLight
        position={[palX, palY, palZ]}
        color="#ff9f45"
        intensity={1300 * nightFactor}
        distance={220}
        decay={1.5}
      />
    </group>
  );
}

/**
 * v3.0 Realistic Atmospheric Haze, Altar Smoke, Live Birds, Dusk Torches,
 * and Adaptive Post-Processing (N8AO tuned for Street-Level vs. Aerial + Filmic ACES + Bloom).
 * Sky dome & IBL reflections are powered by the Poly Haven CC0 HDRI in JerusalemScene.tsx.
 */
export const CinematicAtmosphere: React.FC = () => {
  const hour = useAppStore((s) => s.hour);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const isNight = hour < 5.6 || hour > 18.8;
  const isGolden = (hour >= 5.6 && hour <= 8.0) || (hour >= 15.5 && hour <= 18.8);

  const fogColor = isNight ? '#0e1525' : isGolden ? '#dfccb2' : '#cfdbe6';
  const fogDensity =
    cameraMode === 'walk'
      ? isNight
        ? 0.00055
        : isGolden
          ? 0.00038
          : 0.00028
      : isNight
        ? 0.00038
        : isGolden
          ? 0.00026
          : 0.0002;

  return (
    <>
      {/* Subtle Mediterranean atmospheric light haze */}
      <fogExp2 attach="fog" args={[fogColor, fogDensity]} />

      {isNight && (
        <>
          <color attach="background" args={['#0a101d']} />
          <Stars radius={1800} depth={120} count={2800} factor={4} saturation={0.2} fade speed={0.4} />
        </>
      )}

      {/* Living World Atmosphere: Layered Altar Smoke, Embers, Soaring Birds & Dusk Torches */}
      <AltarIncenseSmoke />
      <SoaringBirds />
      <DuskNightTorches hour={hour} />

      {/* Tuned Filmic Post-Processing Stack (Adaptive N8AO + Subtle HDR Bloom + Vignette + ACES) */}
      <PostFXErrorBoundary>
        <EffectComposer multisampling={4}>
          <N8AO
            halfRes
            aoRadius={cameraMode === 'walk' ? 2.4 : 7.5}
            distanceFalloff={cameraMode === 'walk' ? 0.85 : 1.15}
            intensity={cameraMode === 'walk' ? 2.4 : 2.0}
            color="#1c150e"
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.08}
            luminanceSmoothing={0.25}
            intensity={0.34}
          />
          <Vignette eskil={false} offset={0.26} darkness={0.28} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </PostFXErrorBoundary>
    </>
  );
};
