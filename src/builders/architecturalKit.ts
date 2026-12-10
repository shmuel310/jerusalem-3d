import * as THREE from 'three';
import { MuseumMaterialSet } from '../core/materials';
import { getTerrainY, sampleFootprintStats } from '../core/terrain';

/**
 * Shared Museum-Grade Architectural Geometry Kit
 * Produces profiled Corinthian columns, zero-sinking retaining podiums,
 * pedimented monumental portals, stepped staircases, and crenellated battlements.
 */

const columnGeomCache = new Map<string, THREE.BufferGeometry>();

/**
 * Generates a profiled Corinthian column with Attic base (torus-scotia-torus),
 * subtly entasis-tapered shaft, astragal collar, bell capital, and square abacus.
 */
export function createCorinthianColumnGeometry(
  baseRadius: number,
  topRadius: number,
  height: number,
  radialSegments = 12,
): THREE.BufferGeometry {
  const key = `${baseRadius.toFixed(3)}_${topRadius.toFixed(3)}_${height.toFixed(3)}_${radialSegments}`;
  const cached = columnGeomCache.get(key);
  if (cached) return cached;

  const halfH = height / 2;
  const pts: THREE.Vector2[] = [
    // Square-ish plinth / lower torus
    new THREE.Vector2(0, -halfH),
    new THREE.Vector2(baseRadius * 1.42, -halfH),
    new THREE.Vector2(baseRadius * 1.42, -halfH + height * 0.035),
    new THREE.Vector2(baseRadius * 1.25, -halfH + height * 0.055),
    new THREE.Vector2(baseRadius * 1.05, -halfH + height * 0.075),
    // Entasis-curved column shaft
    new THREE.Vector2(baseRadius, -halfH + height * 0.085),
    new THREE.Vector2((baseRadius + topRadius) * 0.51, 0),
    new THREE.Vector2(topRadius, halfH - height * 0.13),
    // Astragal necking ring
    new THREE.Vector2(topRadius * 1.15, halfH - height * 0.115),
    new THREE.Vector2(topRadius * 0.98, halfH - height * 0.1),
    // Flaring Corinthian acanthus bell capital
    new THREE.Vector2(topRadius * 1.32, halfH - height * 0.035),
    new THREE.Vector2(topRadius * 1.46, halfH - height * 0.025),
    new THREE.Vector2(topRadius * 1.46, halfH),
    new THREE.Vector2(0, halfH),
  ];

  const geom = new THREE.LatheGeometry(pts, radialSegments);
  geom.computeVertexNormals();
  columnGeomCache.set(key, geom);
  return geom;
}

/**
 * Builds a terrain-conforming Herodian ashlar retaining podium around (cx, cz)
 * so NO building ever sinks into an uphill slope or floats over a downhill slope.
 * Returns `{ podiumGroup, floorY }` where `floorY` is the clean level terrace top.
 */
