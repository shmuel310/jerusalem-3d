import * as THREE from 'three';
import {
  FIRST_WALL_NORTH_GPS,
  FIRST_WALL_SOUTH_GPS,
  latLonToXZ,
  SECOND_WALL_GPS,
  SITE_GPS,
  THIRD_WALL_AD66_GPS,
} from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { sampleSegmentStats } from '../core/terrain';
import {
  addMerlonRowX,
  addMerlonRowZ,
  addWindowRowX,
  createMonumentalPortal,
  createRetainingPodium,
} from './architecturalKit';

function buildWallPolyline(
  name: string,
  gpsPoints: Array<[number, number]>,
  height: number,
  thickness: number,
  mats: MuseumMaterialSet,
  towerInterval = 95,
): THREE.Group {
  const wGroup = new THREE.Group();
  wGroup.name = name;
  const points = gpsPoints.map(([lat, lon]) => latLonToXZ(lat, lon));

  for (let i = 0; i < points.length - 1; i++) {
    const [x0, z0] = points[i];
    const [x1, z1] = points[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const segCount = Math.max(2, Math.ceil(len / 22));
    for (let s = 0; s < segCount; s++) {
      const t0 = s / segCount;
      const t1 = (s + 1) / segCount;
      const sx0 = x0 + dx * t0;
      const sz0 = z0 + dz * t0;
      const sx1 = x0 + dx * t1;
      const sz1 = z0 + dz * t1;
      const mx = (sx0 + sx1) / 2;
      const mz = (sz0 + sz1) / 2;
      const segLen = len / segCount;

      const stats = sampleSegmentStats(sx0, sz0, sx1, sz1, 4);
      const topY = stats.maxY + height;
      const baseY = stats.minY - 5.0;
      const totalH = topY - baseY;

      const segGroup = new THREE.Group();
      segGroup.position.set(mx, 0, mz);
      segGroup.rotation.y = angle;

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(thickness, totalH, segLen + 1.4),
        mats.ashlarWall,
      );
      mesh.position.y = baseY + totalH / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      segGroup.add(mesh);

      const coping = new THREE.Mesh(
        new THREE.BoxGeometry(thickness + 0.8, 0.7, segLen + 1.5),
        mats.dressedLimestone,
      );
      coping.position.y = topY + 0.35;
      segGroup.add(coping);

      addMerlonRowZ(segGroup, segLen, 1.1, thickness / 2 - 0.55, topY + 0.7, mats, 3.5, 1.45);
      addMerlonRowZ(segGroup, segLen, 1.1, -thickness / 2 + 0.55, topY + 0.7, mats, 3.5, 1.45);

      wGroup.add(segGroup);
    }

    if (len >= towerInterval * 0.55) {
      const tx = (x0 + x1) / 2;
      const tz = (z0 + z1) / 2;
      const tW = thickness + 6.0;
      const tPod = createRetainingPodium(tx, tz, tW, tW, mats, {
        padClearance: 0.4,
        skirtDepth: 5.0,
        withParapetCoping: false,
      });
      wGroup.add(tPod.podiumGroup);

      const tH = height + 6.5;
      const tGroup = new THREE.Group();
      tGroup.position.set(tx, tPod.floorY, tz);
      tGroup.rotation.y = angle;

      const tower = new THREE.Mesh(new THREE.BoxGeometry(tW, tH, tW), mats.ashlarWall);
      tower.position.y = tH / 2;
      tower.castShadow = true;
      tower.receiveShadow = true;
      tGroup.add(tower);

      const tCornice = new THREE.Mesh(
        new THREE.BoxGeometry(tW + 1.2, 0.9, tW + 1.2),
        mats.dressedLimestone,
      );
      tCornice.position.y = tH + 0.45;
      tGroup.add(tCornice);

      addWindowRowX(tGroup, tW * 0.6, 2, 0.9, 2.4, tH * 0.74, tW / 2 + 0.3, mats);
      addWindowRowX(tGroup, tW * 0.6, 2, 0.9, 2.4, tH * 0.74, -tW / 2 - 0.3, mats);
      addMerlonRowX(tGroup, tW - 1, 1.1, tH + 0.9, tW / 2 - 0.55, mats, 3.0, 1.5);
      addMerlonRowX(tGroup, tW - 1, 1.1, tH + 0.9, -tW / 2 + 0.55, mats, 3.0, 1.5);

      wGroup.add(tGroup);
    }
  }
  return wGroup;
}

