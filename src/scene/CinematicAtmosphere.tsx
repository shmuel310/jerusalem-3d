import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { getJerusalemSunPosition, TEMPLE_MOUNT } from '../core/constants';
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
 * Animated Volumetric Sacrificial Smoke Plume drifting gently in the Jerusalem breeze
 * from the Altar of Burnt Sacrifice inside the Temple Court.
 */
function AltarIncenseSmoke() {
  const count = 42;
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    const arr: Array<{ phase: number; speed: number; driftX: number; driftZ: number; size: number }> = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        phase: i / count,
        speed: 0.045 + (i % 5) * 0.006,
        driftX: 16 + (i % 7) * 2.2,
        driftZ: -10 + (i % 6) * 2.4,
        size: 1.8 + (i % 4) * 0.7,
      });
    }
    return arr;
  }, []);

  // Altar sits ~45 m east of Sanctuary center along the 4.223 deg skewed axis
  const baseX = 27.5;
  const baseY = TEMPLE_MOUNT.esplanadeY + 13.8;
  const baseZ = -2.0;

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const life = (t * s.speed + s.phase) % 1; // 0..1 rising
      const y = baseY + life * 48;
      const x = baseX + Math.pow(life, 1.35) * s.driftX + Math.sin(t * 0.8 + i) * 1.4;
      const z = baseZ + Math.pow(life, 1.35) * s.driftZ + Math.cos(t * 0.6 + i) * 1.4;
      const scale = s.size * (0.45 + life * 2.4) * Math.sin(life * Math.PI);
      dummy.position.set(x, y, z);
      dummy.scale.set(scale, scale * 0.78, scale);
      dummy.rotation.set(life * 1.4, t * 0.2 + i, 0);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial
        color="#e8dfd2"
        transparent
        opacity={0.22}
        depthWrite={false}
        roughness={1.0}
      />
    </instancedMesh>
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
 * Nicanor Gate, Royal Stoa, Antonia Fortress, and Herod's Royal Palace.
 */
function DuskNightTorches({ hour }: { hour: number }) {
  const isDuskOrNight = hour < 6.4 || hour > 17.5;
  const nightFactor = isDuskOrNight
    ? hour < 6.4
      ? Math.min(1, (6.4 - hour) / 1.2)
      : Math.min(1, (hour - 17.5) / 1.2)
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
      {/* Royal Stoa & Southern Portico Warm Glow */}
      <pointLight
        ref={light2}
        position={[30, TEMPLE_MOUNT.esplanadeY + 26, 200]}
        color="#ffa852"
        distance={240}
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
 * Complete AAA Atmospheric Sky, Aerial Perspective, Live Motion & Post-Processing Pipeline:
 *  - Physically-based Rayleigh/Mie Sky Dome + Night Stars
 *  - Real-time N8AO Screen-Space Contact Ambient Occlusion
 *  - Filmic HDR Bloom on 24k Gold & Sacrificial Altar Embers
 *  - ACES Filmic Tone Mapping + Cinema Lens Vignette
 */
export const CinematicAtmosphere: React.FC = () => {
  const hour = useAppStore((s) => s.hour);
  const sunPos = useMemo(() => getJerusalemSunPosition(hour, 950), [hour]);
  const isNight = hour < 5.6 || hour > 18.8;
  const isDawnDusk = (hour >= 5.6 && hour <= 7.4) || (hour >= 16.8 && hour <= 18.8);

  const fogColor = isNight ? '#0e1525' : isDawnDusk ? '#d6a47e' : '#c8d6e3';
  const fogDensity = isNight ? 0.00038 : isDawnDusk ? 0.00028 : 0.00022;

  return (
    <>
      {/* Aerial Perspective Exponential Fog tinted dynamically to the Mediterranean horizon */}
      <fogExp2 attach="fog" args={[fogColor, fogDensity]} />

      {/* Physically-based Preetham/Hosek-Wilkie Atmospheric Scattering Sky */}
      {!isNight ? (
        <Sky
          distance={450000}
          sunPosition={sunPos}
          inclination={0.49}
          azimuth={0.25}
          turbidity={isDawnDusk ? 7.5 : 3.4}
          rayleigh={isDawnDusk ? 2.6 : 1.15}
          mieCoefficient={isDawnDusk ? 0.009 : 0.004}
          mieDirectionalG={0.86}
        />
      ) : (
        <>
          <color attach="background" args={['#0a101d']} />
          <Stars radius={1800} depth={120} count={2800} factor={4} saturation={0.2} fade speed={0.4} />
        </>
      )}

      {/* Living World Motion: Altar Smoke, Soaring Birds & Dusk/Night Torches */}
      <AltarIncenseSmoke />
      <SoaringBirds />
      <DuskNightTorches hour={hour} />

      {/* AAA Real-Time Post-Processing Stack (N8AO + HDR Bloom + Vignette + ACES Filmic) */}
      <PostFXErrorBoundary>
        <EffectComposer multisampling={4}>
          <N8AO
            halfRes
            aoRadius={8.5}
            distanceFalloff={1.15}
            intensity={2.1}
            color="#1c150e"
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.05}
            luminanceSmoothing={0.25}
            intensity={0.38}
          />
          <Vignette eskil={false} offset={0.24} darkness={0.34} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </PostFXErrorBoundary>
    </>
  );
};
