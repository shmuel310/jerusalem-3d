import * as THREE from 'three';
import {
  PLAT_LOCAL,
  PLAT_ORIGIN_OFFSET_X,
  PLAT_ORIGIN_OFFSET_Z,
  TEMPLE_MOUNT,
} from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Custom 1st-century Judean terracotta amphora / storage jar LatheGeometry (height ~0.95 m). */
function createAmphoraGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.24, 0.22),
    new THREE.Vector2(0.29, 0.48),
    new THREE.Vector2(0.22, 0.68),
    new THREE.Vector2(0.11, 0.78),
    new THREE.Vector2(0.1, 0.88),
    new THREE.Vector2(0.145, 0.94),
    new THREE.Vector2(0.11, 0.95),
    new THREE.Vector2(0.08, 0.86),
  ];
  const geom = new THREE.LatheGeometry(pts, 10);
  geom.computeVertexNormals();
  return geom;
}

/** Sculpted flame-shaped Mediterranean Cypress LatheGeometry (unit height=1, base radius=1). */
export function createCypressGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.35, 0.05),
    new THREE.Vector2(0.82, 0.16),
    new THREE.Vector2(0.98, 0.34),
    new THREE.Vector2(0.86, 0.54),
    new THREE.Vector2(0.62, 0.74),
    new THREE.Vector2(0.32, 0.9),
    new THREE.Vector2(0.0, 1.0),
  ];
  const geom = new THREE.LatheGeometry(pts, 9);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Phase 2 Static & Instanced Life Props:
 *  - Detailed wooden market stalls with 4 cedar posts, merchant counters, and woven cloth awnings
 *    along the Southern Steps plaza, Herodian Western Wall Street, and Upper Market Agora
 *  - Terracotta amphorae & storage jars clustered around stalls, doorways, and mikva'ot
 *  - Period animals: sheep/goats near Sheep Gate (Bethesda) & Southern Plaza, pack donkeys on Pilgrim Street
 *  - Additional olive trees, sculpted cypresses, limestone rocks, and grass tufts framing the Southern Steps
 */