/**
 * Pure Three.js builder for Jerusalem's First Wall and Second Wall in AD 30-33,
 * projected directly from verified WGS-84 archaeological coordinates (Notley pp. 28-33).
 * Strictly EXCLUDES Agrippa I's Third Wall (AD 41-44) by default.
 */
export function buildCityWallsGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'FirstAndSecondWallsAD30';

  group.add(buildWallPolyline('FirstWallNorthLine', FIRST_WALL_NORTH_GPS, 13.5, 4.6, mats, 110));
  group.add(buildWallPolyline('FirstWallSouthLoop', FIRST_WALL_SOUTH_GPS, 13.5, 4.6, mats, 120));
  group.add(buildWallPolyline('SecondWallAD30', SECOND_WALL_GPS, 12.0, 4.2, mats, 90));

  // Gennath (Garden) Gate monumental twin-towered gatehouse in the First Wall
  const [gx, gz] = latLonToXZ(SITE_GPS.gennathGate[0], SITE_GPS.gennathGate[1]);
  const gPod = createRetainingPodium(gx, gz, 24, 15, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    name: 'GennathGatePodium',
  });
  group.add(gPod.podiumGroup);

  const gennathGroup = new THREE.Group();
  gennathGroup.name = 'GennathGate';
  gennathGroup.position.set(gx, gPod.floorY, gz);

  for (const sx of [-8.2, 8.2]) {
    const gt = new THREE.Mesh(new THREE.BoxGeometry(7.2, 19.5, 13.5), mats.ashlarWall);
    gt.position.set(sx, 9.75, 0);
    gt.castShadow = true;
    gt.receiveShadow = true;
    gennathGroup.add(gt);
  }
  const gPortal = createMonumentalPortal(9.2, 14.0, 11.5, mats, {
    withBronzeDoors: true,
    withPediment: false,
  });
  gennathGroup.add(gPortal);
  addMerlonRowX(gennathGroup, 22, 1.2, 19.5, 6.2, mats, 3.2, 1.5);
  addMerlonRowX(gennathGroup, 22, 1.2, 19.5, -6.2, mats, 3.2, 1.5);
  group.add(gennathGroup);

  // Fish Gate (Holyland Model northern Second Wall gatehouse near the fish market, Neh 3:3)
  const [fx, fz] = latLonToXZ(SITE_GPS.fishGate[0], SITE_GPS.fishGate[1]);
  const fPod = createRetainingPodium(fx, fz, 22, 16, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    name: 'FishGatePodium',
  });
  group.add(fPod.podiumGroup);

  const fishGateGroup = new THREE.Group();
  fishGateGroup.name = 'FishGate';
  fishGateGroup.position.set(fx, fPod.floorY, fz);
  fishGateGroup.rotation.y = -Math.PI * 0.2;
  for (const sx of [-7.4, 7.4]) {
    const ft = new THREE.Mesh(new THREE.BoxGeometry(6.6, 17.5, 12.2), mats.ashlarWall);
    ft.position.set(sx, 8.75, 0);
    ft.castShadow = true;
    ft.receiveShadow = true;
    fishGateGroup.add(ft);
  }
  const fPortal = createMonumentalPortal(8.2, 12.5, 10.2, mats, {
    withBronzeDoors: true,
    withPediment: false,
  });
  fishGateGroup.add(fPortal);
  addMerlonRowX(fishGateGroup, 20, 1.1, 17.5, 5.5, mats, 3.0, 1.4);
  addMerlonRowX(fishGateGroup, 20, 1.1, 17.5, -5.5, mats, 3.0, 1.4);
  // Adjacent Fish Market linen awnings just inside the gate
  for (const mx of [-5.5, 5.5]) {
    const awning = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, 4.0), mats.linenAwning);
    awning.position.set(mx, 1.4, 9.2);
    awning.castShadow = true;
    fishGateGroup.add(awning);
  }
  group.add(fishGateGroup);

  // Gate of the Essenes (Holyland Model SW First Wall gatehouse)
  const [ex, ez] = latLonToXZ(SITE_GPS.gateOfEssenes[0], SITE_GPS.gateOfEssenes[1]);
  const ePod = createRetainingPodium(ex, ez, 20, 14, mats, {
    padClearance: 0.6,
    skirtDepth: 4.5,
    name: 'EssenesGatePodium',
  });
  group.add(ePod.podiumGroup);

  const essenesGroup = new THREE.Group();
  essenesGroup.name = 'GateOfTheEssenes';
  essenesGroup.position.set(ex, ePod.floorY, ez);
  essenesGroup.rotation.y = Math.PI * 0.22;
  for (const sx of [-7.0, 7.0]) {
    const et = new THREE.Mesh(new THREE.BoxGeometry(6.2, 17.5, 12.0), mats.ashlarWall);
    et.position.set(sx, 8.75, 0);
    et.castShadow = true;
    et.receiveShadow = true;
    essenesGroup.add(et);
  }
  const ePortal = createMonumentalPortal(8.0, 12.5, 10.0, mats, {
    withBronzeDoors: true,
    withPediment: false,
  });
  essenesGroup.add(ePortal);
  addMerlonRowX(essenesGroup, 19, 1.2, 17.5, 5.4, mats, 3.0, 1.4);
  addMerlonRowX(essenesGroup, 19, 1.2, 17.5, -5.4, mats, 3.0, 1.4);
  group.add(essenesGroup);

  return group;
}

