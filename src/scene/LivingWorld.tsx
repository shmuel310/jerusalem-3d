import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PLAT_LOCAL,
  PLAT_ORIGIN_OFFSET_X,
  PLAT_ORIGIN_OFFSET_Z,
  TEMPLE_MOUNT,
} from '../core/constants';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';
import { useAppStore } from '../store/useAppStore';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Draped 1st-century tunic/robe LatheGeometry (height ~1.48 m, ground at y=0). */
function createDrapedTunicGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.02),
    new THREE.Vector2(0.28, 0.45),
    new THREE.Vector2(0.22, 0.88), // waist sash
    new THREE.Vector2(0.26, 1.18), // chest / mantle
    new THREE.Vector2(0.29, 1.38), // shoulders
    new THREE.Vector2(0.11, 1.46), // neck
    new THREE.Vector2(0.0, 1.48),
  ];
  const geom = new THREE.LatheGeometry(pts, 8);
  geom.computeVertexNormals();
  return geom;
}

interface PilgrimAgent {
  mode: 'walk' | 'idle';
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  onEsplanade: boolean;
  speed: number;
  phase: number;
  scaleY: number;
  yawIdle: number;
  robeColor: [number, number, number];
}

const LIGHT_MODE_CROWD_CAP = 90;

/**
 * Animated 1st-century pilgrims, priests, and townsfolk in period dress
 * walking along the Southern Steps, Temple Esplanade, Western Wall Street,
 * and Pilgrim Street with natural gait bobbing and heading orientation.
 * Scales smoothly from 310 (High) to 90 (Light) without rebuilding GPU buffers.
 */