export function buildLifeAndPropsGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'LifeAndPropsV3';
  const rand = seededRand(90210);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const swX = PLAT_LOCAL.SW[0] + PLAT_ORIGIN_OFFSET_X;
  const swZ = PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z;
  const seX = PLAT_LOCAL.SE[0] + PLAT_ORIGIN_OFFSET_X;
  const stoaCenterX = (swX + seX) / 2;
  const doubleGateX = stoaCenterX - 30;
  const [bethX, bethZ] = latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]);
  const [agoX, agoZ] = latLonToXZ(SITE_GPS.upperMarketAgora[0], SITE_GPS.upperMarketAgora[1]);
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);

  // 1. Detailed Market Stalls (Cedar Posts + Merchant Counter + Woven Cloth Awning)
  interface StallSpec {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
    tint: [number, number, number];
  }
  const stalls: StallSpec[] = [];
  const awningPalette: Array<[number, number, number]> = [
    [0.88, 0.75, 0.56], // sun-bleached ochre linen
    [0.78, 0.44, 0.3],  // Judean terracotta dye
    [0.9, 0.85, 0.74],  // raw unbleached flax
    [0.36, 0.48, 0.58], // tekhelet / indigo-dyed cloth
    [0.68, 0.52, 0.34], // warm umber
  ];

  // A. Southern Steps / Ophel Plaza pilgrim stalls (flanking the plaza approach)
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1;
    const k = i % 4;
    const sx = doubleGateX + side * (41 + k * 7.5);
    const sz = swZ + 33 + (k % 2) * 8.5;
    const sy = getTerrainY(sx, sz) + 0.35;
    stalls.push({
      x: sx,
      y: sy,
      z: sz,
      rotY: side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
      w: 4.4,
      d: 3.2,
      tint: awningPalette[i % awningPalette.length],
    });
  }

  // B. Herodian Western Wall Street market row
  for (let i = 0; i < 16; i++) {
    const sz = -72 + i * 16.5;
    const sx = swX - 8.2;
    const sy = getTerrainY(sx, sz) + 0.55;
    stalls.push({
      x: sx,
      y: sy,
      z: sz,
      rotY: -Math.PI / 2,
      w: 5.4,
      d: 3.4,
      tint: awningPalette[(i + 1) % awningPalette.length],
    });
  }

  // C. Upper Market Agora stalls
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const sx = agoX - 14 + col * 9.5;
    const sz = agoZ - 8 + row * 16;
    const sy = getTerrainY(sx, sz) + 1.1;
    stalls.push({
      x: sx,
      y: sy,
      z: sz,
      rotY: row === 0 ? 0 : Math.PI,
      w: 4.6,
      d: 3.2,
      tint: awningPalette[(i + 2) % awningPalette.length],
    });
  }

  // Instanced stall components: 4 posts + counter + sloped cloth awning
  const postGeom = new THREE.CylinderGeometry(0.11, 0.13, 3.1, 6);
  const counterGeom = new THREE.BoxGeometry(1, 0.95, 1);
  const canopyGeom = new THREE.BoxGeometry(1, 0.12, 1);

  const postInst = new THREE.InstancedMesh(postGeom, mats.cedarWood, stalls.length * 4);
  const counterInst = new THREE.InstancedMesh(counterGeom, mats.cedarWood, stalls.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeom, mats.linenAwning, stalls.length);
  postInst.castShadow = true;
  counterInst.castShadow = true;
  counterInst.receiveShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  let pIdx = 0;
  stalls.forEach((st, i) => {
    const cos = Math.cos(st.rotY);
    const sin = Math.sin(st.rotY);
    const localToWorld = (lx: number, ly: number, lz: number): [number, number, number] => [
      st.x + lx * cos + lz * sin,
      st.y + ly,
      st.z - lx * sin + lz * cos,
    ];

    // 4 wooden corner posts
    for (const px of [-st.w * 0.46, st.w * 0.46]) {
      for (const pz of [-st.d * 0.44, st.d * 0.44]) {
        const [wx, wy, wz] = localToWorld(px, 1.55, pz);
        dummy.position.set(wx, wy, wz);
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, st.rotY, 0);
        dummy.updateMatrix();
        postInst.setMatrixAt(pIdx++, dummy.matrix);
      }
    }

    // Wooden counter bench
    const [cx, cy, cz] = localToWorld(0, 0.48, -st.d * 0.18);
    dummy.position.set(cx, cy, cz);
    dummy.scale.set(st.w * 0.88, 1, st.d * 0.42);
    dummy.rotation.set(0, st.rotY, 0);
    dummy.updateMatrix();
    counterInst.setMatrixAt(i, dummy.matrix);

    // Sloped woven-linen cloth canopy
    const [ax, ay, az] = localToWorld(0, 3.15, 0);
    dummy.position.set(ax, ay, az);
    dummy.scale.set(st.w * 1.08, 1, st.d * 1.15);
    dummy.rotation.set(0.15, st.rotY, 0);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);
    color.setRGB(st.tint[0], st.tint[1], st.tint[2]);
    canopyInst.setColorAt(i, color);
  });

  postInst.instanceMatrix.needsUpdate = true;
  counterInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  group.add(postInst, counterInst, canopyInst);

  // 2. Terracotta Amphorae / Storage Jars (clustered at stalls, Southern Steps, Mikva'ot & Siloam)
  const jarPositions: Array<[number, number, number, number]> = [];
  for (const st of stalls) {
    const count = 4;
    for (let j = 0; j < count; j++) {
      const jx = st.x + (rand() - 0.5) * 4.4;
      const jz = st.z + (rand() - 0.5) * 3.4;
      jarPositions.push([jx, st.y, jz, 0.8 + rand() * 0.42]);
    }
  }
  // Extra water jars around Southern Steps & Mikva'ot & Siloam
  for (let i = 0; i < 36; i++) {
    const jx = doubleGateX - 48 + rand() * 115;
    const jz = swZ + 32 + rand() * 20;
    jarPositions.push([jx, getTerrainY(jx, jz) + 0.35, jz, 0.85 + rand() * 0.45]);
  }
  for (let i = 0; i < 18; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = 24 + rand() * 12;
    const jx = silX + Math.cos(ang) * rad;
    const jz = silZ + Math.sin(ang) * rad;
    jarPositions.push([jx, getTerrainY(jx, jz) + 0.4, jz, 0.85 + rand() * 0.4]);
  }

  const amphoraGeom = createAmphoraGeometry();
  const jarInst = new THREE.InstancedMesh(amphoraGeom, mats.terracottaJar, jarPositions.length);
  jarInst.castShadow = true;
  jarInst.receiveShadow = true;
  jarPositions.forEach(([x, y, z, sc], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set((rand() - 0.5) * 0.1, rand() * Math.PI * 2, (rand() - 0.5) * 0.1);
    dummy.updateMatrix();
    jarInst.setMatrixAt(i, dummy.matrix);
    const v = 0.82 + rand() * 0.28;
    color.setRGB(0.76 * v, 0.45 * v, 0.3 * v);
    jarInst.setColorAt(i, color);
  });
  jarInst.instanceMatrix.needsUpdate = true;
  if (jarInst.instanceColor) jarInst.instanceColor.needsUpdate = true;
  group.add(jarInst);

  // 3. Period Animals: Sacrificial Sheep Flocks (near Pool of Bethesda / Sheep Gate & Southern Approaches)
  const sheepSpots: Array<[number, number, number]> = [];
  // Sheep Gate / Pool of Bethesda flock
  for (let i = 0; i < 24; i++) {
    const sx = bethX - 38 + rand() * 44;
    const sz = bethZ + 28 + rand() * 34;
    sheepSpots.push([sx, getTerrainY(sx, sz) + 0.48, sz]);
  }
  // Southern Ophel flock
  for (let i = 0; i < 18; i++) {
    const sx = doubleGateX + 55 + rand() * 42;
    const sz = swZ + 44 + rand() * 26;
    sheepSpots.push([sx, getTerrainY(sx, sz) + 0.48, sz]);
  }

  const sheepBodyGeom = new THREE.CapsuleGeometry(0.32, 0.56, 4, 7);
  sheepBodyGeom.rotateZ(Math.PI / 2);
  const sheepHeadGeom = new THREE.SphereGeometry(0.18, 6, 6);
  const sheepBodyInst = new THREE.InstancedMesh(sheepBodyGeom, mats.woolAnimal, sheepSpots.length);
  const sheepHeadInst = new THREE.InstancedMesh(sheepHeadGeom, mats.donkeyCoat, sheepSpots.length);
  sheepBodyInst.castShadow = true;
  sheepBodyInst.receiveShadow = true;
  sheepHeadInst.castShadow = true;

  sheepSpots.forEach(([x, y, z], i) => {
    const yaw = rand() * Math.PI * 2;
    const sc = 0.88 + rand() * 0.25;
    dummy.position.set(x, y, z);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, yaw, 0);
    dummy.updateMatrix();
    sheepBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + Math.cos(yaw) * 0.48 * sc, y + 0.14 * sc, z - Math.sin(yaw) * 0.48 * sc);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, yaw, 0);
    dummy.updateMatrix();
    sheepHeadInst.setMatrixAt(i, dummy.matrix);
  });
  sheepBodyInst.instanceMatrix.needsUpdate = true;
  sheepHeadInst.instanceMatrix.needsUpdate = true;
  group.add(sheepBodyInst, sheepHeadInst);

  // Pack Donkeys with panniers along Western Wall Street & Southern Plaza
  const donkeySpots: Array<[number, number, number, number]> = [
    [swX - 13.5, getTerrainY(swX - 13.5, 45) + 0.82, 45, 0.15],
    [swX - 12.8, getTerrainY(swX - 12.8, 125) + 0.82, 125, -0.2],
    [doubleGateX - 42, getTerrainY(doubleGateX - 42, swZ + 45) + 0.82, swZ + 45, 1.1],
    [doubleGateX + 46, getTerrainY(doubleGateX + 46, swZ + 48) + 0.82, swZ + 48, -1.3],
    [silX + 28, getTerrainY(silX + 28, silZ - 14) + 0.82, silZ - 14, 0.7],
  ];
  const donkeyBodyGeom = new THREE.CapsuleGeometry(0.42, 0.95, 4, 8);
  donkeyBodyGeom.rotateZ(Math.PI / 2);
  const donkeyBodyInst = new THREE.InstancedMesh(donkeyBodyGeom, mats.donkeyCoat, donkeySpots.length);
  const pannierInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.75, 0.55, 1.1),
    mats.linenAwning,
    donkeySpots.length,
  );
  donkeyBodyInst.castShadow = true;
  pannierInst.castShadow = true;

  donkeySpots.forEach(([x, y, z, yaw], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, yaw, 0);
    dummy.updateMatrix();
    donkeyBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 0.08, z);
    dummy.rotation.set(0, yaw, 0);
    dummy.updateMatrix();
    pannierInst.setMatrixAt(i, dummy.matrix);
  });
  donkeyBodyInst.instanceMatrix.needsUpdate = true;
  pannierInst.instanceMatrix.needsUpdate = true;
  group.add(donkeyBodyInst, pannierInst);

  // 4. Southern Steps & Ophel Terrace Olive Trees, Sculpted Cypresses & Limestone Rocks
  const localCypressPositions: Array<[number, number]> = [
    [doubleGateX - 56, swZ + 38],
    [doubleGateX - 66, swZ + 52],
    [doubleGateX + 86, swZ + 36],
    [doubleGateX + 94, swZ + 48],
    [doubleGateX + 38, swZ + 56],
    [doubleGateX - 48, swZ + 60],
  ];
  const cypressGeom = createCypressGeometry();
  const cInst = new THREE.InstancedMesh(cypressGeom, mats.foliageCypress, localCypressPositions.length);
  cInst.castShadow = true;
  cInst.receiveShadow = true;
  localCypressPositions.forEach(([cx, cz], i) => {
    const cy = getTerrainY(cx, cz);
    const h = 9.5 + rand() * 4.0;
    const rad = 1.45 + rand() * 0.45;
    dummy.position.set(cx, cy - 0.3, cz);
    dummy.scale.set(rad, h, rad);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix();
    cInst.setMatrixAt(i, dummy.matrix);
  });
  cInst.instanceMatrix.needsUpdate = true;
  group.add(cInst);

  // Clustered Judean limestone rocks & wild grass tufts around Southern Steps flanks
  const localRockCount = 48;
  const rockGeom = new THREE.DodecahedronGeometry(1, 1);
  const rockInst = new THREE.InstancedMesh(rockGeom, mats.quarryStone, localRockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  for (let i = 0; i < localRockCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const rx = doubleGateX + side * (44 + rand() * 68);
    const rz = swZ + 12 + rand() * 54;
    const ry = getTerrainY(rx, rz);
    const sx = 0.9 + rand() * 2.2;
    const sy = 0.5 + rand() * 1.1;
    const sz = 0.9 + rand() * 2.1;
    dummy.position.set(rx, ry + sy * 0.25, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set((rand() - 0.5) * 0.4, rand() * Math.PI, (rand() - 0.5) * 0.4);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  group.add(rockInst);

  // Subtle decorative potted olive / herb planters near the Temple Esplanade colonnades
  const grassCount = 160;
  const grassGeom = new THREE.ConeGeometry(0.45, 0.75, 5);
  const grassInst = new THREE.InstancedMesh(grassGeom, mats.scrubBush, grassCount);
  grassInst.receiveShadow = true;
  for (let i = 0; i < grassCount; i++) {
    const gx = doubleGateX - 85 + rand() * 195;
    const gz = swZ + 28 + rand() * 48;
    // Keep paved plaza center clear
    if (Math.abs(gx - doubleGateX) < 35 && gz < swZ + 46) {
      dummy.scale.set(0, 0, 0);
    } else {
      const gy = getTerrainY(gx, gz);
      const sc = 0.7 + rand() * 1.1;
      dummy.position.set(gx, gy + 0.25 * sc, gz);
      dummy.scale.set(sc * 1.4, sc * 0.75, sc * 1.4);
      dummy.rotation.set(0, rand() * Math.PI, 0);
    }
    dummy.updateMatrix();
    grassInst.setMatrixAt(i, dummy.matrix);
  }
  grassInst.instanceMatrix.needsUpdate = true;
  group.add(grassInst);

  // Suppress unused import warning if TEMPLE_MOUNT is used later
  void TEMPLE_MOUNT;

  return group;
}
