import * as THREE from 'three';
import { MuseumMaterialSet } from '../core/materials';
import { sampleFootprintStats } from '../core/terrain';

/**
 * Reusable classical & Herodian 3D architectural geometry kit.
 * Provides profiled Corinthian columns (Attic base + entasis shaft + flared capital),
 * zero-sinking terraced ashlar retaining podiums, arched portals with voussoirs,
 * battlement merlon rows, individual-tread staircases, and classical entablatures.
 */

/**
 * Creates a profiled classical Corinthian column BufferGeometry via LatheGeometry
 * (Attic base plinth + torus/scotia moldings + entasis shaft + astragal + flared capital + abacus).
 * Centered vertically around y = 0 from -height/2 to +height/2 for direct InstancedMesh use.
 */
export function createCorinthianColumnGeometry(
  radiusBottom: number,
  radiusTop: number,
  height: number,
  radialSegments = 14,
): THREE.BufferGeometry {
  const halfH = height / 2;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -halfH),
    new THREE.Vector2(radiusBottom * 1.38, -halfH),
    new THREE.Vector2(radiusBottom * 1.38, -halfH + height * 0.045),
    new THREE.Vector2(radiusBottom * 1.24, -halfH + height * 0.06),
    new THREE.Vector2(radiusBottom * 1.12, -halfH + height * 0.08),
    new THREE.Vector2(radiusBottom * 1.22, -halfH + height * 0.095),
    new THREE.Vector2(radiusBottom * 1.0, -halfH + height * 0.115),
    // Subtle classical entasis curve along shaft
    new THREE.Vector2(radiusBottom * 0.99, -halfH + height * 0.35),
    new THREE.Vector2(radiusBottom * 0.94, -halfH + height * 0.62),
    new THREE.Vector2(radiusTop * 1.0, -halfH + height * 0.855),
    // Astragal ring
    new THREE.Vector2(radiusTop * 1.12, -halfH + height * 0.87),
    new THREE.Vector2(radiusTop * 1.04, -halfH + height * 0.885),
    // Corinthian bell & acanthus flare
    new THREE.Vector2(radiusTop * 1.32, -halfH + height * 0.93),
    new THREE.Vector2(radiusTop * 1.52, -halfH + height * 0.965),
    // Abacus slab
    new THREE.Vector2(radiusTop * 1.56, -halfH + height * 0.975),
    new THREE.Vector2(radiusTop * 1.56, halfH),
    new THREE.Vector2(0.01, halfH),
  ];

  const geom = new THREE.LatheGeometry(pts, radialSegments);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a grounded Herodian ashlar retaining podium that mathematically prevents
 * any building from sinking into sloped hillsides OR floating on the downhill side.
 *
 * Returns the podium group and the guaranteed clear `floorY` (strictly >= max terrain Y).
 */
export function createRetainingPodium(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  mats: MuseumMaterialSet,
  opts: {
    rotationY?: number;
    padClearance?: number;
    skirtDepth?: number;
    withParapetCoping?: boolean;
    name?: string;
  } = {},
): {
  podiumGroup: THREE.Group;
  floorY: number;
  minY: number;
  maxY: number;
} {
  const rotY = opts.rotationY ?? 0;
  const clearance = opts.padClearance ?? 1.2;
  const skirt = opts.skirtDepth ?? 4.5;
  const stats = sampleFootprintStats(cx, cz, width + 4, depth + 4, rotY, 5);

  const floorY = stats.maxY + clearance;
  const baseY = stats.minY - skirt;
  const podiumH = Math.max(2.5, floorY - baseY);

  const podiumGroup = new THREE.Group();
  podiumGroup.name = opts.name ?? 'RetainingPodium';
  podiumGroup.position.set(cx, 0, cz);
  podiumGroup.rotation.y = rotY;

  // Main battered stone retaining substructure
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(width + 2.4, podiumH, depth + 2.4),
    mats.terraceStone,
  );
  core.position.y = baseY + podiumH / 2;
  core.castShadow = true;
  core.receiveShadow = true;
  podiumGroup.add(core);

  // Upper paved terrace slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.2, 0.65, depth + 1.2),
    mats.esplanadePaving,
  );
  slab.position.y = floorY - 0.15;
  slab.receiveShadow = true;
  podiumGroup.add(slab);

  // Optional bevelled coping cornice around terrace edge
  if (opts.withParapetCoping !== false) {
    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(width + 3.2, 0.8, depth + 3.2),
      mats.dressedLimestone,
    );
    coping.position.y = floorY - 0.65;
    coping.castShadow = true;
    coping.receiveShadow = true;
    podiumGroup.add(coping);
  }

  return { podiumGroup, floorY, minY: stats.minY, maxY: stats.maxY };
}

/**
 * Builds an articulated monumental arched portal with stone jamb piers,
 * recessed dark doorway, bronze double doors (optional), and stone cornice lintel.
 */
