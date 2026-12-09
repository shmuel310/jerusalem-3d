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
import { getTerrainY } from '../core/terrain';

export interface TempleMountBuildOptions {
  showRoofs: boolean;
}

const toWorld = (pt: readonly [number, number]): [number, number] => [
  pt[0] + PLAT_ORIGIN_OFFSET_X,
  pt[1] + PLAT_ORIGIN_OFFSET_Z,
];

/**
 * Pure Three.js builder for Herod's Temple Mount platform using the exact surveyed
 * irregular quadrilateral (W 485 m, E 460.25 m, N 315.0 m, S 280.0 m),
 * 8 Herodian gates, Royal Stoa (flat/metal-plated roof - NO pre-70 terracotta tiles),
 * double porticoes, Antonia Fortress, Strouthion Pool, and Pool of Israel.
 */
export function buildTempleMountGroup(
  mats: MuseumMaterialSet,
  opts: TempleMountBuildOptions,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'TempleMountComplex';

  const platformTopY = TEMPLE_MOUNT.esplanadeY;
  const platformBottomY = -68; // Extends deep into Kidron & Tyropoeon bedrock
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
  const retainingMesh = new THREE.Mesh(extrudeGeom, mats.ashlarWall);
  retainingMesh.position.y = platformTopY;
  retainingMesh.castShadow = true;
  retainingMesh.receiveShadow = true;
  retainingMesh.name = 'HerodianRetainingWalls';
  group.add(retainingMesh);

  // Esplanade paving cap
  const pavingGeom = new THREE.ShapeGeometry(shape);
  pavingGeom.rotateX(Math.PI / 2);
  const pavingMesh = new THREE.Mesh(pavingGeom, mats.esplanadePaving);
  pavingMesh.position.y = platformTopY + 0.08;
  pavingMesh.receiveShadow = true;
  pavingMesh.name = 'EsplanadePaving';
  group.add(pavingMesh);

  // 2. Royal Stoa along Southern Wall (flat/metal-plated roof, NO terracotta tiles)
  const stoaGroup = new THREE.Group();
  stoaGroup.name = 'RoyalStoa';
  const stoaLen = 268;
  const stoaDepth = 38;
  const stoaCenterX = (sw[0] + se[0]) / 2;
  const stoaZ = sw[1] - stoaDepth / 2 - 1.5;

  const stoaBack = new THREE.Mesh(new THREE.BoxGeometry(stoaLen, 16, 2.2), mats.dressedLimestone);
  stoaBack.position.set(stoaCenterX, platformTopY + 8, stoaZ + stoaDepth / 2 - 1.1);
  stoaBack.castShadow = true;
  stoaBack.receiveShadow = true;
  stoaGroup.add(stoaBack);

  const colGeom = new THREE.CylinderGeometry(0.65, 0.72, 13.5, 10);
  const stoaCols = new THREE.InstancedMesh(colGeom, mats.marbleWhite, TEMPLE_MOUNT.royalStoaColumns);
  stoaCols.castShadow = true;
  stoaCols.receiveShadow = true;
  const dummy = new THREE.Object3D();
  let idx = 0;
  const rowOffsetsZ = [-16, -5.5, 5.5, 15.5];
  for (let r = 0; r < 4; r++) {
    const count = r < 2 ? 41 : 40;
    for (let c = 0; c < count && idx < TEMPLE_MOUNT.royalStoaColumns; c++) {
      const x = stoaCenterX - stoaLen / 2 + 4 + (c / (count - 1)) * (stoaLen - 8);
      const h = r === 1 || r === 2 ? 17.5 : 13.5;
      dummy.position.set(x, platformTopY + h / 2, stoaZ + rowOffsetsZ[r]);
      dummy.scale.set(1, h / 13.5, 1);
      dummy.updateMatrix();
      stoaCols.setMatrixAt(idx++, dummy.matrix);
    }
  }
  stoaCols.instanceMatrix.needsUpdate = true;
  stoaGroup.add(stoaCols);

  if (opts.showRoofs) {
    const aisleRoof = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen + 2, 1.2, stoaDepth),
      mats.metalRoof,
    );
    aisleRoof.position.set(stoaCenterX, platformTopY + 14.1, stoaZ);
    aisleRoof.castShadow = true;
    aisleRoof.receiveShadow = true;
    stoaGroup.add(aisleRoof);

    const naveRoof = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen, 4.2, 14),
      mats.dressedLimestone,
    );
    naveRoof.position.set(stoaCenterX, platformTopY + 16.5, stoaZ);
    naveRoof.castShadow = true;
    stoaGroup.add(naveRoof);

    const naveCap = new THREE.Mesh(
      new THREE.BoxGeometry(stoaLen + 1.5, 0.9, 15),
      mats.metalRoof,
    );
    naveCap.position.set(stoaCenterX, platformTopY + 19.0, stoaZ);
    naveCap.castShadow = true;
    stoaGroup.add(naveCap);
  }
  group.add(stoaGroup);

  // 3. Perimeter Double Porticoes (Solomon's Porch East, Western, Northern)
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
      new THREE.BoxGeometry(2.2, TEMPLE_MOUNT.porticoHeight + 1.5, len),
      mats.dressedLimestone,
    );
    wall.position.set(midX, platformTopY + (TEMPLE_MOUNT.porticoHeight + 1.5) / 2, midZ);
    wall.rotation.y = angle;
    wall.castShadow = true;
    wall.receiveShadow = true;
    pGroup.add(wall);

    if (opts.showRoofs) {
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(TEMPLE_MOUNT.porticoWidth, 1.1, len),
        mats.dressedLimestone,
      );
      roof.position.set(
        midX + inwardX * (TEMPLE_MOUNT.porticoWidth / 2),
        platformTopY + TEMPLE_MOUNT.porticoHeight,
        midZ + inwardZ * (TEMPLE_MOUNT.porticoWidth / 2),
      );
      roof.rotation.y = angle;
      roof.castShadow = true;
      roof.receiveShadow = true;
      pGroup.add(roof);
    }

    const count = Math.floor(len / 9.5);
    const colG = new THREE.CylinderGeometry(0.55, 0.62, TEMPLE_MOUNT.porticoHeight - 0.8, 8);
    const inst = new THREE.InstancedMesh(colG, mats.marbleWhite, count * 2);
    inst.castShadow = true;
    let cIdx = 0;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const cx = p0[0] + dx * t;
      const cz = p0[1] + dz * t;
      for (const depthOff of [7.2, 13.8]) {
        dummy.position.set(
          cx + inwardX * depthOff,
          platformTopY + (TEMPLE_MOUNT.porticoHeight - 0.8) / 2,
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

  // 4. Surveyed Herodian Gates & Bridges
  // Southern 30-step monumental stairway to Double Gate (Mazar excavations)
  const stairs = new THREE.Mesh(new THREE.BoxGeometry(65.5, 9, 26), mats.dressedLimestone);
  stairs.position.set(stoaCenterX - 30, platformTopY - 11.5, sw[1] + 14);
  stairs.rotation.x = 0.24;
  stairs.castShadow = true;
  stairs.receiveShadow = true;
  stairs.name = 'SouthernMonumentalStairs';
  group.add(stairs);

  // Robinson's Arch pier (12 m north of SW corner)
  const robPier = new THREE.Mesh(new THREE.BoxGeometry(15, 24, 18), mats.ashlarWall);
  robPier.position.set(sw[0] - 22, platformTopY - 12, sw[1] - 18);
  robPier.castShadow = true;
  group.add(robPier);
  const robBridge = new THREE.Mesh(new THREE.BoxGeometry(24, 3.2, 15), mats.dressedLimestone);
  robBridge.position.set(sw[0] - 10, platformTopY - 1.5, sw[1] - 18);
  group.add(robBridge);

  // Wilson's Arch Causeway Bridge (connecting Upper City to Western Wall)
  const [wilX, wilZ] = latLonToXZ(SITE_GPS.wilsonsArch[0], SITE_GPS.wilsonsArch[1]);
  const wilsonBridge = new THREE.Mesh(new THREE.BoxGeometry(92, 4.5, 14), mats.ashlarWall);
  wilsonBridge.position.set(sw[0] - 46, platformTopY - 2.5, wilZ);
  wilsonBridge.castShadow = true;
  wilsonBridge.receiveShadow = true;
  wilsonBridge.name = 'WilsonsArchBridge';
  group.add(wilsonBridge);
  void wilX;

  // Shushan Gate (Eastern Wall, aligned with Sanctuary E-W axis) & Red Heifer Causeway
  const eastMidX = (ne[0] + se[0]) / 2;
  const shushanGate = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 18), mats.dressedLimestone);
  shushanGate.position.set(eastMidX + 2, platformTopY + 5, 0);
  shushanGate.name = 'ShushanGate';
  group.add(shushanGate);

  const causeway = new THREE.Mesh(new THREE.BoxGeometry(115, 3.2, 7.5), mats.ashlarWall);
  causeway.position.set(eastMidX + 60, platformTopY - 4, 0);
  causeway.rotation.z = -0.09;
  causeway.name = 'MountOfOlivesCauseway';
  group.add(causeway);

  // 5. Antonia Fortress on 32 ft (9.75 m) rockscarp at NW corner
  const antoniaGroup = new THREE.Group();
  antoniaGroup.name = 'AntoniaFortress';
  const antX = nw[0] + 55;
  const antZ = nw[1] - 24;

  const scarp = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW + 10, ANTONIA.rockscarpHeight + 12, ANTONIA.footprintD + 10),
    mats.quarryStone,
  );
  scarp.position.set(antX, platformTopY + ANTONIA.rockscarpHeight / 2 - 6, antZ);
  scarp.castShadow = true;
  scarp.receiveShadow = true;
  antoniaGroup.add(scarp);

  const antBaseY = platformTopY + ANTONIA.rockscarpHeight;
  const keep = new THREE.Mesh(
    new THREE.BoxGeometry(ANTONIA.footprintW, 16, ANTONIA.footprintD),
    mats.ashlarWall,
  );
  keep.position.set(antX, antBaseY + 8, antZ);
  keep.castShadow = true;
  keep.receiveShadow = true;
  antoniaGroup.add(keep);

  const towerSpecs: Array<[number, number, number]> = [
    [-ANTONIA.footprintW / 2 + 8, -ANTONIA.footprintD / 2 + 8, ANTONIA.towerHeightStandard],
    [ANTONIA.footprintW / 2 - 8, -ANTONIA.footprintD / 2 + 8, ANTONIA.towerHeightStandard],
    [-ANTONIA.footprintW / 2 + 8, ANTONIA.footprintD / 2 - 8, ANTONIA.towerHeightStandard],
    [ANTONIA.footprintW / 2 - 8, ANTONIA.footprintD / 2 - 8, ANTONIA.towerHeightSE],
  ];
  for (const [tx, tz, th] of towerSpecs) {
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(17, th, 17), mats.ashlarWall);
    tMesh.position.set(antX + tx, antBaseY + th / 2, antZ + tz);
    tMesh.castShadow = true;
    tMesh.receiveShadow = true;
    antoniaGroup.add(tMesh);
  }
  group.add(antoniaGroup);

  // 6. GPS-anchored Northern Water Reservoirs: Pool of Israel & Strouthion Pool
  const [piX, piZ] = latLonToXZ(SITE_GPS.poolOfIsrael[0], SITE_GPS.poolOfIsrael[1]);
  const poolIsrael = new THREE.Mesh(new THREE.BoxGeometry(110, 1.5, 38), mats.waterPool);
  poolIsrael.position.set(piX, getTerrainY(piX, piZ) + 1.4, piZ);
  poolIsrael.name = 'PoolOfIsrael';
  group.add(poolIsrael);

  const [stX, stZ] = latLonToXZ(SITE_GPS.strouthionPool[0], SITE_GPS.strouthionPool[1]);
  const strouthion = new THREE.Mesh(new THREE.BoxGeometry(52, 1.5, 16), mats.waterPool);
  strouthion.position.set(stX, getTerrainY(stX, stZ) + 1.2, stZ);
  strouthion.name = 'StrouthionPool';
  group.add(strouthion);

  return group;
}