export function createRetainingPodium(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  mats: MuseumMaterialSet,
  opts?: {
    rotationY?: number;
    padClearance?: number;
    skirtDepth?: number;
    withParapetCoping?: boolean;
    name?: string;
  },
): { podiumGroup: THREE.Group; floorY: number } {
  const rotY = opts?.rotationY ?? 0;
  const padClearance = opts?.padClearance ?? 0.9;
  const skirtDepth = opts?.skirtDepth ?? 4.5;
  const stats = sampleFootprintStats(cx, cz, width, depth, rotY, 4);

  const floorY = stats.maxY + padClearance;
  const baseY = stats.minY - skirtDepth;
  const totalH = Math.max(2.0, floorY - baseY);

  const podiumGroup = new THREE.Group();
  podiumGroup.name = opts?.name ?? 'RetainingPodium';
  podiumGroup.position.set(cx, 0, cz);
  podiumGroup.rotation.y = rotY;

  // Main dressed ashlar retaining substructure
  const wallMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, totalH, depth),
    mats.ashlarWall,
  );
  wallMesh.position.y = baseY + totalH / 2;
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  podiumGroup.add(wallMesh);

  // Crisp dressed limestone terrace paving slab on top
  const capSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.5, 0.45, depth + 0.5),
    mats.dressedLimestone,
  );
  capSlab.position.y = floorY - 0.15;
  capSlab.receiveShadow = true;
  podiumGroup.add(capSlab);

  if (opts?.withParapetCoping) {
    const copingH = 0.65;
    const copingT = 0.55;
    const addCoping = (w: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, copingH, d), mats.dressedLimestone);
      m.position.set(x, floorY + copingH / 2, z);
      m.castShadow = true;
      podiumGroup.add(m);
    };
    addCoping(width + 0.4, copingT, 0, -depth / 2 + copingT / 2);
    addCoping(width + 0.4, copingT, 0, depth / 2 - copingT / 2);
    addCoping(copingT, depth, -width / 2 + copingT / 2, 0);
    addCoping(copingT, depth, width / 2 - copingT / 2, 0);
  }

  return { podiumGroup, floorY };
}

/**
 * Builds an articulated classical monumental portal with flanking jambs,
 * dark recessed doorway, optional bronze/gilded doors, entablature cornice,
 * and optional triangular classical pediment.
 * Origin is at ground center (y = 0 at threshold).
 */
export function createMonumentalPortal(
  width: number,
  height: number,
  depth: number,
  mats: MuseumMaterialSet,
  opts?: {
    withPediment?: boolean;
    withBronzeDoors?: boolean;
    gildedTrim?: boolean;
    name?: string;
  },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts?.name ?? 'MonumentalPortal';

  const jambW = Math.max(1.2, width * 0.22);
  const openingW = width - jambW * 2;
  const openingH = height * 0.72;
  const jambH = height * 0.84;

  // Flanking ashlar jamb piers
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(jambW, jambH, depth),
      mats.dressedLimestone,
    );
    jamb.position.set(side * (openingW / 2 + jambW / 2), jambH / 2, 0);
    jamb.castShadow = true;
    jamb.receiveShadow = true;
    g.add(jamb);
  }

  // Deep dark doorway recess
  const recess = new THREE.Mesh(
    new THREE.BoxGeometry(openingW + 0.2, openingH, depth * 0.75),
    mats.darkRecess,
  );
  recess.position.set(0, openingH / 2, 0);
  g.add(recess);

  // Optional recessed gilded / bronze monumental doors
  if (opts?.withBronzeDoors) {
    const doorMat = opts.gildedTrim ? mats.gildedGold : mats.corinthianBronze;
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(openingW * 0.45, openingH * 0.94, 0.35),
        doorMat,
      );
      leaf.position.set(side * (openingW * 0.24), openingH * 0.47, depth * 0.24);
      leaf.castShadow = true;
      g.add(leaf);
    }
  }

  // Heavy classical lintel & projecting entablature cornice
  const lintelH = height - jambH;
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.8, lintelH, depth + 0.6),
    opts?.gildedTrim ? mats.marbleWhite : mats.dressedLimestone,
  );
  lintel.position.set(0, jambH + lintelH / 2, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  g.add(lintel);

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.6, 0.55, depth + 1.3),
    mats.marbleWhite,
  );
  cornice.position.set(0, height + 0.25, 0);
  cornice.castShadow = true;
  g.add(cornice);

  // Optional classical triangular pediment
  if (opts?.withPediment) {
    const pedW = width + 1.4;
    const pedH = Math.min(3.8, width * 0.26);
    const shape = new THREE.Shape();
    shape.moveTo(-pedW / 2, 0);
    shape.lineTo(pedW / 2, 0);
    shape.lineTo(0, pedH);
    shape.closePath();

    const pedGeom = new THREE.ExtrudeGeometry(shape, {
      depth: depth + 0.8,
      bevelEnabled: false,
    });
    pedGeom.translate(0, 0, -(depth + 0.8) / 2);
    const ped = new THREE.Mesh(pedGeom, mats.marbleWhite);
    ped.position.set(0, height + 0.5, 0);
    ped.castShadow = true;
    g.add(ped);
  }

  return g;
}

