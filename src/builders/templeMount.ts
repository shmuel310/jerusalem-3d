import * as THREE from 'three';
import {
  ANTONIA,
  PLAT_LOCAL,
  PLAT_ORIGIN_OFFSET_X,
  PLAT_ORIGIN_OFFSET_Z,
  TEMPLE_MOUNT,
} from '../core/constants';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY, sampleFootprintStats, sampleSegmentStats } from '../core/terrain';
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

export interface TempleMountBuildOptions {
  showRoofs: boolean;
}

const toWorld = (pt: readonly [number, number]): [number, number] => [
  pt[0] + PLAT_ORIGIN_OFFSET_X,
  pt[1] + PLAT_ORIGIN_OFFSET_Z,
];

/**
 * Museum-grade Three.js builder for Herod's Temple Mount platform using the exact surveyed
 * irregular quadrilateral (W 485 m, E 460.25 m, N 315.0 m, S 280.0 m),
 * recessed Herodian upper wall pilasters (Ritmeyer p. 51), Royal Stoa (162 Corinthian columns +
 * standing-seam lead-copper roof, NO terracotta tiles), double Corinthian porticoes,
 * 30-step Southern Monumental Stairs, Double & Triple Gates, Robinson's 7-arch vaulted stairway,
 * terrain-grounded Western Wall Street & shops, Wilson's Arch viaduct, Antonia Fortress,
 * Shushan Gate + Red Heifer viaduct, and grounded Pool of Israel & Strouthion Pool.
 */
