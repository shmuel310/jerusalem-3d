import * as THREE from 'three';
import { HEROD_TOWERS } from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { sampleFootprintStats } from '../core/terrain';
import {
  addMerlonRowX,
  addMerlonRowZ,
  addWindowRowX,
  addWindowRowZ,
  createCorinthianColumnGeometry,
  createMonumentalPortal,
  createRetainingPodium,
  createSteppedStaircase,
} from './architecturalKit';

/**
 * GPS-anchored museum-grade procedural builder for Jerusalem's major 1st-century hero landmarks
 * outside the Temple Mount. Every structure rests on a terrain-sampled ashlar retaining podium
 * so zero buildings sink into hillsides or float on slopes.
 */
export function buildHeroLandmarksGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HeroLandmarks';

  const palaceColGeom = createCorinthianColumnGeometry(0.58, 0.5, 11.5, 12);
  const civicColGeom = createCorinthianColumnGeometry(0.5, 0.44, 8.2, 12);
  const dummy = new THREE.Object3D();

  // 1. Herod's Royal Palace (Praetorium) & Three Great Towers (Phasael, Hippicus, Mariamme)
  const palaceGroup = new THREE.Group();
  palaceGroup.name = 'HerodsRoyalPalace';
  const [px, pz] = latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]);
  const palacePod = createRetainingPodium(px, pz, 116, 176, mats, {
    padClearance: 1.4,
    skirtDepth: 5.5,
    name: 'HerodsPalacePodium',
  });
  const pY = palacePod.floorY;
  palaceGroup.add(palacePod.podiumGroup);

  const palaceLocal = new THREE.Group();
  palaceLocal.position.set(px, pY, pz);

  // Fortified perimeter enclosure wall (30 cubits high per Josephus War 5.177) with merlons & corner turrets
  const encH = 11.5;
  const encW = 114;
  const encD = 174;
  const buildEncWall = (w: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, encH, d), mats.ashlarWall);
    m.position.set(x, encH / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    palaceLocal.add(m);
  };
  buildEncWall(encW, 2.8, 0, -encD / 2 + 1.4);
  buildEncWall(encW, 2.8, 0, encD / 2 - 1.4);
  buildEncWall(2.8, encD, -encW / 2 + 1.4, 0);
  buildEncWall(2.8, encD, encW / 2 - 1.4, 0);
  addMerlonRowX(palaceLocal, encW - 4, 1.4, encH, -encD / 2 + 1.4, mats, 4.0, 1.4);
  addMerlonRowX(palaceLocal, encW - 4, 1.4, encH, encD / 2 - 1.4, mats, 4.0, 1.4);
  addMerlonRowZ(palaceLocal, encD - 4, 1.4, -encW / 2 + 1.4, encH, mats, 4.0, 1.4);
  addMerlonRowZ(palaceLocal, encD - 4, 1.4, encW / 2 - 1.4, encH, mats, 4.0, 1.4);

  // Twin Marble Banquet Halls: Caesareum (North) & Agrippium (South) with Peristyle Colonnades
  for (const dz of [-54, 54]) {
    const hallGroup = new THREE.Group();
    hallGroup.position.set(0, 0, dz);

    const hallBody = new THREE.Mesh(new THREE.BoxGeometry(88, 17.5, 34), mats.marbleWhite);
    hallBody.position.y = 8.75;
    hallBody.castShadow = true;
    hallBody.receiveShadow = true;
    hallGroup.add(hallBody);

    // Classical cornice & standing-seam metal roof
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(90.5, 1.4, 36.5), mats.marbleWhite);
    cornice.position.y = 17.8;
    cornice.castShadow = true;
    hallGroup.add(cornice);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(86, 1.0, 32), mats.metalRoof);
    roof.position.y = 19.0;
    hallGroup.add(roof);

    // Recessed clerestory windows on both flanks
    addWindowRowX(hallGroup, 74, 11, 1.8, 3.4, 12.5, 17.2, mats);
    addWindowRowX(hallGroup, 74, 11, 1.8, 3.4, 12.5, -17.2, mats);

    // Front peristyle Corinthian colonnade facing central garden
    const faceZ = dz < 0 ? 20.5 : -20.5;
    const colInst = new THREE.InstancedMesh(palaceColGeom, mats.marbleWhite, 12);
    colInst.castShadow = true;
    for (let c = 0; c < 12; c++) {
      const cx = -38 + (c / 11) * 76;
      dummy.position.set(cx, 5.75, faceZ);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      colInst.setMatrixAt(c, dummy.matrix);
    }
    colInst.instanceMatrix.needsUpdate = true;
    hallGroup.add(colInst);

    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(82, 1.1, 7.5), mats.marbleWhite);
    porticoRoof.position.set(0, 12.0, dz < 0 ? 18.8 : -18.8);
    porticoRoof.castShadow = true;
    hallGroup.add(porticoRoof);

    // Monumental portal facing garden
    const portal = createMonumentalPortal(10, 11, 3.5, mats, {
      withBronzeDoors: true,
      withPediment: true,
    });
    portal.position.set(0, 0, dz < 0 ? 17.2 : -17.2);
    hallGroup.add(portal);

    palaceLocal.add(hallGroup);
  }

  // Lush Sunken Courtyard Garden: Reflecting Canals, Stone Bridges, Perimeter Groves & Cypresses
  const gardenBed = new THREE.Mesh(new THREE.BoxGeometry(82, 0.4, 58), mats.foliageOlive);
  gardenBed.position.set(0, 0.2, 0);
  gardenBed.receiveShadow = true;
  palaceLocal.add(gardenBed);

  const canalRim = new THREE.Mesh(new THREE.BoxGeometry(24, 0.9, 54), mats.marbleWhite);
  canalRim.position.set(0, 0.45, 0);
  const canalWater = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 50), mats.waterPool);
  canalWater.position.set(0, 0.72, 0);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(25, 0.7, 5.5), mats.marbleWhite);
  bridge.position.set(0, 1.1, 0);
  palaceLocal.add(canalRim, canalWater, bridge);

  // Ornamental cypress spires flanking the royal canal
  for (const cx of [-18, 18]) {
    for (const cz of [-20, -10, 10, 20]) {
      const cypress = new THREE.Mesh(new THREE.ConeGeometry(1.6, 8.5, 8), mats.foliageCypress);
      cypress.position.set(cx, 4.6, cz);
      cypress.castShadow = true;
      palaceLocal.add(cypress);
    }
  }
  palaceGroup.add(palaceLocal);

  // Three Great Towers of Herod (Josephus War 5.161-175): Battered solid base + peristyle upper story + merlons
  const towerSpecs: Array<[string, readonly [number, number], number, number]> = [
    ['PhasaelTower', SITE_GPS.phasaelTower, HEROD_TOWERS.phasael.w, HEROD_TOWERS.phasael.h],
    ['HippicusTower', SITE_GPS.hippicusTower, HEROD_TOWERS.hippicus.w, HEROD_TOWERS.hippicus.h],
    ['MariammeTower', SITE_GPS.mariammeTower, HEROD_TOWERS.mariamme.w, HEROD_TOWERS.mariamme.h],
  ];
  for (const [name, gps, tw, th] of towerSpecs) {
    const [tx, tz] = latLonToXZ(gps[0], gps[1]);
    const tPod = createRetainingPodium(tx, tz, tw + 2, tw + 2, mats, {
      padClearance: 0.6,
      skirtDepth: 5.0,
      withParapetCoping: false,
      name: `${name}Base`,
    });
    palaceGroup.add(tPod.podiumGroup);

    const tGroup = new THREE.Group();
    tGroup.name = name;
    tGroup.position.set(tx, tPod.floorY, tz);

    // Lower solid Herodian rusticated ashlar shaft (55% of height)
    const lowerH = th * 0.55;
    const lower = new THREE.Mesh(new THREE.BoxGeometry(tw, lowerH, tw), mats.ashlarWall);
    lower.position.y = lowerH / 2;
    lower.castShadow = true;
    lower.receiveShadow = true;
    tGroup.add(lower);

    // Projecting mid-tower stone cornice belt
    const midBelt = new THREE.Mesh(new THREE.BoxGeometry(tw + 1.8, 1.3, tw + 1.8), mats.dressedLimestone);
    midBelt.position.y = lowerH;
    midBelt.castShadow = true;
    tGroup.add(midBelt);

    // Upper royal apartment pavilion (slightly inset, marble/dressed limestone with windows)
    const upperH = th - lowerH;
    const upperW = tw * 0.86;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(upperW, upperH, upperW), mats.marbleWhite);
    upper.position.y = lowerH + upperH / 2;
    upper.castShadow = true;
    upper.receiveShadow = true;
    tGroup.add(upper);

    addWindowRowX(tGroup, upperW * 0.65, 3, 1.2, 3.2, lowerH + upperH * 0.52, upperW / 2 + 0.3, mats);
    addWindowRowX(tGroup, upperW * 0.65, 3, 1.2, 3.2, lowerH + upperH * 0.52, -upperW / 2 - 0.3, mats);
    addWindowRowZ(tGroup, upperW * 0.65, 3, 1.2, 3.2, upperW / 2 + 0.3, lowerH + upperH * 0.52, mats);
    addWindowRowZ(tGroup, upperW * 0.65, 3, 1.2, 3.2, -upperW / 2 - 0.3, lowerH + upperH * 0.52, mats);

    // Crown cornice + battlement merlons
    const crown = new THREE.Mesh(new THREE.BoxGeometry(upperW + 1.6, 1.1, upperW + 1.6), mats.marbleWhite);
    crown.position.y = th + 0.55;
    tGroup.add(crown);
    addMerlonRowX(tGroup, upperW, 1.2, th + 1.1, upperW / 2 - 0.6, mats, 3.0, 1.5);
    addMerlonRowX(tGroup, upperW, 1.2, th + 1.1, -upperW / 2 + 0.6, mats, 3.0, 1.5);
    addMerlonRowZ(tGroup, upperW, 1.2, upperW / 2 - 0.6, th + 1.1, mats, 3.0, 1.5);
    addMerlonRowZ(tGroup, upperW, 1.2, -upperW / 2 + 0.6, th + 1.1, mats, 3.0, 1.5);

    palaceGroup.add(tGroup);
  }
  group.add(palaceGroup);

  // 2. Hasmonean Palace (Peristyle courtyard palace overlooking Temple Mount)
  const [hasX, hasZ] = latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]);
  const hasPod = createRetainingPodium(hasX, hasZ, 64, 54, mats, {
    padClearance: 1.0,
    skirtDepth: 5.0,
    name: 'HasmoneanPalacePodium',
  });
  group.add(hasPod.podiumGroup);
  const hasGroup = new THREE.Group();
  hasGroup.name = 'HasmoneanPalace';
  hasGroup.position.set(hasX, hasPod.floorY, hasZ);

  // 3-wing U-shaped palace opening east toward Temple Mount with colonnaded loggia
  const hasWings: Array<[number, number, number, number, number]> = [
    [60, 16, 14, 0, -18], // North wing
    [60, 16, 14, 0, 18], // South wing
    [18, 17, 50, -21, 0], // West main throne block
  ];
  for (const [w, h, d, dx, dz] of hasWings) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.dressedLimestone);
    m.position.set(dx, h / 2, dz);
    m.castShadow = true;
    m.receiveShadow = true;
    hasGroup.add(m);
  }
  // Eastern colonnade viewing gallery overlooking the Temple Mount
  for (let i = 0; i < 6; i++) {
    const col = new THREE.Mesh(civicColGeom, mats.marbleWhite);
    col.position.set(27, 4.1, -18 + (i / 5) * 36);
    col.castShadow = true;
    hasGroup.add(col);
  }
  const hasLoggiaRoof = new THREE.Mesh(new THREE.BoxGeometry(7, 1.1, 40), mats.dressedLimestone);
  hasLoggiaRoof.position.set(27, 8.6, 0);
  hasGroup.add(hasLoggiaRoof);
  addWindowRowZ(hasGroup, 36, 6, 1.5, 2.8, -30.2, 11.5, mats);
  group.add(hasGroup);

  // 3. Council Chamber (Bouleuterion) & Xystos Civic Hall
  const [conX, conZ] = latLonToXZ(SITE_GPS.councilChamber[0], SITE_GPS.councilChamber[1]);
  const conPod = createRetainingPodium(conX, conZ, 46, 40, mats, {
    padClearance: 1.0,
    skirtDepth: 5.0,
    name: 'CouncilChamberPodium',
  });
  group.add(conPod.podiumGroup);
  const conGroup = new THREE.Group();
  conGroup.name = 'CouncilChamberXystos';
  conGroup.position.set(conX, conPod.floorY, conZ);

  const conHall = new THREE.Mesh(new THREE.BoxGeometry(38, 13.5, 32), mats.marbleWhite);
  conHall.position.y = 6.75;
  conHall.castShadow = true;
  conHall.receiveShadow = true;
  conGroup.add(conHall);

  const conRoof = new THREE.Mesh(new THREE.BoxGeometry(39.5, 1.2, 33.5), mats.metalRoof);
  conRoof.position.y = 14.1;
  conGroup.add(conRoof);

  // Portico colonnade on east facade
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(civicColGeom, mats.marbleWhite);
    c.position.set(21, 4.1, -12 + (i / 5) * 24);
    c.castShadow = true;
    conGroup.add(c);
  }
  const conPortico = createMonumentalPortal(11, 10, 4, mats, { withPediment: true });
  conPortico.position.set(19.2, 0, 0);
  conPortico.rotation.y = Math.PI / 2;
  conGroup.add(conPortico);
  group.add(conGroup);

  // 4. House of Caiaphas (2-story Upper City Priestly Peristyle Mansion)
  const [caiX, caiZ] = latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]);
  const caiPod = createRetainingPodium(caiX, caiZ, 48, 48, mats, {
    padClearance: 0.9,
    skirtDepth: 4.5,
    name: 'HouseOfCaiaphasPodium',
  });
  group.add(caiPod.podiumGroup);
  const caiaphas = new THREE.Group();
  caiaphas.name = 'HouseOfCaiaphas';
  caiaphas.position.set(caiX, caiPod.floorY, caiZ);

  const caiWings: Array<[number, number, number, number, number]> = [
    [44, 11.5, 12, 0, -16],
    [44, 11.5, 12, 0, 16],
    [12, 11.5, 44, -16, 0],
    [12, 11.5, 44, 16, 0],
  ];
  for (const [w, h, d, dx, dz] of caiWings) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.dressedLimestone);
    m.position.set(dx, h / 2, dz);
    m.castShadow = true;
    m.receiveShadow = true;
    caiaphas.add(m);
  }
  // Courtyard peristyle columns & central mikveh/cistern
  for (const sx of [-8.5, 0, 8.5]) {
    for (const sz of [-8.5, 8.5]) {
      const c = new THREE.Mesh(civicColGeom, mats.marbleWhite);
      c.scale.set(0.7, 0.72, 0.7);
      c.position.set(sx, 2.95, sz);
      c.castShadow = true;
      caiaphas.add(c);
    }
  }
  const caiCistern = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 6), mats.waterPool);
  caiCistern.position.set(0, 0.25, 0);
  caiaphas.add(caiCistern);
  addWindowRowX(caiaphas, 34, 6, 1.3, 2.2, 8.0, 22.2, mats);
  addWindowRowX(caiaphas, 34, 6, 1.3, 2.2, 8.0, -22.2, mats);
  group.add(caiaphas);

  // 5. Upper Room / Last Supper House (2-story Upper City house with exterior stone staircase)
  const [supX, supZ] = latLonToXZ(31.7736, 35.2299);
  const supPod = createRetainingPodium(supX, supZ, 34, 28, mats, {
    padClearance: 0.8,
    skirtDepth: 4.5,
    name: 'LastSupperPodium',
  });
  group.add(supPod.podiumGroup);
  const upperRoom = new THREE.Group();
  upperRoom.name = 'LastSupperUpperRoom';
  upperRoom.position.set(supX, supPod.floorY, supZ);

  const lowerStory = new THREE.Mesh(new THREE.BoxGeometry(28, 6.2, 22), mats.dressedLimestone);
  lowerStory.position.y = 3.1;
  lowerStory.castShadow = true;
  lowerStory.receiveShadow = true;
  const cenacle = new THREE.Mesh(new THREE.BoxGeometry(22, 6.0, 17), mats.plasterHouse);
  cenacle.position.set(-2, 9.2, -1);
  cenacle.castShadow = true;
  cenacle.receiveShadow = true;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(23, 1.0, 18), mats.dressedLimestone);
  parapet.position.set(-2, 12.6, -1);
  upperRoom.add(lowerStory, cenacle, parapet);

  const extStairs = createSteppedStaircase(3.2, 6.2, 8.5, 10, mats, mats.dressedLimestone);
  extStairs.position.set(11.5, 0, 7.5);
  upperRoom.add(extStairs);
  addWindowRowX(upperRoom, 16, 4, 1.2, 2.1, 9.5, 7.7, mats);
  group.add(upperRoom);

  // 6. Pool of Siloam (68.6 m stepped Herodian stone basin + colonnaded porticoes)
  const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
  const silPod = createRetainingPodium(silX, silZ, 74, 52, mats, {
    padClearance: 0.7,
    skirtDepth: 5.0,
    name: 'PoolOfSiloamPodium',
  });
  group.add(silPod.podiumGroup);
  const silGroup = new THREE.Group();
  silGroup.name = 'PoolOfSiloam';
  silGroup.position.set(silX, silPod.floorY, silZ);

  // Stepped Herodian stone embankments descending into the pool
  for (let step = 0; step < 3; step++) {
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(68.6 - step * 3.2, 0.75, 46 - step * 3.2),
      mats.dressedLimestone,
    );
    rim.position.y = 1.8 - step * 0.45;
    rim.receiveShadow = true;
    silGroup.add(rim);
  }
  const siloamWater = new THREE.Mesh(new THREE.BoxGeometry(56, 0.5, 34), mats.waterPool);
  siloamWater.position.y = 1.95;
  silGroup.add(siloamWater);

  // Flanking colonnaded porticoes on north & east edges of Pool of Siloam
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(civicColGeom, mats.marbleWhite);
    c.scale.set(0.75, 0.78, 0.75);
    c.position.set(-28 + (i / 7) * 56, 4.9, -22);
    c.castShadow = true;
    silGroup.add(c);
  }
  const silPorticoRoof = new THREE.Mesh(new THREE.BoxGeometry(62, 0.9, 5.5), mats.dressedLimestone);
  silPorticoRoof.position.set(0, 8.4, -22);
  silPorticoRoof.castShadow = true;
  silGroup.add(silPorticoRoof);
  group.add(silGroup);

  // Terrain-Conforming Stepped Tyropoeon Pilgrim Street (Pool of Siloam -> Robinson's Arch)
  const [robX, robZ] = latLonToXZ(SITE_GPS.robinsonsArch[0], SITE_GPS.robinsonsArch[1]);
  const streetPts: Array<[number, number]> = [
    [silX, silZ - 26],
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
    const steps = Math.max(8, Math.ceil(len / 14));
    const segLen = len / steps;
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const sx = x0 + dx * t;
      const sz = z0 + dz * t;
      const st = sampleFootprintStats(sx, sz, 11, segLen, angle, 3);
      const topY = st.maxY + 0.55;
      const h = Math.max(2.0, topY - (st.minY - 2.5));
      const slab = new THREE.Mesh(new THREE.BoxGeometry(10.5, h, segLen + 1.2), mats.esplanadePaving);
      slab.position.set(sx, topY - h / 2, sz);
      slab.rotation.y = angle;
      slab.receiveShadow = true;
      pilgrimStreet.add(slab);
    }
  }
  group.add(pilgrimStreet);

  // 7. Pool of Bethesda / Bethzatha (Twin recessed pools + 5 full Corinthian porticoes, John 5:2)
  const [betX, betZ] = latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]);
  const betPod = createRetainingPodium(betX, betZ, 72, 98, mats, {
    padClearance: 0.8,
    skirtDepth: 5.0,
    name: 'PoolOfBethesdaPodium',
  });
  group.add(betPod.podiumGroup);
  const betGroup = new THREE.Group();
  betGroup.name = 'PoolOfBethesda';
  betGroup.position.set(betX, betPod.floorY, betZ);

  for (const dz of [-23, 23]) {
    const basin = new THREE.Mesh(new THREE.BoxGeometry(56, 0.6, 34), mats.waterPool);
    basin.position.set(0, 0.3, dz);
    betGroup.add(basin);
  }
  // 3 East-West porticoes (North, Central Dividing 5th Portico, South) + 2 North-South side porticoes
  for (const dz of [-44, 0, 44]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(68, 1.1, 6.2), mats.dressedLimestone);
    roof.position.set(0, 8.6, dz);
    roof.castShadow = true;
    betGroup.add(roof);
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Mesh(civicColGeom, mats.marbleWhite);
      c.position.set(-30 + (i / 7) * 60, 4.1, dz);
      c.castShadow = true;
      betGroup.add(c);
    }
  }
  for (const dx of [-32, 32]) {
    const sideRoof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 90), mats.dressedLimestone);
    sideRoof.position.set(dx, 8.6, 0);
    sideRoof.castShadow = true;
    betGroup.add(sideRoof);
  }
  group.add(betGroup);

  // 8. Golgotha Limestone Quarry & Garden (outside Second Wall) with stepped rock-cut ledges & tomb
  const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
  const golPod = createRetainingPodium(golX, golZ, 54, 46, mats, {
    padClearance: 0.5,
    skirtDepth: 4.5,
    withParapetCoping: false,
    name: 'GolgothaQuarryFloor',
  });
  group.add(golPod.podiumGroup);
  const golGroup = new THREE.Group();
  golGroup.name = 'GolgothaQuarry';
  golGroup.position.set(golX, golPod.floorY, golZ);

  // Multi-tiered quarried limestone bedrock spur ("Place of the Skull")
  const ledge1 = new THREE.Mesh(new THREE.BoxGeometry(36, 3.6, 30), mats.quarryStone);
  ledge1.position.set(-4, 1.8, 2);
  ledge1.castShadow = true;
  ledge1.receiveShadow = true;
  const ledge2 = new THREE.Mesh(new THREE.BoxGeometry(22, 4.5, 18), mats.quarryStone);
  ledge2.position.set(2, 5.8, -1);
  ledge2.castShadow = true;
  ledge2.receiveShadow = true;
  const skullDome = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 2), mats.quarryStone);
  skullDome.scale.set(1.3, 0.72, 1.15);
  skullDome.position.set(3, 9.2, -1);
  skullDome.castShadow = true;
  golGroup.add(ledge1, ledge2, skullDome);

  // Rock-cut garden tomb facade with rolling stone disc nearby
  const tombRock = new THREE.Mesh(new THREE.BoxGeometry(10, 6.2, 8), mats.quarryStone);
  tombRock.position.set(-18, 3.1, -12);
  tombRock.castShadow = true;
  const tombDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.8), mats.darkRecess);
  tombDoor.position.set(-18, 1.4, -7.8);
  const rollStone = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 16), mats.dressedLimestone);
  rollStone.rotation.x = Math.PI / 2;
  rollStone.position.set(-15.8, 1.4, -7.5);
  golGroup.add(tombRock, tombDoor, rollStone);
  group.add(golGroup);

  // 9. Kidron Valley Second Temple Funerary Monuments (Absalom's Pillar, Benei Hezir, Zechariah)
  // Monument 1: Pillar of Absalom (cube base + engaged Ionic pilasters + drum + concave conical spire)
  const [absX, absZ] = latLonToXZ(31.77715, 35.23895);
  const absPod = createRetainingPodium(absX, absZ, 11, 11, mats, {
    padClearance: 0.6,
    skirtDepth: 5.0,
    withParapetCoping: false,
  });
  group.add(absPod.podiumGroup);
  const absGroup = new THREE.Group();
  absGroup.name = 'KidronTomb_1';
  absGroup.position.set(absX, absPod.floorY, absZ);
  const absCube = new THREE.Mesh(new THREE.BoxGeometry(8.2, 8.2, 8.2), mats.dressedLimestone);
  absCube.position.y = 4.1;
  absCube.castShadow = true;
  const absCornice = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.1, 9.2), mats.marbleWhite);
  absCornice.position.y = 8.7;
  const absDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 3.0, 16), mats.dressedLimestone);
  absDrum.position.y = 10.7;
  const absSpire = new THREE.Mesh(new THREE.ConeGeometry(3.5, 7.2, 16), mats.marbleWhite);
  absSpire.position.y = 15.8;
  absSpire.castShadow = true;
  absGroup.add(absCube, absCornice, absDrum, absSpire);
  group.add(absGroup);

  // Monument 2: Tomb of Benei Hezir (rock-cut Doric distyle-in-antis porch)
  const [bhX, bhZ] = latLonToXZ(31.77645, 35.23885);
  const bhPod = createRetainingPodium(bhX, bhZ, 11, 11, mats, {
    padClearance: 0.6,
    skirtDepth: 5.0,
    withParapetCoping: false,
  });
  group.add(bhPod.podiumGroup);
  const bhGroup = new THREE.Group();
  bhGroup.name = 'KidronTomb_2';
  bhGroup.position.set(bhX, bhPod.floorY, bhZ);
  const bhBlock = new THREE.Mesh(new THREE.BoxGeometry(8.5, 10.5, 8.5), mats.dressedLimestone);
  bhBlock.position.y = 5.25;
  bhBlock.castShadow = true;
  const bhPorch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.2, 5.4), mats.darkRecess);
  bhPorch.position.set(-4.1, 3.2, 0);
  bhGroup.add(bhBlock, bhPorch);
  group.add(bhGroup);

  // Monument 3: Tomb of Zechariah (monolithic cube + stepped pyramid roof)
  const [zecX, zecZ] = latLonToXZ(31.77625, 35.2388);
  const zecPod = createRetainingPodium(zecX, zecZ, 11, 11, mats, {
    padClearance: 0.6,
    skirtDepth: 5.0,
    withParapetCoping: false,
  });
  group.add(zecPod.podiumGroup);
  const zecGroup = new THREE.Group();
  zecGroup.name = 'KidronTomb_3';
  zecGroup.position.set(zecX, zecPod.floorY, zecZ);
  const zecCube = new THREE.Mesh(new THREE.BoxGeometry(8.0, 8.2, 8.0), mats.dressedLimestone);
  zecCube.position.y = 4.1;
  zecCube.castShadow = true;
  const zecPyramid = new THREE.Mesh(new THREE.ConeGeometry(5.6, 5.5, 4), mats.marbleWhite);
  zecPyramid.position.y = 11.0;
  zecPyramid.rotation.y = Math.PI / 4;
  zecPyramid.castShadow = true;
  zecGroup.add(zecCube, zecPyramid);
  group.add(zecGroup);

  return group;
}
