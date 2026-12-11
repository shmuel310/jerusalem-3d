import * as THREE from 'three';
import { PLAT_LOCAL, PLAT_ORIGIN_OFFSET_X, PLAT_ORIGIN_OFFSET_Z, TEMPLE_MOUNT } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY, sampleFootprintStats } from '../core/terrain';
import { createCypressGeometry } from './lifeAndProps';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Lightweight non-indexed box merger for instanced architectural sub-assemblies. */
function mergeSimpleBoxes(
  boxes: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }>,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const template = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const tPos = template.attributes.position;
  const tNorm = template.attributes.normal;
  const tUv = template.attributes.uv;

  for (const b of boxes) {
    for (let i = 0; i < tPos.count; i++) {
      positions.push(
        tPos.getX(i) * b.sx + b.x,
        tPos.getY(i) * b.sy + b.y,
        tPos.getZ(i) * b.sz + b.z,
      );
      normals.push(tNorm.getX(i), tNorm.getY(i), tNorm.getZ(i));
      uvs.push(tUv.getX(i), tUv.getY(i));
    }
  }
  template.dispose();

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geom;
}

/**
 * Hollow 4-wall roof parapet rim (unit footprint 1×1×1) so every Jerusalem rooftop
 * reads as a true sunken stone terrace that catches crisp architectural shadows.
 */
function createHollowParapetGeometry(): THREE.BufferGeometry {
  const t = 0.085;
  return mergeSimpleBoxes([
    { x: 0, y: 0, z: 0.5 - t / 2, sx: 1.0, sy: 1.0, sz: t },
    { x: 0, y: 0, z: -0.5 + t / 2, sx: 1.0, sy: 1.0, sz: t },
    { x: 0.5 - t / 2, y: 0, z: 0, sx: t, sy: 1.0, sz: 1.0 - t * 2 },
    { x: -0.5 + t / 2, y: 0, z: 0, sx: t, sy: 1.0, sz: 1.0 - t * 2 },
  ]);
}

/**
 * Multi-bay Mediterranean facade apertures (3 upper-story recessed windows per face +
 * ground-floor doorway openings) in unit building coordinates (-0.5..+0.5).
 */
function createMultiBayFenestrationGeometry(): THREE.BufferGeometry {
  const boxes: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }> = [];
  const winOffsets = [-0.27, 0, 0.27];
  const winW = 0.11;
  const winH = 0.17;
  const winY = 0.21;
  const depth = 0.04;

  // Front (+Z) & Back (-Z) upper windows
  for (const ox of winOffsets) {
    boxes.push({ x: ox, y: winY, z: 0.5, sx: winW, sy: winH, sz: depth });
    boxes.push({ x: ox, y: winY, z: -0.5, sx: winW, sy: winH, sz: depth });
  }
  // East (+X) & West (-X) upper windows
  for (const oz of winOffsets) {
    boxes.push({ x: 0.5, y: winY, z: oz, sx: depth, sy: winH, sz: winW });
    boxes.push({ x: -0.5, y: winY, z: oz, sx: depth, sy: winH, sz: winW });
  }
  // Ground-floor recessed doorway portals (front & east)
  boxes.push({ x: 0, y: -0.26, z: 0.5, sx: 0.14, sy: 0.34, sz: depth });
  boxes.push({ x: 0.5, y: -0.26, z: 0, sx: depth, sy: 0.34, sz: 0.14 });

  return mergeSimpleBoxes(boxes);
}

/**
 * Open-frame rooftop timber shade pergola (4 slim corner posts + slatted canopy beams)
 * replacing solid wooden cubes for realistic Mediterranean roofscapes.
 */
