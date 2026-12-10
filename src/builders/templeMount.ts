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
import { getTerrainY, sampleFootprintStats } from '../core/terrain';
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
 * Museum-grade Three.js builder for Herod's Temple Mount platform styled after the
 * Israel Museum Holyland Model & Leen Ritmeyer's Herodian Temple Mount reconstructions:
 *  - Exact surveyed irregular quadrilateral (W 485 m, E 460.25 m, N 315.0 m, S 280.0 m)
 *  - Recessed Herodian upper-wall pilasters, corner pinnacle turrets & continuous crenelated parapet
 *  - Royal Stoa with 162 Corinthian columns, dense clerestory arcade, classical end pediments,
 *    and standing-seam lead-copper gabled roof (NO pre-AD 70 terracotta tiles)
 *  - All 4 Western Wall Gates (Warren's Gate, Wilson's Arch Multi-Arch Aqueduct Viaduct,
 *    Barclay's Gate, Robinson's Arch Vaulted Southwestern Access Staircase)
 *  - Southern Double & Triple Gates + Ophel Public Building & Ritual Bathing Complex
 *  - Northern Wall Tadi Gate + fortified Pool of Israel (Birket Israel) moat reservoir
 *  - Antonia Fortress on sculpted craggy rock cliff with inner barrack courtyard & twin portico stairways
 */
