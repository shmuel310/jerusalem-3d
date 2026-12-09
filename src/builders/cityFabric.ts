import * as THREE from 'three';
import { latLonToXZ, SITE_GPS } from '../core/geo';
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
 * GPS-aligned InstancedMesh city fabric for Upper City courtyard mansions,
 * Lower City terraced houses, and olive/cypress groves on the Mount of Olives & Golgotha garden.
 */
export function buildCityFabricGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CityFabricAndGroves';
  const rand = seededRandom(3033);
  const dummy = new THREE.Object3D();

  const [herodX, herodZ] = latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]);
  const [hasX, hasZ] = latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]);
  const [caiX, caiZ] = latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]);
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const [gethX, gethZ] = latLonToXZ(SITE_GPS.gethsemane[0], SITE_GPS.gethsemane[1]);

  const houses: Array<{ x: number; z: number; w: number; h: number; d: number; rot: number }> = [];

  // Upper City (wealthier courtyard houses, Western Hill inside First Wall)
  for (let i = 0; i < 185; i++) {
    const x = -640 + rand() * 440;
    const z = 120 + rand() * 540;
    if (Math.hypot(x - herodX, z - herodZ) < 120) continue;
    if (Math.hypot(x - hasX, z - hasZ) < 55) continue;
    if (Math.hypot(x - caiX, z - caiZ) < 48) continue;
    houses.push({
      x,
      z,
      w: 15 + rand() * 15,
      h: 7.5 + rand() * 5.5,
      d: 15 + rand() * 15,
      rot: (rand() - 0.5) * 0.22,
    });
  }

  // Lower City (denser terraced houses along Tyropoeon & City of David)
  for (let i = 0; i < 230; i++) {
    const x = -210 + rand() * 290;
    const z = 275 + rand() * 495;
    if (Math.hypot(x - silX, z - silZ) < 60) continue;
    houses.push({
      x,
      z,
      w: 8.5 + rand() * 9.5,
      h: 5.5 + rand() * 4.5,
      d: 8.5 + rand() * 9.5,
      rot: (rand() - 0.5) * 0.35,
    });
  }

  // Northern Market Quarter (strictly inside Second Wall, east of Golgotha)
  for (let i = 0; i < 95; i++) {
    const x = -405 + rand() * 225;
    const z = -195 + rand() * 255;
    if (Math.hypot(x - golX, z - golZ) < 110) continue;
    if (z < -0.95 * x - 410) continue;
    houses.push({
      x,
      z,
      w: 9.5 + rand() * 9,
      h: 6 + rand() * 4,
      d: 9.5 + rand() * 9,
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

  // Olive Groves on Mount of Olives / Gethsemane & Golgotha Garden
  const trees: Array<[number, number, number]> = [];
  for (let i = 0; i < 180; i++) {
    const x = gethX - 40 + rand() * 460;
    const z = gethZ - 360 + rand() * 820;
    trees.push([x, z, 4.0 + rand() * 3.5]);
  }
  for (let i = 0; i < 28; i++) {
    const x = golX - 55 + rand() * 90;
    const z = golZ - 55 + rand() * 95;
    if (Math.hypot(x - golX, z - golZ) < 24) continue;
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