export function buildTempleMountGroup(
  mats: MuseumMaterialSet,
  opts: TempleMountBuildOptions,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'TempleMountComplex';

  const platformTopY = TEMPLE_MOUNT.esplanadeY;
  const platformBottomY = -88; // Deeply anchored below Kidron & Tyropoeon bedrock
  const platformH = platformTopY - platformBottomY;

  const nw = toWorld(PLAT_LOCAL.NW);
  const ne = toWorld(PLAT_LOCAL.NE);
  const se = toWorld(PLAT_LOCAL.SE);
  const sw = toWorld(PLAT_LOCAL.SW);

  // 1. Surveyed Trapezoidal Herodian Retaining Platform
  const shape = new THREE.Shape();
  shape.moveTo(sw[0], sw[1]);
  shape.lineTo(se[0], se[1]);
  shape.lineTo(ne[0], ne[1]);
  shape.lineTo(nw[0], nw[1]);
  shape.closePath();

  const extrudeGeom = new THREE.ExtrudeGeometry(shape, {
    depth: platformH,
    bevelEnabled: false,
  });
  extrudeGeom.rotateX(Math.PI / 2);
  // Normalize UVs in meters so 4K Herodian ashlar courses scale authentically (~18m per tile)
  const posAttr = extrudeGeom.attributes.position;
  const uvAttr = extrudeGeom.attributes.uv;
  if (uvAttr) {
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const pz = posAttr.getZ(i);
      uvAttr.setXY(i, (px + pz) / 24, py / 16);
    }
    uvAttr.needsUpdate = true;
  }

  const retainingMesh = new THREE.Mesh(extrudeGeom, mats.ashlarWall);
  retainingMesh.position.y = platformTopY;
  retainingMesh.castShadow = true;
  retainingMesh.receiveShadow = true;
  retainingMesh.name = 'HerodianRetainingWalls';
  group.add(retainingMesh);

  // Esplanade paving cap with normalized world-scale UVs
  const pavingGeom = new THREE.ShapeGeometry(shape);
  pavingGeom.rotateX(Math.PI / 2);
  const pPos = pavingGeom.attributes.position;
  const pUv = pavingGeom.attributes.uv;
  if (pUv) {
    for (let i = 0; i < pPos.count; i++) {
      pUv.setXY(i, pPos.getX(i) / 48, pPos.getZ(i) / 48);
    }
    pUv.needsUpdate = true;
  }
  const pavingMesh = new THREE.Mesh(pavingGeom, mats.esplanadePaving);
  pavingMesh.position.y = platformTopY + 0.08;
  pavingMesh.receiveShadow = true;
  pavingMesh.name = 'EsplanadePaving';
  group.add(pavingMesh);

  // Authentic Herodian Upper-Wall Recessed Pilasters & Stone Coping along all 4 retaining walls (Ritmeyer p. 51)
  const addWallPilasters = (p0: [number, number], p1: [number, number], outX: number, outZ: number) => {
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const count = Math.floor(len / 9.5);
    const pilGeom = new THREE.BoxGeometry(1.4, 15.0, 2.2);
    const inst = new THREE.InstancedMesh(pilGeom, mats.dressedLimestone, count);
    inst.castShadow = true;
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      dummy.position.set(p0[0] + dx * t + outX * 0.5, platformTopY + 7.5, p0[1] + dz * t + outZ * 0.5);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);

    // Projecting stone stringcourse molding at esplanade level
    const molding = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, len + 2), mats.dressedLimestone);
    molding.position.set((p0[0] + p1[0]) / 2 + outX * 0.6, platformTopY + 0.3, (p0[1] + p1[1]) / 2 + outZ * 0.6);
    molding.rotation.y = angle;
    group.add(molding);
  };

  addWallPilasters(sw, se, 0, 1);
  addWallPilasters(se, ne, 1, 0);
  addWallPilasters(nw, sw, -1, 0);
  addWallPilasters(nw, ne, 0, -1);

  // 2. Royal Stoa Basilica along Southern Wall (162 profiled Corinthian columns, clerestory, flat/metal roof)
  const stoaGroup = new THREE.Group();
  stoaGroup.name = 'RoyalStoa';
  const stoaLen = 268;
  const stoaDepth = 38;
  const stoaCenterX = (sw[0] + se[0]) / 2;
  const stoaZ = sw[1] - stoaDepth / 2 - 1.5;

  // Southern enclosure wall with engaged pilasters & upper cornice
  const stoaBack = new THREE.Mesh(new THREE.BoxGeometry(stoaLen, 16.5, 2.4), mats.dressedLimestone);
  stoaBack.position.set(stoaCenterX, platformTopY + 8.25, stoaZ + stoaDepth / 2 - 1.2);
  stoaBack.castShadow = true;
  stoaBack.receiveShadow = true;
  stoaGroup.add(stoaBack);

  // 162 Profiled Corinthian Columns (4 rows: 41 + 41 + 40 + 40; central nave soaring higher)
  const stoaColGeom = createCorinthianColumnGeometry(0.76, 0.66, 13.8, 14);
  const stoaCols = new THREE.InstancedMesh(stoaColGeom, mats.marbleWhite, TEMPLE_MOUNT.royalStoaColumns);
  stoaCols.castShadow = true;
  stoaCols.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let idx = 0;
  const rowOffsetsZ = [-16, -5.5, 5.5, 15.5];
  for (let r = 0; r < 4; r++) {
    const count = r < 2 ? 41 : 40;
    for (let c = 0; c < count && idx < TEMPLE_MOUNT.royalStoaColumns; c++) {
      const x = stoaCenterX - stoaLen / 2 + 4 + (c / (count - 1)) * (stoaLen - 8);
      const h = r === 1 || r === 2 ? 18.2 : 13.8;
      dummy.position.set(x, platformTopY + h / 2, stoaZ + rowOffsetsZ[r]);
      dummy.scale.set(1, h / 13.8, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      stoaCols.setMatrixAt(idx++, dummy.matrix);
    }
  }
  stoaCols.instanceMatrix.needsUpdate = true;
  stoaGroup.add(stoaCols);

  // Classical architrave beams spanning all 4 column rows
  for (let r = 0; r < 4; r++) {
    const h = r === 1 || r === 2 ? 18.2 : 13.8;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(stoaLen, 1.35, 1.8), mats.marbleWhite);
    beam.position.set(stoaCenterX, platformTopY + h + 0.65, stoaZ + rowOffsetsZ[r]);
    beam.castShadow = true;
    stoaGroup.add(beam);
  }

  if (opts.showRoofs) {
    // Side-aisle standing-seam metal roofs (NO terracotta tiles!)
    const aisleRoof = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen + 2.5, 1.15, stoaDepth + 1.0),
      mats.metalRoof,
    );
    aisleRoof.position.set(stoaCenterX, platformTopY + 14.8, stoaZ);
    aisleRoof.castShadow = true;
    aisleRoof.receiveShadow = true;
    stoaGroup.add(aisleRoof);

    // Raised Central Nave Clerestory with recessed window arcade
    const naveWall = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen, 5.2, 13.2),
      mats.dressedLimestone,
    );
    naveWall.position.set(stoaCenterX, platformTopY + 17.6, stoaZ);
    naveWall.castShadow = true;
    stoaGroup.add(naveWall);

    addWindowRowX(stoaGroup, stoaLen - 14, 34, 2.2, 2.6, platformTopY + 17.8, stoaZ - 6.7, mats);
    addWindowRowX(stoaGroup, stoaLen - 14, 34, 2.2, 2.6, platformTopY + 17.8, stoaZ + 6.7, mats);

    // Nave standing-seam lead-copper roof cap + gilded ridge trim
    const naveCap = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen + 2.0, 1.05, 14.6),
      mats.metalRoof,
    );
    naveCap.position.set(stoaCenterX, platformTopY + 20.6, stoaZ);
    naveCap.castShadow = true;
    stoaGroup.add(naveCap);

    const ridgeTrim = new THREE.Mesh(new THREE.BoxGeometry(stoaLen + 1.0, 0.55, 0.9), mats.gildedGold);
    ridgeTrim.position.set(stoaCenterX, platformTopY + 21.3, stoaZ);
    stoaGroup.add(ridgeTrim);
  }
  group.add(stoaGroup);

  // 3. Perimeter Double Corinthian Porticoes (Solomon's Porch East, Western, Northern)
  const porticoColGeom = createCorinthianColumnGeometry(0.6, 0.52, TEMPLE_MOUNT.porticoHeight - 1.2, 12);
  const addPortico = (
    name: string,
    p0: [number, number],
    p1: [number, number],
    inwardX: number,
    inwardZ: number,
  ) => {
    const pGroup = new THREE.Group();
    pGroup.name = name;
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const midX = (p0[0] + p1[0]) / 2;
    const midZ = (p0[1] + p1[1]) / 2;

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, TEMPLE_MOUNT.porticoHeight + 1.8, len),
      mats.dressedLimestone,
    );
    wall.position.set(midX, platformTopY + (TEMPLE_MOUNT.porticoHeight + 1.8) / 2, midZ);
    wall.rotation.y = angle;
    wall.castShadow = true;
    wall.receiveShadow = true;
    pGroup.add(wall);

    // Entablature architrave along inner colonnade edge
    const archBeam = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.2, len),
      mats.marbleWhite,
    );
    archBeam.position.set(
      midX + inwardX * 13.8,
      platformTopY + TEMPLE_MOUNT.porticoHeight - 0.6,
      midZ + inwardZ * 13.8,
    );
    archBeam.rotation.y = angle;
    archBeam.castShadow = true;
    pGroup.add(archBeam);

    if (opts.showRoofs) {
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(TEMPLE_MOUNT.porticoWidth + 0.8, 1.1, len),
        mats.dressedLimestone,
      );
      roof.position.set(
        midX + inwardX * (TEMPLE_MOUNT.porticoWidth / 2),
        platformTopY + TEMPLE_MOUNT.porticoHeight + 0.4,
        midZ + inwardZ * (TEMPLE_MOUNT.porticoWidth / 2),
      );
      roof.rotation.y = angle;
      roof.castShadow = true;
      roof.receiveShadow = true;
      pGroup.add(roof);
    }

    const count = Math.floor(len / 8.5);
    const inst = new THREE.InstancedMesh(porticoColGeom, mats.marbleWhite, count * 2);
    inst.castShadow = true;
    inst.receiveShadow = true;
    let cIdx = 0;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const cx = p0[0] + dx * t;
      const cz = p0[1] + dz * t;
      for (const depthOff of [7.2, 13.8]) {
        dummy.position.set(
          cx + inwardX * depthOff,
          platformTopY + (TEMPLE_MOUNT.porticoHeight - 1.2) / 2,
          cz + inwardZ * depthOff,
        );
        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(cIdx++, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    pGroup.add(inst);
    group.add(pGroup);
  };

  addPortico('SolomonsPorchEast', [se[0] - 1, se[1] - 40], [ne[0] - 1, ne[1] + 2], -1, 0);
  addPortico('WesternPortico', [sw[0] + 1, sw[1] - 40], [nw[0] + 1, nw[1] + 2], 1, 0);
  addPortico('NorthernPortico', [nw[0] + 2, nw[1] + 1], [ne[0] - 2, ne[1] + 1], 0, 1);

  // 4. Southern 30-Step Monumental Stairs, Double & Triple Gates + Grounded Mikva'ot
  const doubleGateX = stoaCenterX - 30;
  const tripleGateX = stoaCenterX + 68;
  const southStairBaseY = sampleFootprintStats(doubleGateX, sw[1] + 18, 66, 28, 0, 4).minY - 1.5;
  const southStairTopY = platformTopY - 6.5;
  const southStairs = createSteppedStaircase(
    65.5,
    Math.max(6, southStairTopY - southStairBaseY),
    28,
    24,
    mats,
    mats.dressedLimestone,
  );
  southStairs.position.set(doubleGateX, southStairBaseY, sw[1] + 15);
  southStairs.name = 'SouthernMonumentalStairs';
  group.add(southStairs);

  // Double Gate (twin arched bronze portals)
  for (const off of [-6.5, 6.5]) {
    const dgPortal = createMonumentalPortal(9.5, 11.5, 4.5, mats, { withBronzeDoors: true });
    dgPortal.position.set(doubleGateX + off, southStairTopY - 0.5, sw[1] + 1.2);
    group.add(dgPortal);
  }

  // Triple Gate (3 arched bronze portals) + stepped ramp
  const tripleBaseY = sampleFootprintStats(tripleGateX, sw[1] + 18, 28, 32, 0, 4).minY - 1.5;
  const tripleStairs = createSteppedStaircase(
    26,
    Math.max(6, southStairTopY - tripleBaseY),
    30,
    18,
    mats,
    mats.dressedLimestone,
  );
  tripleStairs.position.set(tripleGateX, tripleBaseY, sw[1] + 16);
  group.add(tripleStairs);

  for (const off of [-7.5, 0, 7.5]) {
    const tgPortal = createMonumentalPortal(6.2, 10.5, 4.5, mats, { withBronzeDoors: true });
    tgPortal.position.set(tripleGateX + off, southStairTopY - 0.5, sw[1] + 1.2);
    group.add(tgPortal);
  }

  // Grounded Southern Ritual Baths (Mikva'ot) below Southern Steps
  for (const mx of [stoaCenterX - 78, stoaCenterX - 62, stoaCenterX + 18]) {
    const { podiumGroup, floorY } = createRetainingPodium(mx, sw[1] + 38, 12, 12, mats, {
      padClearance: 0.4,
      skirtDepth: 3.0,
      name: 'SouthernMikveh',
    });
    const water = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.4, 9.2), mats.waterPool);
    water.position.set(0, floorY + 0.1, 0);
    podiumGroup.add(water);
    group.add(podiumGroup);
  }

  // 5. Terrain-Conforming Herodian Western Wall Street & Vaulted Shops
  const streetX = sw[0] - 11;
  const streetSegs = 16;
  const streetZ0 = -115;
  const streetZ1 = 245;
  const segDz = (streetZ1 - streetZ0) / streetSegs;
  const westernStreetGroup = new THREE.Group();
  westernStreetGroup.name = 'HerodianWesternStreet';

  for (let i = 0; i < streetSegs; i++) {
    const cz = streetZ0 + (i + 0.5) * segDz;
    const stats = sampleFootprintStats(streetX, cz, 16, segDz, 0, 3);
    const slabTop = stats.maxY + 0.5;
    const slabH = Math.max(2.0, slabTop - (stats.minY - 2.5));
    const slab = new THREE.Mesh(new THREE.BoxGeometry(16, slabH, segDz + 0.6), mats.esplanadePaving);
    slab.position.set(streetX, slabTop - slabH / 2, cz);
    slab.receiveShadow = true;
    westernStreetGroup.add(slab);

    // Street curbs
    const curb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, segDz + 0.4), mats.dressedLimestone);
    curb.position.set(streetX - 7.8, slabTop + 0.4, cz);
    westernStreetGroup.add(curb);
  }
  group.add(westernStreetGroup);

  // Grounded Vaulted Shops along Western Wall base
  for (let sz = -70; sz <= 170; sz += 20) {
    const { podiumGroup, floorY } = createRetainingPodium(sw[0] - 3.6, sz, 7.2, 15, mats, {
      padClearance: 0.4,
      skirtDepth: 3.0,
      withParapetCoping: false,
    });
    const shop = new THREE.Mesh(new THREE.BoxGeometry(7.0, 6.2, 14.5), mats.dressedLimestone);
    shop.position.set(0, floorY + 3.1, 0);
    shop.castShadow = true;
    shop.receiveShadow = true;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.2, 5.2), mats.darkRecess);
    door.position.set(-3.4, floorY + 2.1, 0);
    podiumGroup.add(shop, door);
    group.add(podiumGroup);
  }

  // 6. Robinson's Arch Great Pier + Monumental Vault + 7 Descending Arches (Ritmeyer p. 46)
  const robZ = sw[1] - 18;
  const robStats = sampleFootprintStats(sw[0] - 22, robZ, 16, 18, 0, 3);
  const robBaseY = robStats.minY - 3.0;
  const robPierH = platformTopY - robBaseY;
  const robPier = new THREE.Mesh(new THREE.BoxGeometry(15, robPierH, 18), mats.ashlarWall);
  robPier.position.set(sw[0] - 22, robBaseY + robPierH / 2, robZ);
  robPier.castShadow = true;
  robPier.receiveShadow = true;
  group.add(robPier);

  // Monumental stone deck & springing arch ring spanning Western Wall to Robinson's Pier
  const robBridge = new THREE.Mesh(new THREE.BoxGeometry(24, 3.4, 15.5), mats.dressedLimestone);
  robBridge.position.set(sw[0] - 10.5, platformTopY - 1.5, robZ);
  robBridge.castShadow = true;
  group.add(robBridge);

  const robArchRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 1.4, 10, 20, Math.PI),
    mats.ashlarWall,
  );
  robArchRing.position.set(sw[0] - 7.5, platformTopY - 9.8, robZ);
  robArchRing.scale.set(1, 1, 5.2);
  group.add(robArchRing);

  // 7 Descending Vaulted Stone Arches along the Western Wall
  for (let a = 1; a <= 7; a++) {
    const az = robZ + a * 11.5;
    const pierStats = sampleFootprintStats(sw[0] - 22, az, 12, 9, 0, 3);
    const topY = platformTopY - a * 2.5;
    const baseY = pierStats.minY - 3.0;
    const ah = Math.max(4.5, topY - baseY);
    const archPier = new THREE.Mesh(new THREE.BoxGeometry(11.5, ah, 8.8), mats.ashlarWall);
    archPier.position.set(sw[0] - 22, baseY + ah / 2, az);
    archPier.castShadow = true;
    archPier.receiveShadow = true;
    group.add(archPier);
  }

  // Barclay's Gate & Warren's Gate portals on Western Wall
  for (const wz of [125, -55]) {
    const wy = getTerrainY(sw[0] - 6, wz);
    const wGate = createMonumentalPortal(9.0, 10.5, 4.0, mats, { withBronzeDoors: true });
    wGate.position.set(sw[0] - 1.2, wy + 0.5, wz);
    wGate.rotation.y = Math.PI / 2;
    group.add(wGate);
  }

  // 7. Wilson's Arch Multi-Pier Vaulted Causeway Bridge
  const [, wilZ] = latLonToXZ(SITE_GPS.wilsonsArch[0], SITE_GPS.wilsonsArch[1]);
  const wilsonGroup = new THREE.Group();
  wilsonGroup.name = 'WilsonsArchBridge';
  const wilDeck = new THREE.Mesh(new THREE.BoxGeometry(96, 3.8, 14.5), mats.ashlarWall);
  wilDeck.position.set(sw[0] - 48, platformTopY - 2.2, wilZ);
  wilDeck.castShadow = true;
  wilDeck.receiveShadow = true;
  wilsonGroup.add(wilDeck);

  // Parapet walls & grounded support piers across Tyropoeon Valley
  for (const side of [-6.8, 6.8]) {
    const par = new THREE.Mesh(new THREE.BoxGeometry(96, 1.6, 1.0), mats.dressedLimestone);
    par.position.set(sw[0] - 48, platformTopY + 0.5, wilZ + side);
    wilsonGroup.add(par);
  }
  for (let p = 1; p <= 4; p++) {
    const px = sw[0] - p * 20;
    const py = getTerrainY(px, wilZ) - 3.5;
    const ph = Math.max(5, platformTopY - 3.5 - py);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(5.5, ph, 13.8), mats.ashlarWall);
    pier.position.set(px, py + ph / 2, wilZ);
    pier.castShadow = true;
    pier.receiveShadow = true;
    wilsonGroup.add(pier);
  }
  group.add(wilsonGroup);

  // 8. Shushan Gate (Eastern Wall) & Multi-Pier Red Heifer Causeway Viaduct
  const eastMidX = (ne[0] + se[0]) / 2;
  const shushanGate = new THREE.Group();
  shushanGate.name = 'ShushanGate';
  shushanGate.position.set(eastMidX + 2, platformTopY, 0);
  shushanGate.rotation.y = Math.PI / 2;
  const shPortal = createMonumentalPortal(14, 15, 10, mats, {
    withBronzeDoors: true,
    withPediment: true,
  });
  shushanGate.add(shPortal);
  group.add(shushanGate);

  const causewayGroup = new THREE.Group();
  causewayGroup.name = 'MountOfOlivesCauseway';
  const cwStats = sampleSegmentStats(eastMidX + 6, 0, eastMidX + 120, 0, 8);
  const cwDeck = new THREE.Mesh(new THREE.BoxGeometry(118, 2.8, 7.6), mats.ashlarWall);
  cwDeck.position.set(eastMidX + 62, platformTopY - 3.8, 0);
  cwDeck.rotation.z = -0.09;
  cwDeck.castShadow = true;
  causewayGroup.add(cwDeck);
  for (let p = 1; p <= 5; p++) {
    const px = eastMidX + p * 21;
    const deckY = platformTopY - 3.8 - (px - (eastMidX + 62)) * 0.09;
    const groundY = Math.min(getTerrainY(px, 0), cwStats.minY) - 3.0;
    const ph = Math.max(4, deckY - groundY);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(4.2, ph, 7.2), mats.ashlarWall);
    pier.position.set(px, groundY + ph / 2, 0);
    pier.castShadow = true;
    causewayGroup.add(pier);
  }
  group.add(causewayGroup);

  // 9. Antonia Fortress on 32 ft (9.75 m) Rockscarp at NW corner
  const antoniaGroup = new THREE.Group();
  antoniaGroup.name = 'AntoniaFortress';
  const antX = nw[0] + 55;
  const antZ = nw[1] - 24;
  const antFootprint = sampleFootprintStats(antX, antZ, ANTONIA.footprintW + 14, ANTONIA.footprintD + 14, 0, 4);

  // Sculpted tiered limestone rockscarp extending cleanly below terrain
  const scarpBottomY = Math.min(platformTopY - 12, antFootprint.minY - 4.0);
  const scarpTopY = platformTopY + ANTONIA.rockscarpHeight;
  const scarpH = scarpTopY - scarpBottomY;
  const scarp = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW + 12, scarpH, ANTONIA.footprintD + 12),
    mats.quarryStone,
  );
  scarp.position.set(antX, scarpBottomY + scarpH / 2, antZ);
  scarp.castShadow = true;
  scarp.receiveShadow = true;
  antoniaGroup.add(scarp);

  // Glacis stone apron around rockscarp
  const glacis = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW + 16, scarpH * 0.45, ANTONIA.footprintD + 16),
    mats.terraceStone,
  );
  glacis.position.set(antX, scarpBottomY + scarpH * 0.225, antZ);
  glacis.receiveShadow = true;
  antoniaGroup.add(glacis);

  const antBaseY = scarpTopY;
  const keepH = 17.5;
  const keep = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW, keepH, ANTONIA.footprintD),
    mats.ashlarWall,
  );
  keep.position.set(antX, antBaseY + keepH / 2, antZ);
  keep.castShadow = true;
  keep.receiveShadow = true;
  antoniaGroup.add(keep);

  // Curtain wall windows, cornice, and merlons on Antonia Keep
  const keepLocal = new THREE.Group();
  keepLocal.position.set(antX, antBaseY, antZ);
  addWindowRowX(keepLocal, ANTONIA.footprintW - 36, 10, 1.4, 2.8, 11.5, ANTONIA.footprintD / 2 + 0.35, mats);
  addWindowRowX(keepLocal, ANTONIA.footprintW - 36, 10, 1.4, 2.8, 11.5, -ANTONIA.footprintD / 2 - 0.35, mats);
  addMerlonRowX(keepLocal, ANTONIA.footprintW - 18, 1.5, keepH, ANTONIA.footprintD / 2 - 0.8, mats, 3.6, 1.5);
  addMerlonRowX(keepLocal, ANTONIA.footprintW - 18, 1.5, keepH, -ANTONIA.footprintD / 2 + 0.8, mats, 3.6, 1.5);
  antoniaGroup.add(keepLocal);

  // 4 Articulated Corner Watchtowers (SE watchtower = 70 cubits, others = 50 cubits)
  const towerSpecs: Array<[number, number, number]> = [
    [-ANTONIA.footprintW / 2 + 8.5, -ANTONIA.footprintD / 2 + 8.5, ANTONIA.towerHeightStandard],
    [ANTONIA.footprintW / 2 - 8.5, -ANTONIA.footprintD / 2 + 8.5, ANTONIA.towerHeightStandard],
    [-ANTONIA.footprintW / 2 + 8.5, ANTONIA.footprintD / 2 - 8.5, ANTONIA.towerHeightStandard],
    [ANTONIA.footprintW / 2 - 8.5, ANTONIA.footprintD / 2 - 8.5, ANTONIA.towerHeightSE],
  ];
  for (const [tx, tz, th] of towerSpecs) {
    const tGroup = new THREE.Group();
    tGroup.position.set(antX + tx, antBaseY, antZ + tz);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(17.5, th, 17.5), mats.ashlarWall);
    shaft.position.y = th / 2;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    tGroup.add(shaft);

    // Mid-height & crown projecting cornices
    for (const cy of [th * 0.58, th - 0.6]) {
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(19.0, 1.1, 19.0), mats.dressedLimestone);
      cornice.position.y = cy;
      cornice.castShadow = true;
      tGroup.add(cornice);
    }

    // Arrow-slit embrasures on all 4 faces
    addWindowRowX(tGroup, 11, 3, 1.1, 3.0, th * 0.78, 8.95, mats);
    addWindowRowX(tGroup, 11, 3, 1.1, 3.0, th * 0.78, -8.95, mats);
    addWindowRowZ(tGroup, 11, 3, 1.1, 3.0, 8.95, th * 0.78, mats);
    addWindowRowZ(tGroup, 11, 3, 1.1, 3.0, -8.95, th * 0.78, mats);

    // Tower battlement merlons
    addMerlonRowX(tGroup, 16.5, 1.4, th, 8.2, mats, 3.2, 1.6);
    addMerlonRowX(tGroup, 16.5, 1.4, th, -8.2, mats, 3.2, 1.6);
    addMerlonRowZ(tGroup, 16.5, 1.4, 8.2, th, mats, 3.2, 1.6);
    addMerlonRowZ(tGroup, 16.5, 1.4, -8.2, th, mats, 3.2, 1.6);

    antoniaGroup.add(tGroup);
  }
  group.add(antoniaGroup);

  // 10. Grounded Northern Water Reservoirs: Pool of Israel & Strouthion Pool
  const [piX, piZ] = latLonToXZ(SITE_GPS.poolOfIsrael[0], SITE_GPS.poolOfIsrael[1]);
  const piPod = createRetainingPodium(piX, piZ, 112, 40, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    name: 'PoolOfIsrael',
  });
  const piWater = new THREE.Mesh(new THREE.BoxGeometry(104, 0.5, 32), mats.waterPool);
  piWater.position.set(0, piPod.floorY + 0.15, 0);
  piPod.podiumGroup.add(piWater);
  group.add(piPod.podiumGroup);

  const [stX, stZ] = latLonToXZ(SITE_GPS.strouthionPool[0], SITE_GPS.strouthionPool[1]);
  const stPod = createRetainingPodium(stX, stZ, 54, 18, mats, {
    padClearance: 0.6,
    skirtDepth: 4.0,
    name: 'StrouthionPool',
  });
  const stWater = new THREE.Mesh(new THREE.BoxGeometry(48, 0.5, 13), mats.waterPool);
  stWater.position.set(0, stPod.floorY + 0.15, 0);
  stPod.podiumGroup.add(stWater);
  group.add(stPod.podiumGroup);

  return group;
}