export const LivingWorld: React.FC<{ materials: MuseumMaterialSet }> = ({ materials }) => {
  const quality = useAppStore((s) => s.quality);
  const robeRef = useRef<THREE.InstancedMesh | null>(null);
  const headRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const tunicGeom = useMemo(() => createDrapedTunicGeometry(), []);
  const headGeom = useMemo(() => new THREE.SphereGeometry(0.145, 7, 7), []);

  const agents = useMemo<PilgrimAgent[]>(() => {
    const rand = seededRand(42033);
    const swX = PLAT_LOCAL.SW[0] + PLAT_ORIGIN_OFFSET_X;
    const swZ = PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z;
    const seX = PLAT_LOCAL.SE[0] + PLAT_ORIGIN_OFFSET_X;
    const stoaCenterX = (swX + seX) / 2;
    const doubleGateX = stoaCenterX - 30;

    const palette: Array<[number, number, number]> = [
      [0.92, 0.89, 0.81], // white/cream linen (priests & festival pilgrims)
      [0.78, 0.64, 0.45], // warm ochre wool
      [0.54, 0.31, 0.24], // madder red-brown cloak
      [0.28, 0.37, 0.48], // indigo-dyed tunic
      [0.36, 0.34, 0.29], // dark charcoal-brown mantle
      [0.68, 0.59, 0.46], // natural undyed wool
    ];

    const list: PilgrimAgent[] = [];

    // 1. Temple Esplanade & Court of Women walkers & conversing groups (160)
    for (let i = 0; i < 160; i++) {
      const isWalk = i % 3 !== 0;
      let x0 = -70 + rand() * 225;
      let z0 = -170 + rand() * 355;
      if (x0 > -46 && x0 < 126 && z0 > -58 && z0 < 58) {
        z0 = z0 < 0 ? -84 - rand() * 70 : 84 + rand() * 90;
      }
      const angle = rand() * Math.PI * 2;
      const dist = isWalk ? 16 + rand() * 34 : 0;
      let x1 = x0 + Math.cos(angle) * dist;
      let z1 = z0 + Math.sin(angle) * dist;
      x1 = Math.max(-72, Math.min(155, x1));
      z1 = Math.max(-175, Math.min(185, z1));

      list.push({
        mode: isWalk ? 'walk' : 'idle',
        x0,
        z0,
        x1,
        z1,
        onEsplanade: true,
        speed: 0.035 + rand() * 0.035,
        phase: rand(),
        scaleY: 0.92 + rand() * 0.16,
        yawIdle: rand() * Math.PI * 2,
        robeColor: palette[i % palette.length],
      });
    }

    // 2. Temple Mount Southern Steps & Ophel Plaza benchmark crowd (85)
    for (let i = 0; i < 85; i++) {
      const isStairWalker = i < 48;
      if (isStairWalker) {
        const laneX = doubleGateX - 28 + rand() * 56;
        const zTop = swZ + 4.5 + rand() * 3.0;
        const zBot = swZ + 33 + rand() * 10;
        const ascending = i % 2 === 0;
        list.push({
          mode: 'walk',
          x0: laneX,
          z0: ascending ? zBot : zTop,
          x1: laneX + (rand() - 0.5) * 4.5,
          z1: ascending ? zTop : zBot,
          onEsplanade: false,
          speed: 0.04 + rand() * 0.03,
          phase: rand(),
          scaleY: 0.92 + rand() * 0.16,
          yawIdle: 0,
          robeColor: palette[i % palette.length],
        });
      } else {
        const px = doubleGateX - 42 + rand() * 92;
        const pz = swZ + 32 + rand() * 18;
        list.push({
          mode: 'idle',
          x0: px,
          z0: pz,
          x1: px,
          z1: pz,
          onEsplanade: false,
          speed: 0,
          phase: rand(),
          scaleY: 0.92 + rand() * 0.16,
          yawIdle: rand() * Math.PI * 2,
          robeColor: palette[i % palette.length],
        });
      }
    }

    // 3. Herodian Western Wall Street & Pilgrim Street pedestrians (65)
    for (let i = 0; i < 65; i++) {
      const sx = swX - 15.5 + rand() * 9.0;
      const zStart = -68 + rand() * 170;
      const zEnd = zStart + (i % 2 === 0 ? 28 : -28);
      list.push({
        mode: 'walk',
        x0: sx,
        z0: zStart,
        x1: sx + (rand() - 0.5) * 2.0,
        z1: Math.max(-78, Math.min(220, zEnd)),
        onEsplanade: false,
        speed: 0.045 + rand() * 0.035,
        phase: rand(),
        scaleY: 0.92 + rand() * 0.16,
        yawIdle: 0,
        robeColor: palette[i % palette.length],
      });
    }

    return list;
  }, []);

  // Apply per-instance robe colors once
  const initializedColors = useRef(false);

  useFrame(({ clock }) => {
    const robeMesh = robeRef.current;
    const headMesh = headRef.current;
    if (!robeMesh || !headMesh) return;

    if (!initializedColors.current) {
      const col = new THREE.Color();
      agents.forEach((a, i) => {
        col.setRGB(a.robeColor[0], a.robeColor[1], a.robeColor[2]);
        robeMesh.setColorAt(i, col);
      });
      if (robeMesh.instanceColor) robeMesh.instanceColor.needsUpdate = true;
      initializedColors.current = true;
    }

    const activeCount =
      quality === 'light' ? Math.min(LIGHT_MODE_CROWD_CAP, agents.length) : agents.length;
    robeMesh.count = activeCount;
    headMesh.count = activeCount;

    const t = clock.getElapsedTime();
    const swZ = PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z;
    const southStairTopY = TEMPLE_MOUNT.esplanadeY - 6.5;

    for (let i = 0; i < activeCount; i++) {
      const a = agents[i];
      let x = a.x0;
      let z = a.z0;
      let yaw = a.yawIdle;
      let bob = 0;

      if (a.mode === 'walk') {
        // Ping-pong along path smoothly
        const raw = (t * a.speed + a.phase) % 2;
        const forward = raw < 1;
        const u = forward ? raw : 2 - raw;
        x = a.x0 + (a.x1 - a.x0) * u;
        z = a.z0 + (a.z1 - a.z0) * u;
        const dx = forward ? a.x1 - a.x0 : a.x0 - a.x1;
        const dz = forward ? a.z1 - a.z0 : a.z0 - a.z1;
        yaw = Math.atan2(dx, dz);
        bob = Math.abs(Math.sin(t * 6.2 + i * 1.3)) * 0.065;
      } else {
        bob = Math.sin(t * 1.4 + i) * 0.015;
      }

      let baseY: number;
      if (a.onEsplanade) {
        baseY = TEMPLE_MOUNT.esplanadeY + 0.1;
      } else if (z >= swZ + 1.4 && z <= swZ + 31.0 && Math.abs(x - 10) < 42) {
        // Interpolate smoothly along the Southern Steps slope
        const stepT = Math.max(0, Math.min(1, (z - (swZ + 1.4)) / 29.6));
        const footY = getTerrainY(x, swZ + 32) + 0.45;
        baseY = southStairTopY * (1 - stepT) + footY * stepT;
      } else {
        baseY = getTerrainY(x, z) + 0.45;
      }

      const sy = a.scaleY;
      dummy.position.set(x, baseY + bob, z);
      dummy.scale.set(1, sy, 1);
      dummy.rotation.set(0, yaw, a.mode === 'walk' ? Math.sin(t * 6.2 + i) * 0.03 : 0);
      dummy.updateMatrix();
      robeMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, baseY + bob + 1.56 * sy, z);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      headMesh.setMatrixAt(i, dummy.matrix);
    }

    robeMesh.instanceMatrix.needsUpdate = true;
    headMesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group name="AnimatedPilgrimsV3">
      <instancedMesh
        ref={robeRef}
        args={[tunicGeom, materials.pilgrimRobe, agents.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={headRef}
        args={[headGeom, materials.skinTone, agents.length]}
        castShadow
        frustumCulled={false}
      />
    </group>
  );
};
