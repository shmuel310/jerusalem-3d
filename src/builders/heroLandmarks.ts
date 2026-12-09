import * as THREE from 'three';
import { HEROD_TOWERS } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

/**
 * GPS-anchored procedural builder for Jerusalem's major 1st-century hero landmarks
 * outside the Temple Mount, all seated directly on real satellite-derived bedrock.
 */
export function buildHeroLandmarksGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroLandmarks';

  // 1. Herod's Royal Palace (Praetorium) & Three Great Towers
  const palaceGroup = new THREE.Group();
  palaceGroup.name = 'HerodsRoyalPalace';
  const [px, pz] = latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]);
  const py = getTerrainY(px, pz);

  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(110, 8, 170), mats.esplanadePaving);
  courtyard.position.set(px, py + 4, pz);
  courtyard.receiveShadow = true;
  palaceGroup.add(courtyard);

  for (const dz of [-55, 55]) {
    const hall = new THREE.Mesh(new THREE.BoxGeometry(88, 18, 34), mats.marbleWhite);
    hall.position.set(px, py + 17, pz + dz);
    hall.castShadow = true;
    hall.receiveShadow = true;
    palaceGroup.add(hall);
  }

  const canal = new THREE.Mesh(new THREE.BoxGeometry(20, 1.0, 52), mats.waterPool);
  canal.position.set(px, py + 8.4, pz);
  palaceGroup.add(canal);

  const towerSpecs: Array<[string, readonly [number, number], number, number]> = [
    ['PhasaelTower', SITE_GPS.phasaelTower, HEROD_TOWERS.phasael.w, HEROD_TOWERS.phasael.h],
    ['HippicusTower', SITE_GPS.hippicusTower, HEROD_TOWERS.hippicus.w, HEROD_TOWERS.hippicus.h],
    ['MariammeTower', SITE_GPS.mariammeTower, HEROD_TOWERS.mariamme.w, HEROD_TOWERS.mariamme.h],
  ];
  for (const [name, gps, tw, th] of towerSpecs) {
    const [tx, tz] = latLonToXZ(gps[0], gps[1]);
    const ty = getTerrainY(tx, tz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), mats.ashlarWall);
    mesh.position.set(tx, ty + th / 2, tz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    palaceGroup.add(mesh);
  }
  group.add(palaceGroup);

  // 2. Hasmonean Palace (Herod Antipas residence during Passover)
  const [hasX, hasZ] = latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]);
  const hasY = getTerrainY(hasX, hasZ);
  const hasmonean = new THREE.Mesh(new THREE.BoxGeometry(60, 17, 50), mats.dressedLimestone);
  hasmonean.position.set(hasX, hasY + 8.5, hasZ);
  hasmonean.castShadow = true;
  hasmonean.receiveShadow = true;
  hasmonean.name = 'HasmoneanPalace';
  group.add(hasmonean);

  // 3. House of Caiaphas (Upper City Priestly Quarter)
  const [caiX, caiZ] = latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]);
  const caiY = getTerrainY(caiX, caiZ);
  const caiaphas = new THREE.Group();
  caiaphas.name = 'HouseOfCaiaphas';
  const wings: Array<[number, number, number, number]> = [
    [44, 14, 0, -15],
    [44, 14, 0, 15],
    [14, 44, -15, 0],
    [14, 44, 15, 0],
  ];
  for (const [w, d, dx, dz] of wings) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 11, d), mats.dressedLimestone);
    m.position.set(caiX + dx, caiY + 5.5, caiZ + dz);
    m.castShadow = true;
    m.receiveShadow = true;
    caiaphas.add(m);
  }
  group.add(caiaphas);

  // 4. Pool of Siloam (2004 excavation, 68.6 m stepped basin at south end of Tyropoeon)
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
  const silY = getTerrainY(silX, silZ);
  const siloamBasin = new THREE.Mesh(new THREE.BoxGeometry(68.6, 3.0, 46), mats.dressedLimestone);
  siloamBasin.position.set(silX, silY + 1.5, silZ);
  siloamBasin.receiveShadow = true;
  const siloamWater = new THREE.Mesh(new THREE.BoxGeometry(58, 1.2, 36), mats.waterPool);
  siloamWater.position.set(silX, silY + 2.8, silZ);
  siloamWater.name = 'PoolOfSiloam';
  group.add(siloamBasin, siloamWater);

  // 5. Pool of Bethesda / Bethzatha (Twin pools with 5 porticoes north of Temple Mount)
  const [betX, betZ] = latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]);
  const betY = getTerrainY(betX, betZ);
  const betGroup = new THREE.Group();
  betGroup.name = 'PoolOfBethesda';
  for (const dz of [-24, 24]) {
    const basin = new THREE.Mesh(new THREE.BoxGeometry(56, 2.2, 36), mats.waterPool);
    basin.position.set(betX, betY + 1.1, betZ + dz);
    betGroup.add(basin);
  }
  for (const dz of [-44, 0, 44]) {
    const stoa = new THREE.Mesh(new THREE.BoxGeometry(66, 7.5, 5.5), mats.dressedLimestone);
    stoa.position.set(betX, betY + 3.75, betZ + dz);
    stoa.castShadow = true;
    betGroup.add(stoa);
  }
  group.add(betGroup);

  // 6. Golgotha Limestone Quarry & Garden (outside the Second Wall)
  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const golY = getTerrainY(golX, golZ);
  const golGroup = new THREE.Group();
  golGroup.name = 'GolgothaQuarry';
  const rockSpur = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 22), mats.quarryStone);
  rockSpur.position.set(golX, golY + 4.75, golZ);
  rockSpur.castShadow = true;
  rockSpur.receiveShadow = true;
  const quarryStep = new THREE.Mesh(new THREE.BoxGeometry(46, 4.2, 38), mats.quarryStone);
  quarryStep.position.set(golX - 10, golY + 2.1, golZ + 6);
  golGroup.add(rockSpur, quarryStep);
  group.add(golGroup);

  return group;
}