/**
 * Optional Holyland Model AD 66 Expansion Overlay:
 * Builds Agrippa I's Third Wall (begun AD 41-44, finished AD 66) enclosing Bezetha (New City)
 * and the iconic 70-cubit (36.75 m) octagonal Tower of Psephinus at the NW angle (Josephus War 5.159).
 * Toggleable in UI ("AD 66") so AD 30-33 remains strictly free of the Third Wall by default.
 */
export function buildHolylandAD66Overlay(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HolylandAD66ThirdWallOverlay';

  group.add(buildWallPolyline('ThirdWallAD66', THIRD_WALL_AD66_GPS, 13.0, 4.8, mats, 105));

  // Tower of Psephinus: 70 cubits (36.75 m) octagonal bastion tower at NW angle of Third Wall
  const [psX, psZ] = latLonToXZ(SITE_GPS.psephinusTower[0], SITE_GPS.psephinusTower[1]);
  const psPod = createRetainingPodium(psX, psZ, 26, 26, mats, {
    padClearance: 0.7,
    skirtDepth: 5.5,
    withParapetCoping: false,
    name: 'TowerOfPsephinusBase',
  });
  group.add(psPod.podiumGroup);

  const psGroup = new THREE.Group();
  psGroup.name = 'TowerOfPsephinus';
  psGroup.position.set(psX, psPod.floorY, psZ);

  const lowerOct = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.4, 21.0, 8), mats.ashlarWall);
  lowerOct.position.y = 10.5;
  lowerOct.castShadow = true;
  lowerOct.receiveShadow = true;
  const midCornice = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 1.2, 8), mats.dressedLimestone);
  midCornice.position.y = 21.4;
  const upperOct = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.2, 15.75, 8), mats.marbleWhite);
  upperOct.position.y = 29.8;
  upperOct.castShadow = true;
  const topCrown = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 1.1, 8), mats.marbleWhite);
  topCrown.position.y = 37.8;
  psGroup.add(lowerOct, midCornice, upperOct, topCrown);

  // 8 octagonal parapet merlons around the summit of Psephinus Tower
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.7, 1.3), mats.dressedLimestone);
    merlon.position.set(Math.cos(ang) * 9.3, 39.2, Math.sin(ang) * 9.3);
    merlon.rotation.y = -ang + Math.PI / 2;
    merlon.castShadow = true;
    psGroup.add(merlon);
  }
  group.add(psGroup);

  return group;
}
