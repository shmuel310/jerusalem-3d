import * as THREE from 'three';
import { MuseumMaterialSet } from '../core/materials';
import { sampleFootprintStats } from '../core/terrain';
import { createRetainingPodium } from './architecturalKit';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Creates a chamfered/beveled Herodian ashlar block (drafted margins + worn edges)
 * centered at origin, unit width=1, height=1, depth=1.
 */
function createBeveledAshlarBlockGeometry(): THREE.BufferGeometry {
  const w = 0.94;
  const h = 0.92;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.88,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geom.translate(0, 0, -0.44);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a worn stone step slab with rounded/beveled front nosing for close-up realism.
 */
function createWornStepSlabGeometry(width: number, height: number, depth: number): THREE.BufferGeometry {
  const bevel = Math.min(0.055, height * 0.16, depth * 0.14);
  const w = Math.max(0.2, width - bevel * 2);
  const h = Math.max(0.1, height - bevel * 2);
  const d = Math.max(0.15, depth - bevel * 2);

  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geom.translate(0, 0, -d / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds an articulated Herodian arched doorway (Double Gate / Triple Gate bay)
 * with individual ashlar jamb courses, semicircular voussoir arch, carved cornice,
 * stepped threshold, deep vaulted vestibule, and studded bronze doors.
 */
function createDetailedHerodianGateBay(
  width: number,
  height: number,
  depth: number,
  mats: MuseumMaterialSet,
): THREE.Group {
  const g = new THREE.Group();
  const jambW = Math.max(1.2, width * 0.2);
  const openW = width - jambW * 2;
  const openH = height * 0.68;
  const springY = openH * 0.72;
  const archR = openW / 2;

  // Stepped stone threshold with worn bevel
  const threshold = new THREE.Mesh(
    createWornStepSlabGeometry(width + 0.9, 0.42, depth + 1.2),
    mats.wornStepStone,
  );
  threshold.position.set(0, 0.21, 0.25);
  threshold.castShadow = true;
  threshold.receiveShadow = true;
  g.add(threshold);

  // Stacked ashlar jamb courses on both sides
  const courseCount = 6;
  const courseH = (height * 0.84) / courseCount;
  const blockGeom = createBeveledAshlarBlockGeometry();
  for (const side of [-1, 1]) {
    for (let c = 0; c < courseCount; c++) {
      const bw = jambW * (c % 2 === 0 ? 1.04 : 0.96);
      const block = new THREE.Mesh(blockGeom, mats.dressedLimestone);
      block.scale.set(bw, courseH * 0.98, depth);
      block.position.set(
        side * (openW / 2 + jambW / 2),
        0.42 + (c + 0.5) * courseH,
        0,
      );
      block.castShadow = true;
      block.receiveShadow = true;
      g.add(block);
    }
  }

  // Semicircular stone voussoir relieving arch (9 individual wedge blocks)
  const voussoirCount = 9;
  for (let i = 0; i < voussoirCount; i++) {
    const t = (i + 0.5) / voussoirCount;
    const ang = Math.PI - t * Math.PI;
    const vx = Math.cos(ang) * (archR + 0.42);
    const vy = springY + Math.sin(ang) * (archR + 0.42);
    const vBlock = new THREE.Mesh(blockGeom, mats.dressedLimestone);
    vBlock.scale.set(0.85, 0.95, depth * 0.92);
    vBlock.position.set(vx, vy, 0.28);
    vBlock.rotation.z = ang - Math.PI / 2;
    vBlock.castShadow = true;
    vBlock.receiveShadow = true;
    g.add(vBlock);
  }

  // Massive monolithic Herodian lintel + dentil frieze + projecting classical cornice
  const lintelY = height * 0.86;
  const lintel = new THREE.Mesh(
    createWornStepSlabGeometry(width + 1.0, height * 0.14, depth + 0.7),
    mats.dressedLimestone,
  );
  lintel.position.set(0, lintelY, 0.12);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  g.add(lintel);

  const cornice = new THREE.Mesh(
    createWornStepSlabGeometry(width + 1.8, 0.58, depth + 1.45),
    mats.marbleWhite,
  );
  cornice.position.set(0, lintelY + height * 0.07 + 0.34, 0.28);
  cornice.castShadow = true;
  cornice.receiveShadow = true;
  g.add(cornice);

  // Deep dark vaulted passage recess
  const recess = new THREE.Mesh(
    new THREE.BoxGeometry(openW + 0.15, openH + 0.5, depth * 0.8),
    mats.darkRecess,
  );
  recess.position.set(0, openH / 2 + 0.3, -0.35);
  g.add(recess);

  // Recessed paneled Corinthian bronze doors (slightly ajar for depth & shadow)
  for (const side of [-1, 1]) {
    const leafGroup = new THREE.Group();
    const leafW = openW * 0.45;
    const leafH = openH * 0.92;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, leafH, 0.28),
      mats.corinthianBronze,
    );
    leaf.position.set(side * (leafW * 0.5), leafH / 2 + 0.42, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    leafGroup.add(leaf);

    // Recessed bronze door molding bars
    for (const barY of [0.22, 0.52, 0.82]) {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(leafW * 0.84, 0.18, 0.36),
        mats.gildedGold,
      );
      bar.position.set(side * (leafW * 0.5), 0.42 + leafH * barY, 0.04);
      leafGroup.add(bar);
    }

    leafGroup.position.set(side * (openW * 0.48), 0, depth * 0.18);
    // Open doors slightly inward so light catches the bronze edge
    leafGroup.rotation.y = side * -0.28;
    g.add(leafGroup);
  }

  return g;
}

/**
 * Builds a monumental tall bronze courtyard lamp/torch standard
 * (inspired by Temple courtyard illumination & reference artwork).
 */
export function createBronzeTorchStandard(mats: MuseumMaterialSet, height = 10.5): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 1.15), mats.dressedLimestone);
  plinth.position.y = 0.375;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.26, height - 1.2, 10),
    mats.corinthianBronze,
  );
  shaft.position.y = 0.75 + (height - 1.2) / 2;
  shaft.castShadow = true;
  g.add(shaft);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.24, 0.55, 10),
    mats.gildedGold,
  );
  collar.position.y = height - 0.55;
  g.add(collar);

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.14), mats.corinthianBronze);
    arm.position.set(side * 0.65, height - 0.35, 0);
    g.add(arm);

    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.14, 0.34, 8),
      mats.corinthianBronze,
    );
    bowl.position.set(side * 1.15, height - 0.15, 0);
    g.add(bowl);

    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), mats.emberGlow);
    ember.position.set(side * 1.15, height + 0.04, 0);
    g.add(ember);
  }

  return g;
}

