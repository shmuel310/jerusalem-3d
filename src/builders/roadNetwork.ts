import * as THREE from 'three';
import { latLonToXZ, SITE_GPS } from '../core/geo';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY } from '../core/terrain';

interface RoadRibbonSpec {
  name: string;
  width: number;
  withCurbs: boolean;
  points: Array<[number, number]>;
}

/**
 * Builds a terrain-conforming stone-paved road ribbon with raised curbstones
 * draped cleanly onto the real 1st-century Jerusalem DEM heightmap.
 */
function createDrapedRoadRibbon(
  spec: RoadRibbonSpec,
  mats: MuseumMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  g.name = spec.name;

  // Resample polyline to ~9m steps for smooth terrain draping
  const sampled: Array<[number, number]> = [];
  for (let i = 0; i < spec.points.length - 1; i++) {
    const [x0, z0] = spec.points[i];
    const [x1, z1] = spec.points[i + 1];
    const segLen = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(1, Math.ceil(segLen / 9));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      sampled.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]);
    }
  }
  sampled.push(spec.points[spec.points.length - 1]);

  const n = sampled.length;
  if (n < 2) return g;

  const halfW = spec.width / 2;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const curbPositions: number[] = [];
  const curbUvs: number[] = [];
  const curbIndices: number[] = [];

  let accumDist = 0;
  for (let i = 0; i < n; i++) {
    const [cx, cz] = sampled[i];
    if (i > 0) {
      accumDist += Math.hypot(cx - sampled[i - 1][0], cz - sampled[i - 1][1]);
    }
    const prev = sampled[Math.max(0, i - 1)];
    const next = sampled[Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0];
    let tz = next[1] - prev[1];
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    // Perpendicular right vector
    const nx = -tz;
    const nz = tx;

    const lx = cx - nx * halfW;
    const lz = cz - nz * halfW;
    const rx = cx + nx * halfW;
    const rz = cz + nz * halfW;

    const ly = getTerrainY(lx, lz) + 0.34;
    const ry = getTerrainY(rx, rz) + 0.34;

    positions.push(lx, ly, lz, rx, ry, rz);
    uvs.push(0, accumDist / 12, spec.width / 12, accumDist / 12);

    if (i < n - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }

    if (spec.withCurbs) {
      const curbOut = halfW + 0.65;
      const clx = cx - nx * curbOut;
      const clz = cz - nz * curbOut;
      const crx = cx + nx * curbOut;
      const crz = cz + nz * curbOut;

      const cly = getTerrainY(clx, clz) + 0.56;
      const cry = getTerrainY(crx, crz) + 0.56;

      // Left curb strip (2 verts) + Right curb strip (2 verts)
      curbPositions.push(lx, ly + 0.24, lz, clx, cly, clz, rx, ry + 0.24, rz, crx, cry, crz);
      curbUvs.push(0, accumDist / 6, 1, accumDist / 6, 0, accumDist / 6, 1, accumDist / 6);

      if (i < n - 1) {
        const cb = i * 4;
        // Left curb quad
        curbIndices.push(cb, cb + 4, cb + 1, cb + 1, cb + 4, cb + 5);
        // Right curb quad
        curbIndices.push(cb + 2, cb + 3, cb + 6, cb + 3, cb + 7, cb + 6);
      }
    }
  }

  const roadGeom = new THREE.BufferGeometry();
  roadGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeom.setIndex(indices);
  roadGeom.computeVertexNormals();

  const roadMesh = new THREE.Mesh(roadGeom, mats.roadPaving);
  roadMesh.receiveShadow = true;
  g.add(roadMesh);

  if (spec.withCurbs && curbIndices.length > 0) {
    const curbGeom = new THREE.BufferGeometry();
    curbGeom.setAttribute('position', new THREE.Float32BufferAttribute(curbPositions, 3));
    curbGeom.setAttribute('uv', new THREE.Float32BufferAttribute(curbUvs, 2));
    curbGeom.setIndex(curbIndices);
    curbGeom.computeVertexNormals();

    const curbMesh = new THREE.Mesh(curbGeom, mats.curbStone);
    curbMesh.castShadow = true;
    curbMesh.receiveShadow = true;
    g.add(curbMesh);
  }

  return g;
}

