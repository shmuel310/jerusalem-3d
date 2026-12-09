import * as THREE from 'three';
import {
  FIRST_WALL_NORTH_GPS,
  FIRST_WALL_SOUTH_GPS,
  latLonToXZ,
  SECOND_WALL_GPS,
  SITE_GPS,
} from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

/**
 * Pure Three.js builder for Jerusalem's First Wall and Second Wall in AD 30-33,
 * projected directly from verified WGS-84 archaeological coordinates (Notley pp. 28-33).
 *
 * Strictly EXCLUDES Agrippa I's Third Wall (AD 41-44) and places Golgotha outside
 * both the First and Second Walls while enclosing the Pool of Siloam inside the First Wall.
 */
export function buildCityWallsGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'FirstAndSecondWallsAD30';

  const buildWallPolyline = (
    name: string,
    gpsPoints: Array<[number, number]>,
    height: number,
    thickness: number,
    towerInterval = 95,
  ) => {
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

      const segCount = Math.max(1, Math.ceil(len / 28));
      for (let s = 0; s < segCount; s++) {
        const t = (s + 0.5) / segCount;
        const mx = x0 + dx * t;
        const mz = z0 + dz * t;
        const segLen = len / segCount;
        const y = getTerrainY(mx, mz);

        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(thickness, height + 14, segLen + 1.4),
          mats.ashlarWall,
        );
        mesh.position.set(mx, y + (height - 14) / 2, mz);
        mesh.rotation.y = angle;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        wGroup.add(mesh);
      }

      if (len >= towerInterval * 0.6) {
        const tx = (x0 + x1) / 2;
        const tz = (z0 + z1) / 2;
        const ty = getTerrainY(tx, tz);
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(thickness + 5.5, height + 18, thickness + 5.5),
          mats.ashlarWall,
        );
        tower.position.set(tx, ty + (height - 10) / 2, tz);
        tower.rotation.y = angle;
        tower.castShadow = true;
        tower.receiveShadow = true;
        wGroup.add(tower);
      }
    }
    group.add(wGroup);
  };

  buildWallPolyline('FirstWallNorthLine', FIRST_WALL_NORTH_GPS, 13.5, 4.6, 110);
  buildWallPolyline('FirstWallSouthLoop', FIRST_WALL_SOUTH_GPS, 13.5, 4.6, 120);
  buildWallPolyline('SecondWallAD30', SECOND_WALL_GPS, 12.0, 4.2, 90);

  // Gennath (Garden) Gate monumental portal in the First Wall
  const [gx, gz] = latLonToXZ(SITE_GPS.gennathGate[0], SITE_GPS.gennathGate[1]);
  const gy = getTerrainY(gx, gz);
  const gennathGate = new THREE.Mesh(new THREE.BoxGeometry(14, 17, 11), mats.dressedLimestone);
  gennathGate.position.set(gx, gy + 8.5, gz);
  gennathGate.name = 'GennathGate';
  gennathGate.castShadow = true;
  group.add(gennathGate);

  return group;
}