function createOpenPergolaGeometry(): THREE.BufferGeometry {
  const postT = 0.08;
  const postH = 0.88;
  const px = 0.44;
  const pz = 0.44;
  return mergeSimpleBoxes([
    // 4 corner posts
    { x: -px, y: -0.06, z: -pz, sx: postT, sy: postH, sz: postT },
    { x: px, y: -0.06, z: -pz, sx: postT, sy: postH, sz: postT },
    { x: -px, y: -0.06, z: pz, sx: postT, sy: postH, sz: postT },
    { x: px, y: -0.06, z: pz, sx: postT, sy: postH, sz: postT },
    // Perimeter beams
    { x: 0, y: 0.41, z: -pz, sx: 1.0, sy: 0.1, sz: 0.09 },
    { x: 0, y: 0.41, z: pz, sx: 1.0, sy: 0.1, sz: 0.09 },
    // Slatted shade rafters
    { x: -0.3, y: 0.46, z: 0, sx: 0.09, sy: 0.07, sz: 1.04 },
    { x: -0.1, y: 0.46, z: 0, sx: 0.09, sy: 0.07, sz: 1.04 },
    { x: 0.1, y: 0.46, z: 0, sx: 0.09, sy: 0.07, sz: 1.04 },
    { x: 0.3, y: 0.46, z: 0, sx: 0.09, sy: 0.07, sz: 1.04 },
  ]);
}

export interface CityHouseSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rot: number;
  district: 'upper' | 'lower' | 'market';
  hasPergola: boolean;
}

/**
 * Deterministic generator of 1st-century Jerusalem residential quarters (Upper City courtyard
 * mansions, Lower City terraced houses, and Northern Market Quarter inside the Second Wall).
 * Exported so scripts/verify-geometry.ts can mathematically audit zero-sinking grounding.
 */
export function generateCityHouseSpecs(): CityHouseSpec[] {
  const rand = seededRandom(3033);

  const [herodX, herodZ] = latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]);
  const [hasX, hasZ] = latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]);
  const [caiX, caiZ] = latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]);
  const [conX, conZ] = latLonToXZ(SITE_GPS.councilChamber[0], SITE_GPS.councilChamber[1]);
  const [supX, supZ] = latLonToXZ(31.7736, 35.2299);
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const [thX, thZ] = latLonToXZ(SITE_GPS.herodianTheater[0], SITE_GPS.herodianTheater[1]);
  const [helX, helZ] = latLonToXZ(SITE_GPS.adiabenePalaces[0], SITE_GPS.adiabenePalaces[1]);
  const [agoX, agoZ] = latLonToXZ(SITE_GPS.upperMarketAgora[0], SITE_GPS.upperMarketAgora[1]);
  const [hulX, hulZ] = latLonToXZ(SITE_GPS.tombOfHuldah[0], SITE_GPS.tombOfHuldah[1]);
  const [davX, davZ] = latLonToXZ(SITE_GPS.davidsTomb[0], SITE_GPS.davidsTomb[1]);
  const [synX, synZ] = latLonToXZ(SITE_GPS.synagogueOfFreedmen[0], SITE_GPS.synagogueOfFreedmen[1]);
  const [fishX, fishZ] = latLonToXZ(SITE_GPS.fishGate[0], SITE_GPS.fishGate[1]);

  const houses: CityHouseSpec[] = [];

  for (let i = 0; i < 290; i++) {
    const x = -645 + rand() * 440;
    const z = 115 + rand() * 545;
    if (Math.hypot(x - herodX, z - herodZ) < 130) continue;
    if (Math.hypot(x - hasX, z - hasZ) < 64) continue;
    if (Math.hypot(x - caiX, z - caiZ) < 52) continue;
    if (Math.hypot(x - conX, z - conZ) < 46) continue;
    if (Math.hypot(x - supX, z - supZ) < 36) continue;
    if (Math.hypot(x - thX, z - thZ) < 44) continue;
    if (Math.hypot(x - agoX, z - agoZ) < 46) continue;
    if (Math.hypot(x - davX, z - davZ) < 26) continue;
    houses.push({
      x,
      z,
      w: 14 + rand() * 14,
      h: 7.5 + rand() * 5.8,
      d: 14 + rand() * 14,
      rot: (rand() - 0.5) * 0.22,
      district: 'upper',
      hasPergola: rand() > 0.35,
    });
  }

  for (let i = 0; i < 380; i++) {
    const x = -210 + rand() * 290;
    const z = 278 + rand() * 490;
    if (Math.hypot(x - silX, z - silZ) < 68) continue;
    if (Math.hypot(x - helX, z - helZ) < 48) continue;
    if (Math.hypot(x - hulX, z - hulZ) < 22) continue;
    if (Math.hypot(x - synX, z - synZ) < 34) continue;
    if (Math.abs(x + 92) < 16 && z > 320 && z < 760) continue;
    houses.push({
      x,
      z,
      w: 8.0 + rand() * 9.0,
      h: 5.5 + rand() * 4.5,
      d: 8.0 + rand() * 9.0,
      rot: (rand() - 0.5) * 0.32,
      district: 'lower',
      hasPergola: rand() > 0.65,
    });
  }

  for (let i = 0; i < 155; i++) {
    const x = -405 + rand() * 225;
    const z = -195 + rand() * 255;
    if (Math.hypot(x - golX, z - golZ) < 118) continue;
    if (Math.hypot(x - fishX, z - fishZ) < 30) continue;
    if (z < -0.95 * x - 410) continue;
    houses.push({
      x,
      z,
      w: 9.0 + rand() * 8.5,
      h: 6.0 + rand() * 4.2,
      d: 9.0 + rand() * 8.5,
      rot: (rand() - 0.5) * 0.2,
      district: 'market',
      hasPergola: rand() > 0.55,
    });
  }

  return houses;
}

