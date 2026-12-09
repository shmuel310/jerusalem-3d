import * as THREE from 'three';
import { HEROD_TOWERS } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

/**
 * GPS-anchored Phase 2 procedural builder for Jerusalem's major 1st-century hero landmarks
 * outside the Temple Mount, including:
 *  - Herod's Royal Palace (Praetorium) + Phasael, Hippicus, Mariamme towers
 *  - Hasmonean Palace & Upper City Xystos / Council Chamber
 *  - House of Caiaphas & Upper Room (Last Supper) in the Upper City
 *  - Pool of Siloam + Tyropoeon Stepped Pilgrim Street ascending to Robinson's Arch
 *  - Pool of Bethesda (5 porticoes)
 *  - Golgotha quarry & garden outside the Second Wall
 *  - Kidron Valley Second Temple funerary monuments (Tomb of Benei Hezir / Zechariah / Absalom)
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

  // 2. Hasmonean Palace & Council Chamber / Xystos
  const [hasX, hasZ] = latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]);
  const hasY = getTerrainY(hasX, hasZ);
  const hasmonean = new THREE.Mesh(new THREE.BoxGeometry(60, 17, 50), mats.dressedLimestone);
  hasmonean.position.set(hasX, hasY + 8.5, hasZ);
  hasmonean.castShadow = true;
  hasmonean.receiveShadow = true;
  hasmonean.name = 'HasmoneanPalace';
  group.add(hasmonean);

  const [conX, conZ] = latLonToXZ(SITE_GPS.councilChamber[0], SITE_GPS.councilChamber[1]);
  const conY = getTerrainY(conX, conZ);
  const council = new THREE.Mesh(new THREE.BoxGeometry(42, 13, 36), mats.marbleWhite);
  council.position.set(conX, conY + 6.5, conZ);
  council.castShadow = true;
  council.name = 'CouncilChamberXystos';
  group.add(council);

  // 3. House of Caiaphas & Upper Room (Last Supper) in Upper City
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

  // Upper Room / Last Supper House (Upper City inside First Wall, Notley pp. 46-54)
  const [supX, supZ] = latLonToXZ(31.7736, 35.2299);
  const supY = getTerrainY(supX, supZ);
  const upperRoom = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 24), mats.dressedLimestone);
  upperRoom.position.set(supX, supY + 6, supZ);
  upperRoom.castShadow = true;
  upperRoom.name = 'LastSupperUpperRoom';
  group.add(upperRoom);

  // 4. Pool of Siloam + Tyropoeon Stepped Pilgrim Street ascending to Robinson's Arch
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
  const silY = getTerrainY(silX, silZ);
  const siloamBasin = new THREE.Mesh(new THREE.BoxGeometry(68.6, 3.0, 46), mats.dressedLimestone);
  siloamBasin.position.set(silX, silY + 1.5, silZ);
  siloamBasin.receiveShadow = true;
  const siloamWater = new THREE.Mesh(new THREE.BoxGeometry(58, 1.2, 36), mats.waterPool);
  siloamWater.position.set(silX, silY + 2.8, silZ);
  siloamWater.name = 'PoolOfSiloam';
  group.add(siloamBasin, siloamWater);

  // Stepped Tyropoeon Pilgrim Street (connects Pool of Siloam -> Robinson's Arch)
  const [robX, robZ] = latLonToXZ(SITE_GPS.robinsonsArch[0], SITE_GPS.robinsonsArch[1]);
  const streetPts: Array<[number, number]> = [
    [silX, silZ - 24],
    [-80, 620],
    [-98, 430],
    [robX - 8, robZ + 12],
  ];
  const pilgrimStreet = new THREE.Group();
  pilgrimStreet.name = 'TyropoeonPilgrimStreet';
  for (let i = 0; i < streetPts.length - 1; i++) {
    const [x0, z0] = streetPts[i];
    const [x1, z1] = streetPts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const steps = Math.max(4, Math.ceil(len / 22));
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sx = x0 + dx * t;
      const sz = z0 + dz * t;
      const sy = getTerrainY(sx, sz);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(10, 2.5, len / steps + 1.5), mats.esplanadePaving);
      slab.position.set(sx, sy + 1.2, sz);
      slab.rotation.y = angle;
      slab.receiveShadow = true;
      pilgrimStreet.add(slab);
    }
  }
  group.add(pilgrimStreet);

  // 5. Pool of Bethesda / Bethzatha (Twin pools with 5 porticoes)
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

  // 7. Kidron Valley Second Temple Funerary Monuments (Absalom's Pillar, Benei Hezir, Zechariah)
  const kidronTombs: Array<[number, number, number]> = [
    [31.77715, 35.23895, 16], // Monumental conical-roofed tomb
    [31.77645, 35.23885, 12],
    [31.77625, 35.23880, 14],
  ];
  kidronTombs.forEach(([la, lo, h], idx) => {
    const [kx, kz] = latLonToXZ(la, lo);
    const ky = getTerrainY(kx, kz);
    const tomb = new THREE.Mesh(new THREE.BoxGeometry(8, h, 8), mats.dressedLimestone);
    tomb.position.set(kx, ky + h / 2, kz);
    tomb.castShadow = true;
    tomb.name = `KidronTomb_${idx + 1}`;
    group.add(tomb);
  });

  return group;
}