export function buildTempleMountGroup(
  mats: MuseumMaterialSet,
  opts: TempleMountBuildOptions,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'TempleMountComplex';

  const platformTopY = TEMPLE_MOUNT.esplanadeY;
  const platformBottomY = -88;
  const platformH = platformTopY - platformBottomY;

  const nw = toWorld(PLAT_LOCAL.NW);
  const ne = toWorld(PLAT_LOCAL.NE);
  const se = toWorld(PLAT_LOCAL.SE);
  const sw = toWorld(PLAT_LOCAL.SW);
  const dummy = new THREE.Object3D();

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
  const posAttr = extrudeGeom.attributes.position;
  const uvAttr = extrudeGeom.attributes.uv;
  if (uvAttr) {
    for (let i = 0; i < posAttr.count; i++) {
      uvAttr.setXY(i, (posAttr.getX(i) + posAttr.getZ(i)) / 26, posAttr.getY(i) / 18);
    }
    uvAttr.needsUpdate = true;
  }

  const retainingMesh = new THREE.Mesh(extrudeGeom, mats.ashlarWall);
  retainingMesh.position.y = platformTopY;
  retainingMesh.castShadow = true;
  retainingMesh.receiveShadow = true;
  retainingMesh.name = 'HerodianRetainingWalls';
  group.add(retainingMesh);

  // Clean grid-aligned Esplanade paving cap
  const pavingGeom = new THREE.ShapeGeometry(shape);
  pavingGeom.rotateX(Math.PI / 2);
  const pPos = pavingGeom.attributes.position;
  const pUv = pavingGeom.attributes.uv;
  if (pUv) {
    for (let i = 0; i < pPos.count; i++) {
      pUv.setXY(i, pPos.getX(i) / 28, pPos.getZ(i) / 28);
    }
    pUv.needsUpdate = true;
  }
  const pavingMesh = new THREE.Mesh(pavingGeom, mats.esplanadePaving);
  pavingMesh.position.y = platformTopY + 0.08;
  pavingMesh.receiveShadow = true;
  pavingMesh.name = 'EsplanadePaving';
  group.add(pavingMesh);

  // Flush Herodian Upper-Wall Recessed Pilasters & Continuous Crenelated Parapet
  const addWallPilastersAndParapet = (
    p0: [number, number],
    p1: [number, number],
    outX: number,
    outZ: number,
    wallHeightAbovePlat = 14.8,
  ) => {
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const count = Math.floor(len / 8.0);

    const pilGeom = new THREE.BoxGeometry(1.3, wallHeightAbovePlat - 0.6, 1.8);
    const inst = new THREE.InstancedMesh(pilGeom, mats.ashlarWall, count);
    inst.castShadow = true;
    inst.receiveShadow = true;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      dummy.position.set(
        p0[0] + dx * t + outX * 0.55,
        platformTopY + wallHeightAbovePlat / 2,
        p0[1] + dz * t + outZ * 0.55,
      );
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);

    const midX = (p0[0] + p1[0]) / 2;
    const midZ = (p0[1] + p1[1]) / 2;
    const stringcourse = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.9, len + 1.5),
      mats.dressedLimestone,
    );
    stringcourse.position.set(midX + outX * 0.5, platformTopY + 0.25, midZ + outZ * 0.5);
    stringcourse.rotation.y = angle;
    group.add(stringcourse);

    const merlonCount = Math.floor(len / 3.8);
    const merlonGeom = new THREE.BoxGeometry(1.1, 1.3, 1.8);
    const mInst = new THREE.InstancedMesh(merlonGeom, mats.dressedLimestone, merlonCount);
    mInst.castShadow = true;
    for (let i = 0; i < merlonCount; i++) {
      const t = (i + 0.5) / merlonCount;
      dummy.position.set(
        p0[0] + dx * t + outX * 0.2,
        platformTopY + wallHeightAbovePlat + 0.65,
        p0[1] + dz * t + outZ * 0.2,
      );
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mInst.setMatrixAt(i, dummy.matrix);
    }
    mInst.instanceMatrix.needsUpdate = true;
    group.add(mInst);
  };

  addWallPilastersAndParapet(sw, se, 0, 1, 15.5);
  addWallPilastersAndParapet(se, ne, 1, 0, 14.8);
  addWallPilastersAndParapet(nw, sw, -1, 0, 14.8);
  addWallPilastersAndParapet(nw, ne, 0, -1, 14.8);

  // 1b. Four Holyland-Model Corner Pinnacle Turrets on the Temple Mount Platform
  const cornerSpecs: Array<[string, [number, number], number]> = [
    ['TempleMountCornerSE', se, 19.5],
    ['TempleMountCornerSW', sw, 18.5],
    ['TempleMountCornerNE', ne, 18.5],
    ['TempleMountCornerNW', nw, 17.5],
  ];
  for (const [cName, cpt, ch] of cornerSpecs) {
    const cGroup = new THREE.Group();
    cGroup.name = cName;
    cGroup.position.set(cpt[0], platformTopY, cpt[1]);
    const cw = 11.5;
    const turret = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cw), mats.ashlarWall);
    turret.position.y = ch / 2 - 1.0;
    turret.castShadow = true;
    turret.receiveShadow = true;
    const tCornice = new THREE.Mesh(new THREE.BoxGeometry(cw + 1.1, 0.85, cw + 1.1), mats.dressedLimestone);
    tCornice.position.y = ch - 0.6;
    cGroup.add(turret, tCornice);
    addMerlonRowX(cGroup, cw - 0.8, 1.1, ch - 0.15, cw / 2 - 0.55, mats, 2.6, 1.35);
    addMerlonRowX(cGroup, cw - 0.8, 1.1, ch - 0.15, -cw / 2 + 0.55, mats, 2.6, 1.35);
    addMerlonRowZ(cGroup, cw - 0.8, 1.1, cw / 2 - 0.55, ch - 0.15, mats, 2.6, 1.35);
    addMerlonRowZ(cGroup, cw - 0.8, 1.1, -cw / 2 + 0.55, ch - 0.15, mats, 2.6, 1.35);
    group.add(cGroup);
  }

  // 2. Royal Stoa Basilica along Southern Wall (162 Corinthian columns, NO pre-AD 70 terracotta tiles)
  const stoaGroup = new THREE.Group();
  stoaGroup.name = 'RoyalStoa';
  const stoaLen = 268;
  const stoaDepth = 38;
  const stoaCenterX = (sw[0] + se[0]) / 2;
  const stoaZ = sw[1] - stoaDepth / 2 - 1.5;

  const stoaBack = new THREE.Mesh(new THREE.BoxGeometry(stoaLen, 16.0, 2.4), mats.dressedLimestone);
  stoaBack.position.set(stoaCenterX, platformTopY + 8.0, stoaZ + stoaDepth / 2 - 1.2);
  stoaBack.castShadow = true;
  stoaBack.receiveShadow = true;
  stoaGroup.add(stoaBack);

  const stoaColGeom = createCorinthianColumnGeometry(0.74, 0.64, 13.8, 14);
  const stoaCols = new THREE.InstancedMesh(stoaColGeom, mats.marbleWhite, TEMPLE_MOUNT.royalStoaColumns);
  stoaCols.castShadow = true;
  stoaCols.receiveShadow = true;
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

  for (let r = 0; r < 4; r++) {
    const h = r === 1 || r === 2 ? 18.2 : 13.8;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(stoaLen + 1.0, 1.35, 1.8), mats.marbleWhite);
    beam.position.set(stoaCenterX, platformTopY + h + 0.65, stoaZ + rowOffsetsZ[r]);
    beam.castShadow = true;
    stoaGroup.add(beam);
  }

  if (opts.showRoofs) {
    for (const side of [-1, 1]) {
      const aisleRoof = new THREE.Mesh(
        new THREE.BoxGeometry(stoaLen + 2.4, 0.9, 13.5),
        mats.metalRoof,
      );
      aisleRoof.position.set(stoaCenterX, platformTopY + 14.9, stoaZ + side * 12.2);
      aisleRoof.rotation.x = side * 0.14;
      aisleRoof.castShadow = true;
      aisleRoof.receiveShadow = true;
      stoaGroup.add(aisleRoof);
    }

    const naveWall = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen - 1.5, 5.4, 13.0),
      mats.dressedLimestone,
    );
    naveWall.position.set(stoaCenterX, platformTopY + 17.8, stoaZ);
    naveWall.castShadow = true;
    stoaGroup.add(naveWall);

    addWindowRowX(stoaGroup, stoaLen - 14, 42, 2.0, 2.8, platformTopY + 18.0, stoaZ - 6.55, mats, stoaCenterX);
    addWindowRowX(stoaGroup, stoaLen - 14, 42, 2.0, 2.8, platformTopY + 18.0, stoaZ + 6.55, mats, stoaCenterX);

    const gableW = 14.8;
    const gableH = 3.8;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-gableW / 2, 0);
    gableShape.lineTo(gableW / 2, 0);
    gableShape.lineTo(0, gableH);
    gableShape.closePath();

    const gableGeom = new THREE.ExtrudeGeometry(gableShape, {
      depth: stoaLen + 2.0,
      bevelEnabled: false,
    });
    gableGeom.rotateY(Math.PI / 2);
    gableGeom.translate(-(stoaLen + 2.0) / 2, 0, 0);
    const naveRoof = new THREE.Mesh(gableGeom, mats.metalRoof);
    naveRoof.position.set(stoaCenterX, platformTopY + 20.5, stoaZ);
    naveRoof.castShadow = true;
    naveRoof.receiveShadow = true;
    stoaGroup.add(naveRoof);

    const pedGeom = new THREE.ExtrudeGeometry(gableShape, { depth: 1.4, bevelEnabled: false });
    pedGeom.rotateY(Math.PI / 2);
    pedGeom.translate(-0.7, 0, 0);
    for (const endSide of [-1, 1]) {
      const pedFrame = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.0, gableW + 1.8),
        mats.marbleWhite,
      );
      pedFrame.position.set(stoaCenterX + endSide * (stoaLen / 2 + 0.7), platformTopY + 20.5, stoaZ);
      const pedTympanum = new THREE.Mesh(pedGeom, mats.marbleWhite);
      pedTympanum.position.set(stoaCenterX + endSide * (stoaLen / 2 + 0.8), platformTopY + 20.5, stoaZ);
      pedTympanum.castShadow = true;
      stoaGroup.add(pedFrame, pedTympanum);
    }

    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(stoaLen + 2.4, 0.55, 0.7), mats.dressedLimestone);
    ridgeCap.position.set(stoaCenterX, platformTopY + 20.5 + gableH + 0.1, stoaZ);
    stoaGroup.add(ridgeCap);
  }
  group.add(stoaGroup);

  // 3. Dense Rhythmic Perimeter Double Corinthian Porticoes (Solomon's Porch, Western, Northern)
  const porticoColGeom = createCorinthianColumnGeometry(0.56, 0.48, TEMPLE_MOUNT.porticoHeight - 1.2, 12);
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
      new THREE.BoxGeometry(2.4, TEMPLE_MOUNT.porticoHeight + 1.6, len),
      mats.dressedLimestone,
    );
    wall.position.set(midX, platformTopY + (TEMPLE_MOUNT.porticoHeight + 1.6) / 2, midZ);
    wall.rotation.y = angle;
    wall.castShadow = true;
    wall.receiveShadow = true;
    pGroup.add(wall);

    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, len), mats.marbleWhite);
    archBeam.position.set(
      midX + inwardX * 13.8,
      platformTopY + TEMPLE_MOUNT.porticoHeight - 0.5,
      midZ + inwardZ * 13.8,
    );
    archBeam.rotation.y = angle;
    archBeam.castShadow = true;
    pGroup.add(archBeam);

    if (opts.showRoofs) {
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(TEMPLE_MOUNT.porticoWidth + 1.0, 1.2, len),
        mats.dressedLimestone,
      );
      roof.position.set(
        midX + inwardX * (TEMPLE_MOUNT.porticoWidth / 2),
        platformTopY + TEMPLE_MOUNT.porticoHeight + 0.55,
        midZ + inwardZ * (TEMPLE_MOUNT.porticoWidth / 2),
      );
      roof.rotation.y = angle;
      roof.castShadow = true;
      roof.receiveShadow = true;
      pGroup.add(roof);
    }

    const count = Math.floor(len / 5.4);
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

  // Northern Wall Tadi Gate (triangular-lintel gate noted by Josephus & Middot 1:3)
  const northMidX = (nw[0] + ne[0]) / 2 + 25;
  const northMidZ = (nw[1] + ne[1]) / 2 + 2;
  const tadiGate = createMonumentalPortal(8.4, 10.5, 4.2, mats, {
    withBronzeDoors: true,
    withPediment: true,
    name: 'TadiGateNorth',
  });
  tadiGate.position.set(northMidX, platformTopY, northMidZ);
  tadiGate.rotation.y = Math.PI;
  group.add(tadiGate);

  // 4. Southern 30-Step Monumental Stairs, Double & Triple Gates + Ophel Public Building & Mikva'ot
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

  for (const off of [-6.5, 6.5]) {
    const dgPortal = createMonumentalPortal(9.5, 11.5, 4.5, mats, { withBronzeDoors: true });
    dgPortal.position.set(doubleGateX + off, southStairTopY - 0.5, sw[1] + 1.2);
    group.add(dgPortal);
  }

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

  // Ophel Public Building & Ritual Bathhouse between Double Gate & Triple Gate (Ritmeyer BAR)
  const ophelPubX = (doubleGateX + tripleGateX) / 2 + 4;
  const ophelPubZ = sw[1] + 28;
  const ophelPubPod = createRetainingPodium(ophelPubX, ophelPubZ, 32, 22, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    name: 'OphelPublicBuildingPodium',
  });
  const ophelPubHall = new THREE.Mesh(new THREE.BoxGeometry(28, 8.2, 18), mats.dressedLimestone);
  ophelPubHall.position.set(0, ophelPubPod.floorY + 4.1, 0);
  ophelPubHall.castShadow = true;
  ophelPubHall.receiveShadow = true;
  const ophelPubCornice = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.8, 19.2), mats.marbleWhite);
  ophelPubCornice.position.set(0, ophelPubPod.floorY + 8.5, 0);
  ophelPubPod.podiumGroup.add(ophelPubHall, ophelPubCornice);
  group.add(ophelPubPod.podiumGroup);

  for (const mx of [stoaCenterX - 78, stoaCenterX - 62, stoaCenterX + 18]) {
    const { podiumGroup, floorY } = createRetainingPodium(mx, sw[1] + 44, 12, 12, mats, {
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
  }
  group.add(westernStreetGroup);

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

  // 6. Robinson's Arch Great Pier + Monumental Vault + 7 Arched Descending Staircase Viaduct
  const robZ = sw[1] - 18;
  const robStats = sampleFootprintStats(sw[0] - 22, robZ, 16, 18, 0, 3);
  const robBaseY = robStats.minY - 3.0;
  const robPierH = platformTopY - robBaseY;
  const robPier = new THREE.Mesh(new THREE.BoxGeometry(15, robPierH, 18), mats.ashlarWall);
  robPier.position.set(sw[0] - 22, robBaseY + robPierH / 2, robZ);
  robPier.castShadow = true;
  robPier.receiveShadow = true;
  group.add(robPier);

  // True semicircular vaulted Robinson's Arch springing from the Western Wall to the great pier
  const robSpan = 22.0;
  const robArchShape = new THREE.Shape();
  robArchShape.moveTo(0, -14);
  robArchShape.lineTo(robSpan, -14);
  robArchShape.lineTo(robSpan, 0);
  robArchShape.lineTo(0, 0);
  robArchShape.closePath();
  const robHole = new THREE.Path();
  robHole.moveTo(2.5, -14.5);
  robHole.lineTo(2.5, -7.5);
  robHole.absarc(robSpan / 2, -7.5, 8.5, Math.PI, 0, true);
  robHole.lineTo(robSpan - 2.5, -14.5);
  robHole.closePath();
  robArchShape.holes.push(robHole);
  const robArchGeom = new THREE.ExtrudeGeometry(robArchShape, { depth: 15.5, bevelEnabled: false });
  robArchGeom.translate(-robSpan / 2, 0, -15.5 / 2);
  const robBridge = new THREE.Mesh(robArchGeom, mats.ashlarWall);
  robBridge.position.set(sw[0] - 11.0, platformTopY, robZ);
  robBridge.castShadow = true;
  robBridge.receiveShadow = true;
  group.add(robBridge);

  // Southwestern Access Staircase: 7 graduated arched vaults + continuous stepped stair deck
  const robStairGroup = new THREE.Group();
  robStairGroup.name = 'SouthwesternAccessStaircase';
  const stairRunLen = 78;
  const stairTopY = platformTopY - 0.8;
  const stairEndY = getTerrainY(sw[0] - 22, robZ + stairRunLen) + 1.4;
  const stairLowY = Math.min(robBaseY, stairEndY - 8);

  const rsShape = new THREE.Shape();
  rsShape.moveTo(0, stairLowY);
  rsShape.lineTo(stairRunLen, stairLowY);
  rsShape.lineTo(stairRunLen, stairEndY);
  rsShape.lineTo(0, stairTopY);
  rsShape.closePath();

  // Punch 6 graduated semicircular stone arches beneath the descending staircase (Holyland Model)
  for (let a = 0; a < 6; a++) {
    const az = 8.5 + a * 11.5;
    const deckAtA = stairTopY + ((stairEndY - stairTopY) * az) / stairRunLen;
    const archR = Math.max(2.2, 3.6 - a * 0.22);
    const springY = deckAtA - 2.4 - archR;
    if (springY > stairLowY + 1.5) {
      const hole = new THREE.Path();
      hole.moveTo(az - archR, stairLowY - 1);
      hole.lineTo(az - archR, springY);
      hole.absarc(az, springY, archR, Math.PI, 0, true);
      hole.lineTo(az + archR, stairLowY - 1);
      hole.closePath();
      rsShape.holes.push(hole);
    }
  }
  const rsGeom = new THREE.ExtrudeGeometry(rsShape, { depth: 12.2, bevelEnabled: false });
  rsGeom.rotateY(-Math.PI / 2);
  rsGeom.translate(6.1, 0, 0);
  const rsMesh = new THREE.Mesh(rsGeom, mats.ashlarWall);
  rsMesh.position.set(sw[0] - 22, 0, robZ + 9);
  rsMesh.castShadow = true;
  rsMesh.receiveShadow = true;
  robStairGroup.add(rsMesh);

  // Flanking parapet rails along the descending Southwestern Access Staircase
  const rsSlope = Math.atan2(stairTopY - stairEndY, stairRunLen);
  const rsDiag = Math.hypot(stairRunLen, stairTopY - stairEndY);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, rsDiag), mats.dressedLimestone);
    rail.position.set(
      sw[0] - 22 + side * 5.65,
      (stairTopY + stairEndY) / 2 + 0.7,
      robZ + 9 + stairRunLen / 2,
    );
    rail.rotation.x = rsSlope;
    rail.castShadow = true;
    robStairGroup.add(rail);
  }
  group.add(robStairGroup);

  // Warren's Gate & Barclay's Gate (completing all 4 Herodian Western Wall gates per Ritmeyer BAR)
  const [, warrenZ] = latLonToXZ(SITE_GPS.warrensGate[0], SITE_GPS.warrensGate[1]);
  const [, barclayZ] = latLonToXZ(SITE_GPS.barclaysGate[0], SITE_GPS.barclaysGate[1]);
  for (const [gateName, wz] of [
    ['WarrensGate', warrenZ],
    ['BarclaysGate', barclayZ],
  ] as const) {
    const wy = getTerrainY(sw[0] - 6, wz);
    const wGate = createMonumentalPortal(9.2, 10.8, 4.2, mats, {
      withBronzeDoors: true,
      withPediment: false,
      name: gateName,
    });
    wGate.position.set(sw[0] - 1.2, wy + 0.5, wz);
    wGate.rotation.y = Math.PI / 2;
    group.add(wGate);
  }

  // 7. Great Bridge of Wilson's Arch: True Multi-Arch Semicircular Viaduct + Elevated Aqueduct
  const [, wilZ] = latLonToXZ(SITE_GPS.wilsonsArch[0], SITE_GPS.wilsonsArch[1]);
  const wilsonGroup = new THREE.Group();
  wilsonGroup.name = 'WilsonsArchBridge';
  const wilSpan = 96;
  const wilW = 14.5;
  const wilLowY = Math.min(
    getTerrainY(sw[0] - 25, wilZ),
    getTerrainY(sw[0] - 55, wilZ),
    getTerrainY(sw[0] - 85, wilZ),
  ) - 10;
  const wilTopY = platformTopY - 0.4;

  const wShape = new THREE.Shape();
  wShape.moveTo(0, wilLowY);
  wShape.lineTo(wilSpan, wilLowY);
  wShape.lineTo(wilSpan, wilTopY);
  wShape.lineTo(0, wilTopY);
  wShape.closePath();

  // 4 authentic semicircular viaduct arches (largest = Wilson's Arch adjacent to Western Wall)
  const wilArches: Array<[number, number]> = [
    [13.5, 7.2],
    [35.5, 6.2],
    [57.5, 6.2],
    [79.5, 5.8],
  ];
  for (const [ax, ar] of wilArches) {
    const springY = wilTopY - 3.6 - ar;
    const hole = new THREE.Path();
    hole.moveTo(ax - ar, wilLowY - 1);
    hole.lineTo(ax - ar, springY);
    hole.absarc(ax, springY, ar, Math.PI, 0, true);
    hole.lineTo(ax + ar, wilLowY - 1);
    hole.closePath();
    wShape.holes.push(hole);
  }
  const wilGeom = new THREE.ExtrudeGeometry(wShape, { depth: wilW, bevelEnabled: false });
  wilGeom.translate(0, 0, -wilW / 2);
  // Flip X so ax=13.5 sits right next to the Western Wall (sw[0]) and spans westward to sw[0]-96
  wilGeom.scale(-1, 1, 1);
  wilGeom.computeVertexNormals();
  const wilViaduct = new THREE.Mesh(wilGeom, mats.ashlarWall);
  wilViaduct.position.set(sw[0], 0, wilZ);
  wilViaduct.castShadow = true;
  wilViaduct.receiveShadow = true;
  wilsonGroup.add(wilViaduct);

  // Paved roadway deck, flanking parapets, and elevated stone aqueduct channel along north edge
  const wilRoad = new THREE.Mesh(new THREE.BoxGeometry(wilSpan, 0.5, wilW - 1.6), mats.esplanadePaving);
  wilRoad.position.set(sw[0] - wilSpan / 2, wilTopY + 0.25, wilZ);
  wilRoad.receiveShadow = true;
  wilsonGroup.add(wilRoad);
  for (const side of [-6.8, 6.8]) {
    const par = new THREE.Mesh(new THREE.BoxGeometry(wilSpan, 1.6, 1.0), mats.dressedLimestone);
    par.position.set(sw[0] - wilSpan / 2, wilTopY + 0.85, wilZ + side);
    par.castShadow = true;
    wilsonGroup.add(par);
  }
  // Low-level aqueduct water conduit carried across Wilson's Arch bridge
  const aqChannel = new THREE.Mesh(new THREE.BoxGeometry(wilSpan, 0.35, 1.4), mats.waterPool);
  aqChannel.position.set(sw[0] - wilSpan / 2, wilTopY + 0.72, wilZ - 5.4);
  wilsonGroup.add(aqChannel);
  group.add(wilsonGroup);

  // 8. Shushan Gate (Twin-Towered Eastern Gatehouse) + Vaulted Double-Arch Kidron Bridge + Terraced Road
  const eastAtZ0 = se[0] + ((ne[0] - se[0]) * (0 - se[1])) / (ne[1] - se[1]);
  const shushanGroup = new THREE.Group();
  shushanGroup.name = 'ShushanGate';
  shushanGroup.position.set(eastAtZ0 + 1.0, platformTopY, 0);

  for (const tz of [-9.5, 9.5]) {
    const towerH = 21.0;
    const tower = new THREE.Mesh(new THREE.BoxGeometry(9.0, towerH + 38, 8.2), mats.ashlarWall);
    tower.position.set(1.5, (towerH - 38) / 2, tz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    shushanGroup.add(tower);

    const tCrown = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.9, 9.0), mats.dressedLimestone);
    tCrown.position.set(1.5, towerH + 0.45, tz);
    shushanGroup.add(tCrown);
    addMerlonRowZ(shushanGroup, 7.6, 1.0, 5.5, towerH + 0.9, mats, 2.4, 1.2, tz);
    addMerlonRowZ(shushanGroup, 7.6, 1.0, -2.5, towerH + 0.9, mats, 2.4, 1.2, tz);
  }

  const shPortal = createMonumentalPortal(11.5, 13.5, 8.0, mats, {
    withBronzeDoors: true,
    withPediment: false,
  });
  shPortal.rotation.y = Math.PI / 2;
  shPortal.position.set(1.5, 0, 0);
  shushanGroup.add(shPortal);
  group.add(shushanGroup);

  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'MountOfOlivesCauseway';
  const bridgeLen = 46;
  const bridgeW = 11.5;
  const bridgeStartX = eastAtZ0 + 5.5;
  const bridgeEndX = bridgeStartX + bridgeLen;
  const bridgeEndY = getTerrainY(bridgeEndX, 0) + 1.2;
  const bridgeStartY = platformTopY - 1.2;
  const bridgeLowY = Math.min(getTerrainY(bridgeStartX + 15, 0), bridgeEndY) - 18;

  const bShape = new THREE.Shape();
  bShape.moveTo(0, bridgeLowY);
  bShape.lineTo(bridgeLen, bridgeLowY);
  bShape.lineTo(bridgeLen, bridgeEndY);
  bShape.lineTo(0, bridgeStartY);
  bShape.closePath();

  for (const ax of [12.5, 31.5]) {
    const archTop = bridgeStartY + ((bridgeEndY - bridgeStartY) * ax) / bridgeLen - 3.8;
    const archR = 6.2;
    const archSpringY = archTop - archR;
    const hole = new THREE.Path();
    hole.moveTo(ax - archR, bridgeLowY - 1);
    hole.lineTo(ax - archR, archSpringY);
    hole.absarc(ax, archSpringY, archR, Math.PI, 0, true);
    hole.lineTo(ax + archR, bridgeLowY - 1);
    hole.closePath();
    bShape.holes.push(hole);
  }

  const bridgeGeom = new THREE.ExtrudeGeometry(bShape, {
    depth: bridgeW,
    bevelEnabled: false,
  });
  bridgeGeom.translate(0, 0, -bridgeW / 2);
  const bridgeMesh = new THREE.Mesh(bridgeGeom, mats.ashlarWall);
  bridgeMesh.position.set(bridgeStartX, 0, 0);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  bridgeGroup.add(bridgeMesh);

  const bridgeSlopeAngle = Math.atan2(bridgeEndY - bridgeStartY, bridgeLen);
  const bridgeDiagLen = Math.hypot(bridgeLen, bridgeEndY - bridgeStartY);
  for (const side of [-1, 1]) {
    const par = new THREE.Mesh(
      new THREE.BoxGeometry(bridgeDiagLen, 1.5, 0.9),
      mats.dressedLimestone,
    );
    par.position.set(
      (bridgeStartX + bridgeEndX) / 2,
      (bridgeStartY + bridgeEndY) / 2 + 0.75,
      side * (bridgeW / 2 - 0.45),
    );
    par.rotation.z = bridgeSlopeAngle;
    par.castShadow = true;
    bridgeGroup.add(par);
  }

  const [gethX, gethZ] = latLonToXZ(SITE_GPS.gethsemane[0], SITE_GPS.gethsemane[1]);
  const roadWaypoints: Array<[number, number]> = [
    [bridgeEndX - 2, 0],
    [bridgeEndX + 34, -18],
    [bridgeEndX + 78, -58],
    [gethX - 45, gethZ + 28],
    [gethX, gethZ],
  ];
  for (let i = 0; i < roadWaypoints.length - 1; i++) {
    const [rx0, rz0] = roadWaypoints[i];
    const [rx1, rz1] = roadWaypoints[i + 1];
    const rdx = rx1 - rx0;
    const rdz = rz1 - rz0;
    const rLen = Math.hypot(rdx, rdz);
    const rAngle = Math.atan2(rdx, rdz);
    const segs = Math.max(6, Math.ceil(rLen / 12));
    const sLen = rLen / segs;
    for (let s = 0; s < segs; s++) {
      const t = (s + 0.5) / segs;
      const sx = rx0 + rdx * t;
      const sz = rz0 + rdz * t;
      const st = sampleFootprintStats(sx, sz, 9.5, sLen, rAngle, 3);
      const topY = st.maxY + 0.5;
      const h = Math.max(2.2, topY - (st.minY - 3.0));
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(9.0, h, sLen + 1.6),
        mats.esplanadePaving,
      );
      slab.position.set(sx, topY - h / 2, sz);
      slab.rotation.y = rAngle;
      slab.receiveShadow = true;
      bridgeGroup.add(slab);

      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 1.0, sLen + 1.2),
          mats.terraceStone,
        );
        wall.position.set(
          sx + Math.cos(rAngle) * side * 4.6,
          topY + 0.45,
          sz - Math.sin(rAngle) * side * 4.6,
        );
        wall.rotation.y = rAngle;
        bridgeGroup.add(wall);
      }
    }
  }
  group.add(bridgeGroup);

  // 9. Antonia Fortress on Sculpted Craggy Limestone Rock Cliff (Holyland Model + Josephus War 5.238-246)
  const antoniaGroup = new THREE.Group();
  antoniaGroup.name = 'AntoniaFortress';
  const antX = nw[0] + 55;
  const antZ = nw[1] - 28;
  const antFootprint = sampleFootprintStats(antX, antZ, ANTONIA.footprintW + 18, ANTONIA.footprintD + 18, 0, 4);

  const scarpBottomY = Math.min(platformTopY - 14, antFootprint.minY - 4.0);
  const scarpTopY = platformTopY + ANTONIA.rockscarpHeight;
  const scarpH = scarpTopY - scarpBottomY;

  const scarpCore = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW + 10, scarpH, ANTONIA.footprintD + 10),
    mats.quarryStone,
  );
  scarpCore.position.set(antX, scarpBottomY + scarpH / 2, antZ);
  scarpCore.castShadow = true;
  scarpCore.receiveShadow = true;
  antoniaGroup.add(scarpCore);

  const cliffOffsets: Array<[number, number, number, number, number]> = [
    [-58, 22, 18, 0.9, 14],
    [-36, 26, 22, 0.78, 16],
    [-12, 27, 20, 0.85, 14],
    [16, 26, 24, 0.72, 15],
    [42, 24, 22, 0.88, 16],
    [60, 18, 18, 0.82, 14],
    [-62, 0, 16, 0.84, 20],
    [62, -4, 16, 0.8, 20],
    [-46, -26, 22, 0.75, 16],
    [0, -27, 26, 0.8, 16],
    [45, -26, 22, 0.76, 16],
  ];
  for (const [ox, oz, rw, hFrac, rd] of cliffOffsets) {
    const ch = scarpH * hFrac;
    const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mats.quarryStone);
    crag.scale.set(rw * 0.7, ch * 0.55, rd * 0.7);
    crag.position.set(antX + ox, scarpBottomY + ch * 0.5, antZ + oz);
    crag.rotation.set(0.08, ox * 0.13, -0.06);
    crag.castShadow = true;
    crag.receiveShadow = true;
    antoniaGroup.add(crag);
  }

  // Twin Monumental Roman Garrison Stairways descending from Antonia onto North & West Porticoes (Josephus War 5.243)
  const antStairSouth = createSteppedStaircase(10.5, ANTONIA.rockscarpHeight + 2.0, 16, 14, mats, mats.ashlarWall);
  antStairSouth.position.set(antX + 20, platformTopY, antZ + ANTONIA.footprintD / 2 + 9);
  antStairSouth.rotation.y = Math.PI;
  antoniaGroup.add(antStairSouth);

  const antStairWest = createSteppedStaircase(9.5, ANTONIA.rockscarpHeight + 2.0, 16, 14, mats, mats.ashlarWall);
  antStairWest.position.set(antX - 24, platformTopY, antZ + ANTONIA.footprintD / 2 + 9);
  antStairWest.rotation.y = Math.PI;
  antoniaGroup.add(antStairWest);

  const antBaseY = scarpTopY;
  const keepH = 18.0;
  // Articulated 4-wing hollow military fortress keep enclosing a central paved garrison courtyard
  const keepLocal = new THREE.Group();
  keepLocal.position.set(antX, antBaseY, antZ);
  const antWings: Array<[number, number, number, number, number]> = [
    [ANTONIA.footprintW, keepH, 10.5, 0, -ANTONIA.footprintD / 2 + 5.25],
    [ANTONIA.footprintW, keepH, 10.5, 0, ANTONIA.footprintD / 2 - 5.25],
    [12.0, keepH, ANTONIA.footprintD, -ANTONIA.footprintW / 2 + 6.0, 0],
    [12.0, keepH, ANTONIA.footprintD, ANTONIA.footprintW / 2 - 6.0, 0],
  ];
  for (const [w, h, d, dx, dz] of antWings) {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.ashlarWall);
    wMesh.position.set(dx, h / 2, dz);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    keepLocal.add(wMesh);
  }
  // Paved inner garrison courtyard inside Antonia Fortress
  const antCourt = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW - 22, 0.5, ANTONIA.footprintD - 19),
    mats.esplanadePaving,
  );
  antCourt.position.set(0, 0.25, 0);
  antCourt.receiveShadow = true;
  keepLocal.add(antCourt);

  addWindowRowX(keepLocal, ANTONIA.footprintW - 36, 12, 1.5, 3.0, 12.0, ANTONIA.footprintD / 2 + 0.35, mats);
  addWindowRowX(keepLocal, ANTONIA.footprintW - 36, 12, 1.5, 3.0, 12.0, -ANTONIA.footprintD / 2 - 0.35, mats);
  addMerlonRowX(keepLocal, ANTONIA.footprintW - 18, 1.4, keepH, ANTONIA.footprintD / 2 - 0.7, mats, 3.4, 1.5);
  addMerlonRowX(keepLocal, ANTONIA.footprintW - 18, 1.4, keepH, -ANTONIA.footprintD / 2 + 0.7, mats, 3.4, 1.5);
  antoniaGroup.add(keepLocal);

  // 4 Monumental Corner Watchtowers (SE watchtower = 70 cubits, others = 50 cubits)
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

    for (const cy of [th * 0.56, th - 0.6]) {
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(19.0, 1.1, 19.0), mats.dressedLimestone);
      cornice.position.y = cy;
      cornice.castShadow = true;
      tGroup.add(cornice);
    }

    addWindowRowX(tGroup, 11.5, 3, 1.1, 3.0, th * 0.78, 8.95, mats);
    addWindowRowX(tGroup, 11.5, 3, 1.1, 3.0, th * 0.78, -8.95, mats);
    addWindowRowZ(tGroup, 11.5, 3, 1.1, 3.0, 8.95, th * 0.78, mats);
    addWindowRowZ(tGroup, 11.5, 3, 1.1, 3.0, -8.95, th * 0.78, mats);

    addMerlonRowX(tGroup, 16.5, 1.4, th, 8.2, mats, 3.1, 1.55);
    addMerlonRowX(tGroup, 16.5, 1.4, th, -8.2, mats, 3.1, 1.55);
    addMerlonRowZ(tGroup, 16.5, 1.4, 8.2, th, mats, 3.1, 1.55);
    addMerlonRowZ(tGroup, 16.5, 1.4, -8.2, th, mats, 3.1, 1.55);

    antoniaGroup.add(tGroup);
  }
  group.add(antoniaGroup);

  // 10. Grounded Northern Water Reservoirs: Fortified Pool of Israel (Birket Israel) & Strouthion Pool
  const [piX, piZ] = latLonToXZ(SITE_GPS.poolOfIsrael[0], SITE_GPS.poolOfIsrael[1]);
  const piPod = createRetainingPodium(piX, piZ, 112, 40, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    withParapetCoping: true,
    name: 'PoolOfIsrael',
  });
  const piWater = new THREE.Mesh(new THREE.BoxGeometry(102, 0.5, 30), mats.waterPool);
  piWater.position.set(0, piPod.floorY + 0.15, 0);
  // Protective northern dam wall doubling as moat barrier for NE Temple Mount (Ritmeyer BAR)
  const piDam = new THREE.Mesh(new THREE.BoxGeometry(112, 4.2, 3.0), mats.ashlarWall);
  piDam.position.set(0, piPod.floorY + 2.1, -18.5);
  piDam.castShadow = true;
  piPod.podiumGroup.add(piWater, piDam);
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