/**
 * Open-world ArchViz InstancedMesh city fabric with ZERO-SINKING terrain grounding,
 * hollow rooftop parapet terraces, multi-bay recessed window/doorway facades,
 * offset rooftop upper rooms (aliyah), open-frame timber shade pergolas,
 * dry-stone Judean agricultural terrace walls, organic 4-lobe Mediterranean Olive trees,
 * Cypress spires, 1,100 hillside scrub tufts, and Kidron limestone outcrops.
 */
export function buildCityFabricGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CityFabricAndGroves';
  const rand = seededRandom(7733);
  const dummy = new THREE.Object3D();

  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const [gethX, gethZ] = latLonToXZ(SITE_GPS.gethsemane[0], SITE_GPS.gethsemane[1]);
  const swX = PLAT_LOCAL.SW[0] + PLAT_ORIGIN_OFFSET_X;
  const swZ = PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z;

  const houses = generateCityHouseSpecs();
  const n = houses.length;

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const hollowParapetGeom = createHollowParapetGeometry();
  const fenestrationGeom = createMultiBayFenestrationGeometry();
  const openPergolaGeom = createOpenPergolaGeometry();

  const plinthInst = new THREE.InstancedMesh(unitBox, mats.terraceStone, n);
  const bodyInst = new THREE.InstancedMesh(unitBox, mats.plasterHouse, n);
  const corniceInst = new THREE.InstancedMesh(unitBox, mats.dressedLimestone, n);
  const parapetInst = new THREE.InstancedMesh(hollowParapetGeom, mats.dressedLimestone, n);
  const fenestrationInst = new THREE.InstancedMesh(fenestrationGeom, mats.darkRecess, n);

  const pergolaHouses = houses.filter((h) => h.hasPergola);
  const pergolaInst = new THREE.InstancedMesh(openPergolaGeom, mats.cedarWood, pergolaHouses.length);

  // Offset rooftop upper-room chambers (aliyah) on ~46% of houses for authentic Mediterranean skyline
  const aliyahIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    if (i % 7 === 0 || i % 3 === 1) aliyahIndices.push(i);
  }
  const aliyahInst = new THREE.InstancedMesh(unitBox, mats.plasterHouse, aliyahIndices.length);
  const aliyahCapInst = new THREE.InstancedMesh(hollowParapetGeom, mats.dressedLimestone, aliyahIndices.length);

  plinthInst.castShadow = true;
  plinthInst.receiveShadow = true;
  bodyInst.castShadow = true;
  bodyInst.receiveShadow = true;
  bodyInst.name = 'InstancedJerusalemHouses';
  corniceInst.castShadow = true;
  corniceInst.receiveShadow = true;
  parapetInst.castShadow = true;
  parapetInst.receiveShadow = true;
  pergolaInst.castShadow = true;
  aliyahInst.castShadow = true;
  aliyahInst.receiveShadow = true;
  aliyahCapInst.castShadow = true;

  const color = new THREE.Color();
  let pIdx = 0;
  let aIdx = 0;
  const aliyahSet = new Set(aliyahIndices);

  houses.forEach((b, i) => {
    const stats = sampleFootprintStats(b.x, b.z, b.w, b.d, b.rot, 3);
    const floorY = stats.maxY + 0.35;
    const baseY = stats.minY - 2.6;
    const plinthH = Math.max(1.4, floorY - baseY);

    dummy.position.set(b.x, baseY + plinthH / 2, b.z);
    dummy.scale.set(b.w + 0.85, plinthH, b.d + 0.85);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(b.x, floorY + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(i, dummy.matrix);

    const shade = 0.88 + rand() * 0.18;
    if (b.district === 'upper') {
      color.setRGB(0.96 * shade, 0.92 * shade, 0.83 * shade);
    } else if (b.district === 'lower') {
      color.setRGB(0.88 * shade, 0.81 * shade, 0.7 * shade);
    } else {
      color.setRGB(0.92 * shade, 0.86 * shade, 0.76 * shade);
    }
    bodyInst.setColorAt(i, color);

    // Crisp overhanging limestone cornice stringcourse below roof parapet
    dummy.position.set(b.x, floorY + b.h - 0.12, b.z);
    dummy.scale.set(b.w + 0.55, 0.38, b.d + 0.55);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    corniceInst.setMatrixAt(i, dummy.matrix);

    // Hollow 4-wall stone parapet rim creating sunken rooftop terraces
    const parapetH = b.district === 'upper' ? 1.1 : 0.85;
    dummy.position.set(b.x, floorY + b.h + parapetH / 2, b.z);
    dummy.scale.set(b.w + 0.2, parapetH, b.d + 0.2);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    parapetInst.setMatrixAt(i, dummy.matrix);

    // Multi-bay recessed windows & doorway apertures
    dummy.position.set(b.x, floorY + b.h / 2, b.z);
    dummy.scale.set(b.w + 0.08, b.h, b.d + 0.08);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    fenestrationInst.setMatrixAt(i, dummy.matrix);

    const cosR = Math.cos(b.rot);
    const sinR = Math.sin(b.rot);

    if (aliyahSet.has(i)) {
      const aw = b.w * (0.36 + (i % 3) * 0.07);
      const ad = b.d * (0.36 + (i % 2) * 0.08);
      const ah = 2.4 + (i % 4) * 0.45;
      const offX = (i % 2 === 0 ? 1 : -1) * (b.w * 0.22);
      const offZ = (i % 3 === 0 ? 1 : -1) * (b.d * 0.22);
      const wx = b.x + offX * cosR + offZ * sinR;
      const wz = b.z - offX * sinR + offZ * cosR;

      dummy.position.set(wx, floorY + b.h + ah / 2, wz);
      dummy.scale.set(aw, ah, ad);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      aliyahInst.setMatrixAt(aIdx, dummy.matrix);
      aliyahInst.setColorAt(aIdx, color);

      dummy.position.set(wx, floorY + b.h + ah + 0.28, wz);
      dummy.scale.set(aw + 0.16, 0.52, ad + 0.16);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      aliyahCapInst.setMatrixAt(aIdx, dummy.matrix);
      aIdx++;
    }

    if (b.hasPergola) {
      const offX = (i % 2 === 0 ? -1 : 1) * (b.w * 0.18);
      const offZ = (i % 3 === 0 ? -1 : 1) * (b.d * 0.18);
      const px = b.x + offX * cosR + offZ * sinR;
      const pz = b.z - offX * sinR + offZ * cosR;
      dummy.position.set(px, floorY + b.h + 1.25, pz);
      dummy.scale.set(b.w * 0.34, 2.35, b.d * 0.34);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      pergolaInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  });

  plinthInst.instanceMatrix.needsUpdate = true;
  bodyInst.instanceMatrix.needsUpdate = true;
  if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
  corniceInst.instanceMatrix.needsUpdate = true;
  parapetInst.instanceMatrix.needsUpdate = true;
  fenestrationInst.instanceMatrix.needsUpdate = true;
  pergolaInst.instanceMatrix.needsUpdate = true;
  aliyahInst.instanceMatrix.needsUpdate = true;
  if (aliyahInst.instanceColor) aliyahInst.instanceColor.needsUpdate = true;
  aliyahCapInst.instanceMatrix.needsUpdate = true;
  group.add(
    plinthInst,
    bodyInst,
    corniceInst,
    parapetInst,
    fenestrationInst,
    pergolaInst,
    aliyahInst,
    aliyahCapInst,
  );

  // 160 Dry-Stone Judean Agricultural Terrace Walls along Mount of Olives & Kidron slopes
  const terraceCount = 160;
  const terraceInst = new THREE.InstancedMesh(unitBox, mats.terraceStone, terraceCount);
  terraceInst.castShadow = true;
  terraceInst.receiveShadow = true;
  terraceInst.name = 'HillsideAgriculturalTerraces';
  for (let i = 0; i < terraceCount; i++) {
    const x = 310 + rand() * 580;
    const z = -460 + rand() * 1040;
    const y = getTerrainY(x, z);
    const len = 18 + rand() * 28;
    const h = 1.6 + rand() * 1.4;
    // Align roughly north-south along Mount of Olives contour lines
    const rotY = (rand() - 0.5) * 0.35;
    dummy.position.set(x, y + h * 0.25, z);
    dummy.scale.set(1.4, h, len);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    terraceInst.setMatrixAt(i, dummy.matrix);
  }
  terraceInst.instanceMatrix.needsUpdate = true;
  group.add(terraceInst);

  // Organic 4-Lobe Mediterranean Olive Groves
  const olives: Array<[number, number, number]> = [];
  for (let i = 0; i < 240; i++) {
    const x = gethX - 105 + rand() * 540;
    const z = gethZ - 390 + rand() * 880;
    olives.push([x, z, 3.6 + rand() * 3.0]);
  }
  for (let i = 0; i < 36; i++) {
    const x = golX - 65 + rand() * 110;
    const z = golZ - 65 + rand() * 110;
    if (Math.hypot(x - golX, z - golZ) < 30) continue;
    olives.push([x, z, 3.0 + rand() * 2.4]);
  }

  const LOBES_PER_TREE = 4;
  const trunkGeom = new THREE.CylinderGeometry(0.32, 0.58, 1, 7);
  const crownGeom = new THREE.IcosahedronGeometry(1, 1);
  const trunkInst = new THREE.InstancedMesh(trunkGeom, mats.cedarWood, olives.length);
  const crownInst = new THREE.InstancedMesh(
    crownGeom,
    mats.foliageOlive,
    olives.length * LOBES_PER_TREE,
  );
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  crownInst.name = 'OliveGroves';

  let lobeIdx = 0;
  olives.forEach(([x, z, r], i) => {
    const y = getTerrainY(x, z);
    const trunkH = r * 0.92;

    dummy.position.set(x, y + trunkH * 0.45 - 0.4, z);
    dummy.scale.set(r * 0.32, trunkH, r * 0.32);
    dummy.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI, (rand() - 0.5) * 0.18);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    const lobeOffsets: Array<[number, number, number, number]> = [
      [0, 0.35, 0, 0.95],
      [r * 0.55, 0.12, r * 0.35, 0.74],
      [-r * 0.52, 0.18, r * 0.38, 0.72],
      [r * 0.08, 0.15, -r * 0.56, 0.76],
    ];
    const baseAngle = rand() * Math.PI * 2;
    const cosA = Math.cos(baseAngle);
    const sinA = Math.sin(baseAngle);

    for (const [lx, ly, lz, sc] of lobeOffsets) {
      const rx = lx * cosA - lz * sinA;
      const rz = lx * sinA + lz * cosA;
      dummy.position.set(x + rx, y + trunkH + ly * r, z + rz);
      dummy.scale.set(r * sc * (0.9 + rand() * 0.2), r * sc * 0.62, r * sc * (0.9 + rand() * 0.2));
      dummy.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
      dummy.updateMatrix();
      crownInst.setMatrixAt(lobeIdx, dummy.matrix);

      const gVar = 0.84 + rand() * 0.34;
      color.setRGB(0.39 * gVar, 0.46 * gVar, 0.29 * gVar);
      crownInst.setColorAt(lobeIdx, color);
      lobeIdx++;
    }
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  group.add(trunkInst, crownInst);

  // Mediterranean Cypress Spires
  const cypressCount = 65;
  const cypressGeom = createCypressGeometry();
  const cypressInst = new THREE.InstancedMesh(cypressGeom, mats.foliageCypress, cypressCount);
  cypressInst.castShadow = true;
  for (let i = 0; i < cypressCount; i++) {
    const x = gethX - 30 + rand() * 440;
    const z = gethZ - 340 + rand() * 740;
    const y = getTerrainY(x, z);
    const h = 8.5 + rand() * 5.5;
    const rad = 1.3 + rand() * 0.7;
    dummy.position.set(x, y - 0.5, z);
    dummy.scale.set(rad, h, rad);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix();
    cypressInst.setMatrixAt(i, dummy.matrix);
  }
  cypressInst.instanceMatrix.needsUpdate = true;
  group.add(cypressInst);

  // 1,100 Mediterranean Hillside Scrub Bushes & Wild Grass Tufts
  const scrubCount = 1100;
  const scrubGeom = new THREE.DodecahedronGeometry(1, 0);
  const scrubInst = new THREE.InstancedMesh(scrubGeom, mats.scrubBush, scrubCount);
  scrubInst.receiveShadow = true;
  for (let i = 0; i < scrubCount; i++) {
    const region = i % 3;
    let x = 0;
    let z = 0;
    if (region === 0) {
      x = 185 + rand() * 680;
      z = -460 + rand() * 1020;
    } else if (region === 1) {
      x = -760 + rand() * 380;
      z = -520 + rand() * 420;
    } else {
      x = -520 + rand() * 880;
      z = 740 + rand() * 280;
    }
    const y = getTerrainY(x, z);
    const sr = 0.8 + rand() * 1.9;
    dummy.position.set(x, y + sr * 0.25, z);
    dummy.scale.set(sr * 1.25, sr * 0.55, sr * 1.15);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix();
    scrubInst.setMatrixAt(i, dummy.matrix);

    const v = 0.75 + rand() * 0.45;
    color.setRGB(0.42 * v, 0.46 * v, 0.28 * v);
    scrubInst.setColorAt(i, color);
  }
  scrubInst.instanceMatrix.needsUpdate = true;
  if (scrubInst.instanceColor) scrubInst.instanceColor.needsUpdate = true;
  group.add(scrubInst);

  // Scattered Judean Limestone Outcrops & Boulders along Kidron Valley
  const rockCount = 140;
  const rockGeom = new THREE.DodecahedronGeometry(1, 1);
  const rockInst = new THREE.InstancedMesh(rockGeom, mats.quarryStone, rockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  for (let i = 0; i < rockCount; i++) {
    const x = 190 + rand() * 240;
    const z = -290 + rand() * 620;
    const y = getTerrainY(x, z);
    const sx = 2.2 + rand() * 5.2;
    const sy = 1.0 + rand() * 2.2;
    const sz = 2.2 + rand() * 5.0;
    dummy.position.set(x, y + sy * 0.25, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set((rand() - 0.5) * 0.3, rand() * Math.PI, (rand() - 0.5) * 0.3);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  group.add(rockInst);

  void swX;
  void swZ;
  void TEMPLE_MOUNT;

  return group;
}