/**
 * Creates a stepped monumental staircase ascending along -Z (from +Z base to -Z top).
 */
export function createSteppedStaircase(
  width: number,
  rise: number,
  run: number,
  steps: number,
  mats: MuseumMaterialSet,
  stepMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const m = stepMat ?? mats.dressedLimestone;
  const stepH = rise / steps;
  const stepD = run / steps;

  for (let i = 0; i < steps; i++) {
    const h = (i + 1) * stepH;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, h, stepD + 0.15), m);
    mesh.position.set(0, h / 2, run / 2 - (i + 0.5) * stepD);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }

  // Flanking stone cheek walls
  const cheekW = Math.min(1.4, width * 0.08);
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(cheekW, rise + 1.2, run),
      mats.ashlarWall,
    );
    cheek.position.set(side * (width / 2 + cheekW / 2), (rise + 1.2) / 2, 0);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    g.add(cheek);
  }

  return g;
}

/**
 * Adds a row of battlement merlons along the X axis (centered at centerX, resting at y).
 */
export function addMerlonRowX(
  parent: THREE.Group,
  length: number,
  thickness: number,
  y: number,
  z: number,
  mats: MuseumMaterialSet,
  spacing = 3.2,
  merlonH = 1.45,
  centerX = 0,
): void {
  const count = Math.max(2, Math.floor(length / spacing));
  const merlonW = spacing * 0.52;
  const geom = new THREE.BoxGeometry(merlonW, merlonH, thickness);
  const inst = new THREE.InstancedMesh(geom, mats.dressedLimestone, count);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = centerX - length / 2 + ((i + 0.5) / count) * length;
    dummy.position.set(x, y + merlonH / 2, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}

/**
 * Adds a row of battlement merlons along the Z axis (centered at centerZ, resting at y).
 */
export function addMerlonRowZ(
  parent: THREE.Group,
  length: number,
  thickness: number,
  x: number,
  y: number,
  mats: MuseumMaterialSet,
  spacing = 3.2,
  merlonH = 1.45,
  centerZ = 0,
): void {
  const count = Math.max(2, Math.floor(length / spacing));
  const merlonD = spacing * 0.52;
  const geom = new THREE.BoxGeometry(thickness, merlonH, merlonD);
  const inst = new THREE.InstancedMesh(geom, mats.dressedLimestone, count);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const z = centerZ - length / 2 + ((i + 0.5) / count) * length;
    dummy.position.set(x, y + merlonH / 2, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}

/**
 * Adds recessed dark window slit rows along a building face for photographic architectural scale.
 */
export function addWindowRowX(
  parent: THREE.Group,
  spanLength: number,
  count: number,
  winW: number,
  winH: number,
  y: number,
  z: number,
  mats: MuseumMaterialSet,
  centerX = 0,
): void {
  if (count <= 0) return;
  const geom = new THREE.BoxGeometry(winW, winH, 0.6);
  const inst = new THREE.InstancedMesh(geom, mats.darkRecess, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = centerX - spanLength / 2 + ((i + 0.5) / count) * spanLength;
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}

export function addWindowRowZ(
  parent: THREE.Group,
  spanLength: number,
  count: number,
  winW: number,
  winH: number,
  x: number,
  y: number,
  mats: MuseumMaterialSet,
  centerZ = 0,
): void {
  if (count <= 0) return;
  const geom = new THREE.BoxGeometry(0.6, winH, winW);
  const inst = new THREE.InstancedMesh(geom, mats.darkRecess, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const z = centerZ - spanLength / 2 + ((i + 0.5) / count) * spanLength;
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}
