import * as THREE from 'three';
import { PLAT_LOCAL, PLAT_ORIGIN_OFFSET_X, PLAT_ORIGIN_OFFSET_Z, TEMPLE_MOUNT } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY, sampleFootprintStats } from '../core/terrain';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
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
 * Open-world AAA InstancedMesh city fabric with ZERO-SINKING terrain grounding,
 * organic 4-lobe Mediterranean Olive trees, Cypress spires, 1,100 hillside scrub tufts,
 * Kidron limestone boulders, linen market awnings, and 360 human-scale (1.75 m) pilgrims
 * bringing First-Century Jerusalem to living scale.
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
  const plinthInst = new THREE.InstancedMesh(unitBox, mats.terraceStone, n);
  const bodyInst = new THREE.InstancedMesh(unitBox, mats.plasterHouse, n);
  const parapetInst = new THREE.InstancedMesh(unitBox, mats.dressedLimestone, n);
  const windowBandInst = new THREE.InstancedMesh(unitBox, mats.darkRecess, n);

  const pergolaHouses = houses.filter((h) => h.hasPergola);
  const pergolaInst = new THREE.InstancedMesh(unitBox, mats.cedarWood, pergolaHouses.length);

  plinthInst.castShadow = true;
  plinthInst.receiveShadow = true;
  bodyInst.castShadow = true;
  bodyInst.receiveShadow = true;
  bodyInst.name = 'InstancedJerusalemHouses';
  parapetInst.castShadow = true;
  parapetInst.receiveShadow = true;
  pergolaInst.castShadow = true;

  const color = new THREE.Color();
  let pIdx = 0;

  houses.forEach((b, i) => {
    const stats = sampleFootprintStats(b.x, b.z, b.w, b.d, b.rot, 3);
    const floorY = stats.maxY + 0.35;
    const baseY = stats.minY - 2.6;
    const plinthH = Math.max(1.4, floorY - baseY);

    dummy.position.set(b.x, baseY + plinthH / 2, b.z);
    dummy.scale.set(b.w + 0.7, plinthH, b.d + 0.7);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(b.x, floorY + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(i, dummy.matrix);

    const shade = 0.9 + rand() * 0.16;
    if (b.district === 'upper') {
      color.setRGB(0.95 * shade, 0.91 * shade, 0.82 * shade);
    } else if (b.district === 'lower') {
      color.setRGB(0.88 * shade, 0.81 * shade, 0.7 * shade);
    } else {
      color.setRGB(0.91 * shade, 0.85 * shade, 0.75 * shade);
    }
    bodyInst.setColorAt(i, color);

    dummy.position.set(b.x, floorY + b.h + 0.42, b.z);
    dummy.scale.set(b.w + 0.45, 0.85, b.d + 0.45);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    parapetInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(b.x, floorY + b.h * 0.66, b.z);
    dummy.scale.set(b.w + 0.18, Math.min(1.3, b.h * 0.2), b.d * 0.36);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    windowBandInst.setMatrixAt(i, dummy.matrix);

    if (b.hasPergola) {
      dummy.position.set(b.x, floorY + b.h + 1.55, b.z);
      dummy.scale.set(b.w * 0.36, 1.8, b.d * 0.36);
      dummy.rotation.set(0, b.rot, 0);
      dummy.updateMatrix();
      pergolaInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  });

  plinthInst.instanceMatrix.needsUpdate = true;
  bodyInst.instanceMatrix.needsUpdate = true;
  if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
  parapetInst.instanceMatrix.needsUpdate = true;
  windowBandInst.instanceMatrix.needsUpdate = true;
  pergolaInst.instanceMatrix.needsUpdate = true;
  group.add(plinthInst, bodyInst, parapetInst, windowBandInst, pergolaInst);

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

      const gVar = 0.82 + rand() * 0.32;
      color.setRGB(0.36 * gVar, 0.44 * gVar, 0.27 * gVar);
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
  const cypressGeom = new THREE.ConeGeometry(1.0, 1.0, 8);
  const cypressInst = new THREE.InstancedMesh(cypressGeom, mats.foliageCypress, cypressCount);
  cypressInst.castShadow = true;
  for (let i = 0; i < cypressCount; i++) {
    const x = gethX - 30 + rand() * 440;
    const z = gethZ - 340 + rand() * 740;
    const y = getTerrainY(x, z);
    const h = 8.5 + rand() * 5.5;
    const rad = 1.3 + rand() * 0.7;
    dummy.position.set(x, y + h / 2 - 0.5, z);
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

  // Woven Linen Market Stall Awnings along Herodian Western Wall Street
  const stallCount = 14;
  const awningGeom = new THREE.BoxGeometry(4.8, 0.18, 6.2);
  const awningInst = new THREE.InstancedMesh(awningGeom, mats.linenAwning, stallCount);
  awningInst.castShadow = true;
  for (let i = 0; i < stallCount; i++) {
    const sz = -65 + i * 17;
    const sx = swX - 8.5;
    const sy = getTerrainY(sx, sz) + 4.4;
    dummy.position.set(sx, sy, sz);
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, 0, -0.18);
    dummy.updateMatrix();
    awningInst.setMatrixAt(i, dummy.matrix);

    const warm = i % 3 === 0 ? [0.85, 0.72, 0.54] : i % 3 === 1 ? [0.76, 0.48, 0.34] : [0.88, 0.83, 0.72];
    color.setRGB(warm[0], warm[1], warm[2]);
    awningInst.setColorAt(i, color);
  }
  awningInst.instanceMatrix.needsUpdate = true;
  if (awningInst.instanceColor) awningInst.instanceColor.needsUpdate = true;
  group.add(awningInst);

  // 360 Human-Scale (1.75 m) Instanced Pilgrims on Temple Esplanade, Southern Steps & Pilgrim Street
  const pilgrimCount = 360;
  const pilgrimGeom = new THREE.CylinderGeometry(0.28, 0.42, 1.75, 6);
  const pilgrimInst = new THREE.InstancedMesh(pilgrimGeom, mats.pilgrimRobe, pilgrimCount);
  pilgrimInst.castShadow = true;
  const robePalette: Array<[number, number, number]> = [
    [0.92, 0.88, 0.78],
    [0.82, 0.68, 0.48],
    [0.58, 0.34, 0.26],
    [0.32, 0.42, 0.54],
    [0.74, 0.66, 0.54],
  ];

  for (let i = 0; i < pilgrimCount; i++) {
    let px = 0;
    let pz = 0;
    let py = TEMPLE_MOUNT.esplanadeY + 0.95;

    if (i < 240) {
      px = -75 + rand() * 235;
      pz = -180 + rand() * 380;
      if (px > -50 && px < 140 && pz > -65 && pz < 65) {
        pz = pz < 0 ? -95 - rand() * 75 : 95 + rand() * 95;
      }
      py = TEMPLE_MOUNT.esplanadeY + 0.95;
    } else if (i < 310) {
      px = -35 + rand() * 140;
      pz = swZ + 22 + rand() * 42;
      py = getTerrainY(px, pz) + 1.25;
    } else {
      px = swX - 15 + rand() * 10;
      pz = -60 + rand() * 210;
      py = getTerrainY(px, pz) + 1.35;
    }

    dummy.position.set(px, py, pz);
    dummy.scale.set(1, 0.92 + rand() * 0.16, 1);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.updateMatrix();
    pilgrimInst.setMatrixAt(i, dummy.matrix);

    const rgb = robePalette[i % robePalette.length];
    color.setRGB(rgb[0], rgb[1], rgb[2]);
    pilgrimInst.setColorAt(i, color);
  }
  pilgrimInst.instanceMatrix.needsUpdate = true;
  if (pilgrimInst.instanceColor) pilgrimInst.instanceColor.needsUpdate = true;
  group.add(pilgrimInst);

  return group;
}