/**
 * Phase 1 Benchmark Scene: High-Detail Temple Mount Southern Steps,
 * Huldah Double & Triple Gates, Individual Bossed Ashlar Courses,
 * Alternating Wide/Narrow Worn Steps, Ophel Plaza, and Stepped Mikva'ot.
 */
export function buildSouthernStepsBenchmark(
  mats: MuseumMaterialSet,
  params: {
    sw: [number, number];
    se: [number, number];
    stoaCenterX: number;
    platformTopY: number;
  },
): THREE.Group {
  const { sw, se, stoaCenterX, platformTopY } = params;
  const group = new THREE.Group();
  group.name = 'SouthernStepsBenchmarkV3';
  const rand = seededRand(30301);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const wallZ = sw[1];
  const doubleGateX = stoaCenterX - 30;
  const tripleGateX = stoaCenterX + 68;
  const southStairTopY = platformTopY - 6.5;

  // 1. Individual Bossed Herodian Ashlar Courses across the Southern Retaining Wall facade
  // Creates true 3D beveled stone relief around the Double Gate & Triple Gate so walls never look flat.
  const blockGeom = createBeveledAshlarBlockGeometry();
  const wallStartX = sw[0] + 4;
  const wallEndX = se[0] - 4;
  const courseH = 1.25;
  const baseCourseY = southStairTopY - 12;
  const topCourseY = platformTopY + 14.2;
  const numCourses = Math.floor((topCourseY - baseCourseY) / courseH);

  const blockTransforms: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; shade: number }> = [];
  for (let row = 0; row < numCourses; row++) {
    const y = baseCourseY + (row + 0.5) * courseH;
    const stagger = (row % 2) * 1.65;
    let curX = wallStartX + stagger;
    while (curX < wallEndX - 2.0) {
      const bw = 2.4 + rand() * 2.1;
      const cx = curX + bw / 2;
      curX += bw + 0.04;

      // Leave openings clear for the Double Gate & Triple Gate arches
      const inDouble = Math.abs(cx - doubleGateX) < 13.5 && y < southStairTopY + 11.2 && y > southStairTopY - 1.5;
      const inTriple = Math.abs(cx - tripleGateX) < 12.2 && y < southStairTopY + 10.6 && y > southStairTopY - 1.5;
      if (inDouble || inTriple) continue;

      blockTransforms.push({
        x: cx,
        y,
        z: wallZ + 0.24 + (rand() - 0.5) * 0.08,
        sx: bw,
        sy: courseH * 0.96,
        sz: 0.42 + rand() * 0.08,
        shade: 0.88 + rand() * 0.22,
      });
    }
  }

  const ashlarInst = new THREE.InstancedMesh(blockGeom, mats.ashlarWall, blockTransforms.length);
  ashlarInst.castShadow = true;
  ashlarInst.receiveShadow = true;
  ashlarInst.name = 'SouthernWallIndividualAshlars';
  blockTransforms.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.scale.set(b.sx, b.sy, b.sz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ashlarInst.setMatrixAt(i, dummy.matrix);
    color.setRGB(0.96 * b.shade, 0.91 * b.shade, 0.81 * b.shade);
    ashlarInst.setColorAt(i, color);
  });
  ashlarInst.instanceMatrix.needsUpdate = true;
  if (ashlarInst.instanceColor) ashlarInst.instanceColor.needsUpdate = true;
  group.add(ashlarInst);

  // 2. Authentic Alternating Wide & Narrow Southern Monumental Steps (Double Gate)
  // Built from individual beveled stone slabs with subtle per-slab wear & color variation.
  const buildDetailedStaircase = (
    centerX: number,
    width: number,
    totalRun: number,
    stepCount: number,
    name: string,
  ): { baseY: number; topZ: number; bottomZ: number } => {
    const stairGroup = new THREE.Group();
    stairGroup.name = name;
    const stats = sampleFootprintStats(centerX, wallZ + totalRun * 0.55, width + 4, totalRun + 4, 0, 4);
    const baseY = stats.minY - 1.5;
    const rise = Math.max(6.2, southStairTopY - baseY);
    const stepH = rise / stepCount;

    // Alternating narrow (0.72x) and wide (1.35x) treads like the excavated Southern Steps
    const weights: number[] = [];
    for (let s = 0; s < stepCount; s++) {
      weights.push(s % 3 === 1 ? 1.48 : 0.78);
    }
    const weightSum = weights.reduce((a, b) => a + b, 0);

    // Solid stepped foundation core beneath the worn surface slabs
    const coreShape = new THREE.Shape();
    coreShape.moveTo(0, 0);
    coreShape.lineTo(totalRun, 0);
    coreShape.lineTo(totalRun, stepH);
    coreShape.lineTo(0, rise);
    coreShape.closePath();
    const coreGeom = new THREE.ExtrudeGeometry(coreShape, { depth: width, bevelEnabled: false });
    coreGeom.rotateY(-Math.PI / 2);
    coreGeom.translate(width / 2, 0, 0);
    const coreMesh = new THREE.Mesh(coreGeom, mats.ashlarWall);
    coreMesh.position.set(centerX, baseY, wallZ + 1.4);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    stairGroup.add(coreMesh);

    // Individual beveled stone tread slabs along each step
    const slabsPerStep = Math.max(6, Math.round(width / 3.4));
    const totalSlabs = stepCount * slabsPerStep;
    const slabUnitGeom = createWornStepSlabGeometry(1, 1, 1);
    const slabInst = new THREE.InstancedMesh(slabUnitGeom, mats.wornStepStone, totalSlabs);
    slabInst.castShadow = true;
    slabInst.receiveShadow = true;

    let idx = 0;
    let accumRun = 0;
    for (let s = 0; s < stepCount; s++) {
      const treadD = (weights[s] / weightSum) * totalRun;
      const yTop = baseY + (stepCount - s) * stepH;
      const zCenter = wallZ + 1.4 + accumRun + treadD * 0.5;
      accumRun += treadD;

      const slabW = width / slabsPerStep;
      for (let c = 0; c < slabsPerStep; c++) {
        const sx = centerX - width / 2 + (c + 0.5) * slabW;
        const wearDrop = (rand() - 0.5) * 0.035;
        dummy.position.set(sx, yTop - stepH * 0.5 + wearDrop, zCenter);
        dummy.scale.set(slabW * 0.985, stepH * 1.05, treadD + 0.14);
        dummy.rotation.set(0, 0, (rand() - 0.5) * 0.008);
        dummy.updateMatrix();
        slabInst.setMatrixAt(idx, dummy.matrix);

        const shade = 0.89 + rand() * 0.18;
        color.setRGB(0.95 * shade, 0.9 * shade, 0.8 * shade);
        slabInst.setColorAt(idx, color);
        idx++;
      }
    }
    slabInst.instanceMatrix.needsUpdate = true;
    if (slabInst.instanceColor) slabInst.instanceColor.needsUpdate = true;
    stairGroup.add(slabInst);

    // Flanking stepped ashlar cheek walls with profiled coping
    const cheekW = 1.65;
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(cheekW, rise + 1.35, totalRun + 0.8),
        mats.ashlarWall,
      );
      cheek.position.set(
        centerX + side * (width / 2 + cheekW / 2),
        baseY + (rise + 1.35) / 2,
        wallZ + 1.4 + totalRun / 2,
      );
      cheek.castShadow = true;
      cheek.receiveShadow = true;
      stairGroup.add(cheek);

      const coping = new THREE.Mesh(
        createWornStepSlabGeometry(cheekW + 0.35, 0.32, totalRun + 1.1),
        mats.dressedLimestone,
      );
      coping.position.set(
        centerX + side * (width / 2 + cheekW / 2),
        baseY + rise + 1.42,
        wallZ + 1.4 + totalRun / 2,
      );
      coping.castShadow = true;
      stairGroup.add(coping);
    }

    group.add(stairGroup);
    return { baseY, topZ: wallZ + 1.4, bottomZ: wallZ + 1.4 + totalRun };
  };

  buildDetailedStaircase(doubleGateX, 65.5, 29.0, 26, 'SouthernMonumentalStairs');
  buildDetailedStaircase(tripleGateX, 26.5, 30.0, 20, 'TripleGateStairs');

  // 3. Detailed Double Gate (Huldah West) & Triple Gate (Huldah East) Arched Portals
  for (const off of [-6.8, 6.8]) {
    const dgPortal = createDetailedHerodianGateBay(10.0, 11.8, 4.6, mats);
    dgPortal.position.set(doubleGateX + off, southStairTopY - 0.5, wallZ + 1.2);
    group.add(dgPortal);
  }
  for (const off of [-7.6, 0, 7.6]) {
    const tgPortal = createDetailedHerodianGateBay(6.6, 10.8, 4.6, mats);
    tgPortal.position.set(tripleGateX + off, southStairTopY - 0.5, wallZ + 1.2);
    group.add(tgPortal);
  }

  // 4. Flagstone Paved Southern Approach Plaza at the foot of the Double Gate Steps
  const plazaStats = sampleFootprintStats(doubleGateX, wallZ + 38, 76, 16, 0, 4);
  const plazaTopY = plazaStats.maxY + 0.45;
  const plazaH = Math.max(2.2, plazaTopY - (plazaStats.minY - 3.0));
  const plazaSlab = new THREE.Mesh(
    new THREE.BoxGeometry(76, plazaH, 16),
    mats.esplanadePaving,
  );
  plazaSlab.position.set(doubleGateX, plazaTopY - plazaH / 2, wallZ + 38);
  plazaSlab.receiveShadow = true;
  group.add(plazaSlab);

  // Bronze lamp standards flanking the Southern Steps plaza
  for (const lx of [doubleGateX - 31, doubleGateX - 10, doubleGateX + 10, doubleGateX + 31]) {
    const torch = createBronzeTorchStandard(mats, 9.2);
    torch.position.set(lx, plazaTopY, wallZ + 31.8);
    group.add(torch);
  }

  // 5. Ophel Public Building & Detailed Stepped Ritual Baths (Mikva'ot with central divider ridge)
  const ophelPubX = (doubleGateX + tripleGateX) / 2 + 4;
  const ophelPubZ = wallZ + 28;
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
    const { podiumGroup, floorY } = createRetainingPodium(mx, wallZ + 44, 13, 13, mats, {
      padClearance: 0.4,
      skirtDepth: 3.0,
      name: 'SouthernMikveh',
    });
    // Low stone curb rim around the immersion pool
    for (const [bx, bz, bw, bd] of [
      [0, -5.2, 11.4, 1.0],
      [0, 5.2, 11.4, 1.0],
      [-5.2, 0, 1.0, 9.4],
      [5.2, 0, 1.0, 9.4],
    ]) {
      const curb = new THREE.Mesh(
        createWornStepSlabGeometry(bw, 0.65, bd),
        mats.wornStepStone,
      );
      curb.position.set(bx, floorY + 0.32, bz);
      curb.castShadow = true;
      curb.receiveShadow = true;
      podiumGroup.add(curb);
    }
    // Descending immersion steps + authentic central purity divider ridge
    for (let st = 0; st < 4; st++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(8.8, 0.25, 1.1),
        mats.wornStepStone,
      );
      step.position.set(0, floorY + 0.12 - st * 0.16, -3.6 + st * 0.95);
      step.receiveShadow = true;
      podiumGroup.add(step);
    }
    const divider = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.52, 4.2),
      mats.dressedLimestone,
    );
    divider.position.set(0, floorY + 0.26, -2.0);
    divider.castShadow = true;
    podiumGroup.add(divider);

    const water = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.35, 9.4), mats.waterPool);
    water.position.set(0, floorY + 0.08, 0);
    podiumGroup.add(water);
    group.add(podiumGroup);
  }

  return group;
}