/**
 * Builds the georeferenced 1st-century Jerusalem paved street & regional approach network:
 *  - Tyropoeon Valley Herodian Pilgrim Road (Pool of Siloam -> Robinson's Arch -> Western Wall)
 *  - Upper City East-West Decumanus (Herod's Palace -> Wilson's Arch bridge)
 *  - Upper City North-South Cardo Ridge Road (Agora -> Hasmonean Palace -> Caiaphas)
 *  - Ophel Southern Steps Approach
 *  - Kidron Valley Road & Mount of Olives Ascent past Gethsemane
 *  - Western / Golgotha & Northern Approach Roads
 */
export function buildRoadNetworkGroup(mats: MuseumMaterialSet): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AncientJerusalemRoadNetwork';

  const pt = (gps: readonly [number, number]): [number, number] => latLonToXZ(gps[0], gps[1]);
  const sil = pt(SITE_GPS.poolOfSiloam);
  const herod = pt(SITE_GPS.herodsPalace);
  const hasm = pt(SITE_GPS.hasmoneanPalace);
  const cai = pt(SITE_GPS.houseOfCaiaphas);
  const ago = pt(SITE_GPS.upperMarketAgora);
  const gol = pt(SITE_GPS.golgotha);
  const geth = pt(SITE_GPS.gethsemane);
  const olives = pt(SITE_GPS.mountOfOlivesSummit);

  const roads: RoadRibbonSpec[] = [
    {
      name: 'TyropoeonPilgrimRoad',
      width: 9.2,
      withCurbs: true,
      points: [
        [sil[0] - 8, sil[1] - 32],
        [-92, 690],
        [-94, 540],
        [-98, 390],
        [-118, 255],
        [-124, 145],
        [-126, 20],
        [-130, -110],
        [-142, -235],
      ],
    },
    {
      name: 'UpperCityDecumanus',
      width: 8.6,
      withCurbs: true,
      points: [
        [herod[0] - 120, herod[1] + 5],
        [herod[0] + 62, herod[1] + 10],
        [hasm[0] - 38, hasm[1] + 35],
        [-180, 140],
        [-124, 145],
      ],
    },
    {
      name: 'UpperCityCardoRidge',
      width: 7.4,
      withCurbs: true,
      points: [
        [-310, -20],
        [hasm[0] - 22, hasm[1] + 28],
        [ago[0] + 34, ago[1] + 10],
        [cai[0] + 32, cai[1] - 12],
        [cai[0] + 10, cai[1] + 135],
      ],
    },
    {
      name: 'OphelSouthernApproach',
      width: 8.2,
      withCurbs: true,
      points: [
        [sil[0] + 15, sil[1] - 40],
        [15, 620],
        [24, 465],
        [18, 345],
        [14, 286],
      ],
    },
    {
      name: 'KidronValleyRoad',
      width: 7.2,
      withCurbs: false,
      points: [
        [275, -520],
        [270, -240],
        [262, -20],
        [258, 210],
        [245, 470],
        [210, 760],
        [170, 980],
      ],
    },
    {
      name: 'MountOfOlivesAscent',
      width: 6.4,
      withCurbs: false,
      points: [
        [262, -20],
        [geth[0] - 10, geth[1] + 25],
        [geth[0] + 90, geth[1] + 55],
        [olives[0] - 30, olives[1] + 30],
        [olives[0] + 180, olives[1] + 95],
      ],
    },
    {
      name: 'WesternApproachGolgotha',
      width: 7.4,
      withCurbs: false,
      points: [
        [-950, -260],
        [gol[0] - 42, gol[1] - 34],
        [-355, -105],
        [-255, -45],
      ],
    },
    {
      name: 'NorthernDamascusApproach',
      width: 7.6,
      withCurbs: false,
      points: [
        [-210, -960],
        [-195, -620],
        [-180, -390],
        [-142, -235],
      ],
    },
  ];

  for (const spec of roads) {
    group.add(createDrapedRoadRibbon(spec, mats));
  }

  return group;
}