export function createMonumentalPortal(
  width: number,
  height: number,
  depth: number,
  mats: MuseumMaterialSet,
  opts: { withBronzeDoors?: boolean; withPediment?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  const jambW = Math.max(1.2, width * 0.16);
  const openW = width - jambW * 2;
  const openH = height * 0.72;

  // Left & Right jamb piers
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(jambW, height, depth),
      mats.dressedLimestone,
    );
    jamb.position.set(side * (width / 2 - jambW / 2), height / 2, 0);
    jamb.castShadow = true;
    jamb.receiveShadow = true;
    g.add(jamb);
  }

  // Lintel & projecting cornice
  const lintelH = height - openH;
  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(width + 1.2, lintelH, depth + 0.6),
    mats.dressedLimestone,
  );
  lintel.position.set(0, openH + lintelH / 2, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  g.add(lintel);

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(width + 2.4, 0.85, depth + 1.4),
    mats.marbleWhite,
  );
  cornice.position.set(0, height + 0.42, 0);
  cornice.castShadow = true;
  g.add(cornice);

  // Recessed shadow opening
  const recess = new THREE.Mesh(
    new THREE.BoxGeometry(openW, openH, depth * 0.72),
    mats.darkRecess,
  );
  recess.position.set(0, openH / 2, 0);
  g.add(recess);

  // Optional paneled Corinthian bronze double doors
  if (opts.withBronzeDoors) {
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(openW * 0.47, openH * 0.96, depth * 0.35),
        mats.corinthianBronze,
      );
      leaf.position.set(side * (openW * 0.245), openH * 0.48, depth * 0.2);
      leaf.castShadow = true;
      g.add(leaf);
    }
  }

  // Optional triangular pediment crown
  if (opts.withPediment) {
    const pedShape = new THREE.Shape();
    pedShape.moveTo(-(width + 2.2) / 2, 0);
    pedShape.lineTo((width + 2.2) / 2, 0);
    pedShape.lineTo(0, height * 0.22);
    pedShape.closePath();
    const pedGeom = new THREE.ExtrudeGeometry(pedShape, { depth: depth + 0.8, bevelEnabled: false });
    pedGeom.translate(0, 0, -(depth + 0.8) / 2);
    const ped = new THREE.Mesh(pedGeom, mats.marbleWhite);
    ped.position.set(0, height + 0.85, 0);
    ped.castShadow = true;
    g.add(ped);
  }

  return g;
}

/**
 * Builds a real individual-tread monumental stone staircase with side cheek parapets.
 * Ascends along -Z (start at z = +run/2 at y = 0, top at z = -run/2 at y = rise).
 */
export function createSteppedStaircase(
  width: number,
  rise: number,
  run: number,
  stepCount: number,
  mats: MuseumMaterialSet,
  materialOverride?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const mat = materialOverride ?? mats.dressedLimestone;
  const n = Math.max(3, stepCount);
  const stepRise = rise / n;
  const stepRun = run / n;

  // Solid stepped blocks from bottom up so there are no gaps underneath
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * stepRise;
    const z = run / 2 - (i + 0.5) * stepRun;
    const tread = new THREE.Mesh(
      new THREE.BoxGeometry(width, h, stepRun + 0.15),
      mat,
    );
    tread.position.set(0, h / 2, z);
    tread.castShadow = true;
    tread.receiveShadow = true;
    g.add(tread);
  }

  // Side cheek parapet walls
  const cheekW = Math.min(2.2, width * 0.06);
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(cheekW, rise + 1.2, run),
      mats.dressedLimestone,
    );
    cheek.position.set(side * (width / 2 + cheekW / 2), (rise + 1.2) / 2, 0);
    cheek.castShadow = true;
    cheek.receiveShadow = true;
    g.add(cheek);
  }

  return g;
}

/**
 * Adds a row of battlement merlons along the X axis (centered at x=0, resting at y=0).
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
): void {
  const count = Math.max(2, Math.floor(length / spacing));
  const merlonW = spacing * 0.52;
  const geom = new THREE.BoxGeometry(merlonW, merlonH, thickness);
  const inst = new THREE.InstancedMesh(geom, mats.dressedLimestone, count);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = -length / 2 + ((i + 0.5) / count) * length;
    dummy.position.set(x, y + merlonH / 2, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}

/**
 * Adds a row of battlement merlons along the Z axis (centered at z=0, resting at y=0).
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
): void {
  const count = Math.max(2, Math.floor(length / spacing));
  const merlonD = spacing * 0.52;
  const geom = new THREE.BoxGeometry(thickness, merlonH, merlonD);
  const inst = new THREE.InstancedMesh(geom, mats.dressedLimestone, count);
  inst.castShadow = true;
  inst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const z = -length / 2 + ((i + 0.5) / count) * length;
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
): void {
  if (count <= 0) return;
  const geom = new THREE.BoxGeometry(winW, winH, 0.6);
  const inst = new THREE.InstancedMesh(geom, mats.darkRecess, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = -spanLength / 2 + ((i + 0.5) / count) * spanLength;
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
): void {
  if (count <= 0) return;
  const geom = new THREE.BoxGeometry(0.6, winH, winW);
  const inst = new THREE.InstancedMesh(geom, mats.darkRecess, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const z = -spanLength / 2 + ((i + 0.5) / count) * spanLength;
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
}
