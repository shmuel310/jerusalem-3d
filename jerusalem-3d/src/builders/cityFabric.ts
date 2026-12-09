import * as THREE from 'three';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * InstancedMesh city fabric for Upper City priestly mansions, Lower City terraced houses,
 * and olive/cypress groves on the Mount of Olives (Gethsemane) and Golgotha garden.
 * Keeps total draw calls low (< 60) for smooth 60fps exploration.
 */
export function buildCityFabricGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CityFabricAndGroves';
  const rand = seededRandom(3033);
  const dummy = new THREE.Object3D();

  // 1. Collect valid residential footprints inside First & Second Walls
  const houses: Array<{ x: number; z: number; w: number; h: number; d: number; rot: number }> = [];

  // Upper City (wealthier courtyard houses, Western Hill)
  for (let i = 0; i < 165; i++) {
    const x = -520 + rand() * 340;
    const z = 70 + rand() * 480;
    // Avoid Herod's Palace (-555..-430, 50..255), Hasmonean Palace, Caiaphas
    if (x < -420 && z < 260) continue;
    if (Math.hypot(x - -280, z - 95) < 55) continue;
    if (Math.hypot(x - -355, z - 335) < 42) continue;
    houses.push({
      x,
      z,
      w: 14 + rand() * 14,
      h: 7.5 + rand() * 5.5,
      d: 14 + rand() * 14,
      rot: (rand() - 0.5) * 0.25,
    });
  }

  // Lower City (denser terraced houses along Tyropoeon & City of David)
  for (let i = 0; i < 210; i++) {
    const x = -180 + rand() * 270;
    const z = 265 + rand() * 395;
    if (Math.hypot(x - -78, z - 650) < 55) continue; // Keep Siloam Pool clear
    houses.push({
      x,
      z,
      w: 8 + rand() * 9,
      h: 5.5 + rand() * 4.5,
      d: 8 + rand() * 9,
      rot: (rand() - 0.5) * 0.35,
    });
  }

  // Northern Market Quarter (inside Second Wall, between First Wall & Antonia)
  for (let i = 0; i < 85; i++) {
    const x = -345 + rand() * 175;
    const z = -195 + rand() * 210;
    if (z < -0.95 * x - 390) continue; // Stay inside Second Wall line
    houses.push({
      x,
      z,
      w: 9 + rand() * 9,
      h: 6 + rand() * 4,
      d: 9 + rand() * 9,
      rot: (rand() - 0.5) * 0.2,
    });
  }

  const houseGeom = new THREE.BoxGeometry(1, 1, 1);
  const houseInst = new THREE.InstancedMesh(houseGeom, mats.plasterHouse, houses.length);
  houseInst.castShadow = true;
  houseInst.receiveShadow = true;
  houseInst.name = 'InstancedJerusalemHouses';

  const color = new THREE.Color();
  houses.forEach((b, i) => {
    const y = getTerrainY(b.x, b.z);
    dummy.position.set(b.x, y + b.h / 2 - 1.2, b.z);
    dummy.scale.set(b.w, b.h + 2.4, b.d);
    dummy.rotation.set(0, b.rot, 0);
    dummy.updateMatrix();
    houseInst.setMatrixAt(i, dummy.matrix);

    const shade = 0.92 + rand() * 0.14;
    color.setRGB(0.89 * shade, 0.84 * shade, 0.74 * shade);
    houseInst.setColorAt(i, color);
  });
  houseInst.instanceMatrix.needsUpdate = true;
  if (houseInst.instanceColor) houseInst.instanceColor.needsUpdate = true;
  group.add(houseInst);

  // 2. Olive Groves on Mount of Olives / Gethsemane & Golgotha Garden
  const trees: Array<[number, number, number]> = [];
  // Gethsemane & western slope of Mount of Olives
  for (let i = 0; i < 160; i++) {
    const x = 355 + rand() * 420;
    const z = -420 + rand() * 820;
    trees.push([x, z, 4.0 + rand() * 3.5]);
  }
  // Small olive garden beside Golgotha quarry (John 19:41)
  for (let i = 0; i < 24; i++) {
    const x = -450 + rand() * 90;
    const z = -220 + rand() * 95;
    if (Math.hypot(x - -395, z - -165) < 22) continue;
    trees.push([x, z, 3.2 + rand() * 2.5]);
  }

  const crownGeom = new THREE.DodecahedronGeometry(1, 1);
  const treeInst = new THREE.InstancedMesh(crownGeom, mats.foliageOlive, trees.length);
  treeInst.castShadow = true;
  trees.forEach(([x, z, r], i) => {
    const y = getTerrainY(x, z);
    dummy.position.set(x, y + r * 0.9, z);
    dummy.scale.set(r * 1.15, r * 0.85, r * 1.15);
    dummy.rotation.set(0, rand() * Math.PI, 0);
    dummy.updateMatrix();
    treeInst.setMatrixAt(i, dummy.matrix);
  });
  treeInst.instanceMatrix.needsUpdate = true;
  treeInst.name = 'OliveGroves';
  group.add(treeInst);

  return group;
}
