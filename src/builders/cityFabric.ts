import * as THREE from 'three';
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

  const houses: CityHouseSpec[] = [];

  // 1. Upper City (wealthier courtyard mansions, Western Hill inside First Wall)
  for (let i = 0; i < 250; i++) {
    const x = -645 + rand() * 440;
    const z = 115 + rand() * 545;
    if (Math.hypot(x - herodX, z - herodZ) < 130) continue;
    if (Math.hypot(x - hasX, z - hasZ) < 62) continue;
    if (Math.hypot(x - caiX, z - caiZ) < 52) continue;
    if (Math.hypot(x - conX, z - conZ) < 46) continue;
    if (Math.hypot(x - supX, z - supZ) < 36) continue;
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

  // 2. Lower City (dense terraced houses along Tyropoeon & City of David)
  for (let i = 0; i < 340; i++) {
    const x = -210 + rand() * 290;
    const z = 278 + rand() * 490;
    if (Math.hypot(x - silX, z - silZ) < 68) continue;
    // Leave clear corridor for Tyropoeon Pilgrim Street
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

  // 3. Northern Market Quarter (strictly inside Second Wall, east of Golgotha)
  for (let i = 0; i < 145; i++) {
    const x = -405 + rand() * 225;
    const z = -195 + rand() * 255;
    if (Math.hypot(x - golX, z - golZ) < 118) continue;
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
 * High-detail multi-component InstancedMesh city fabric with ZERO-SINKING terrain grounding:
 * Each house samples its 4 footprint corners (`sampleFootprintStats`), places a stone
 * retaining plinth from `minY - 2.5` up to `floorY = maxY + 0.35`, and builds the plastered
 * superstructure, rooftop parapet rim, rooftop stairwell/pergola, and recessed window band
 * strictly above `floorY`.
 * Also builds two-part Olive trees (trunks + foliage crowns) and Mediterranean Cypress spires.
 */
export function buildCityFabricGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CityFabricAndGroves';
  const rand = seededRandom(7733);
  const dummy = new THREE.Object3D();

  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const [gethX, gethZ] = latLonToXZ(SITE_GPS.gethsemane[0], SITE_GPS.gethsemane[1]);

  const houses = generateCityHouseSpecs();
  const n = houses.length;

  // 5 coordinated instanced layers per house (zero extra draw calls beyond 5!)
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

    // 1. Grounded stone retaining foundation plinth (zero sinking, zero floating)
    dummy.position.set(b.x, baseY + plinthH / 2, b.z);
    dummy.scale.set(b.w + 0.7, plinthH, b.d + 0.7);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(i, dummy.matrix);

    // 2. Plastered house superstructure strictly above floorY
    dummy.position.set(b.x, floorY + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(i, dummy.matrix);

    // Subtle warm Jerusalem limestone / ochre plaster variation by district
    const shade = 0.9 + rand() * 0.16;
    if (b.district === 'upper') {
      color.setRGB(0.95 * shade, 0.91 * shade, 0.82 * shade);
    } else if (b.district === 'lower') {
      color.setRGB(0.88 * shade, 0.81 * shade, 0.7 * shade);
    } else {
      color.setRGB(0.91 * shade, 0.85 * shade, 0.75 * shade);
    }
    bodyInst.setColorAt(i, color);

    // 3. Rooftop parapet cornice rim
    dummy.position.set(b.x, floorY + b.h + 0.42, b.z);
    dummy.scale.set(b.w + 0.45, 0.85, b.d + 0.45);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    parapetInst.setMatrixAt(i, dummy.matrix);

    // 4. Recessed dark upper window/loggia slit accent
    dummy.position.set(b.x, floorY + b.h * 0.66, b.z);
    dummy.scale.set(b.w + 0.18, Math.min(1.3, b.h * 0.2), b.d * 0.36);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    windowBandInst.setMatrixAt(i, dummy.matrix);

    // 5. Optional rooftop cedar pergola / stairwell pavilion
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

  // Two-Part Olive Groves (Gnarled Trunks + Multi-Lobe Foliage Crowns) on Mount of Olives & Golgotha
  const olives: Array<[number, number, number]> = [];
  for (let i = 0; i < 240; i++) {
    const x = gethX - 45 + rand() * 490;
    const z = gethZ - 390 + rand() * 880;
    olives.push([x, z, 3.6 + rand() * 3.2]);
  }
  for (let i = 0; i < 36; i++) {
    const x = golX - 65 + rand() * 110;
    const z = golZ - 65 + rand() * 110;
    if (Math.hypot(x - golX, z - golZ) < 30) continue;
    olives.push([x, z, 3.0 + rand() * 2.4]);
  }

  const trunkGeom = new THREE.CylinderGeometry(0.32, 0.52, 1, 7);
  const crownGeom = new THREE.DodecahedronGeometry(1, 1);
  const trunkInst = new THREE.InstancedMesh(trunkGeom, mats.cedarWood, olives.length);
  const crownInst = new THREE.InstancedMesh(crownGeom, mats.foliageOlive, olives.length);
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  crownInst.name = 'OliveGroves';

  olives.forEach(([x, z, r], i) => {
    const y = getTerrainY(x, z);
    const trunkH = r * 0.95;

    dummy.position.set(x, y + trunkH * 0.45 - 0.3, z);
    dummy.scale.set(r * 0.35, trunkH, r * 0.35);
    dummy.rotation.set((rand() - 0.5) * 0.14, rand() * Math.PI, (rand() - 0.5) * 0.14);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + trunkH + r * 0.35, z);
    dummy.scale.set(r * 1.2, r * 0.78, r * 1.15);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  group.add(trunkInst, crownInst);

  // Mediterranean Cypress Spires accenting Gethsemane & Mount of Olives ridges
  const cypressCount = 65;
  const cypressGeom = new THREE.ConeGeometry(1.0, 1.0, 8);
  const cypressInst = new THREE.InstancedMesh(cypressGeom, mats.foliageCypress, cypressCount);
  cypressInst.castShadow = true;
  for (let i = 0; i < cypressCount; i++) {
    const x = gethX - 20 + rand() * 420;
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

  return group;
}
