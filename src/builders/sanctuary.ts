import * as THREE from 'three';
import { SANCTUARY, TEMPLE_MOUNT } from '../core/constants';
import { MuseumMaterialSet } from '../core/materials';
import {
  addMerlonRowX,
  addMerlonRowZ,
  addWindowRowX,
  addWindowRowZ,
  createCorinthianColumnGeometry,
  createMonumentalPortal,
  createSteppedStaircase,
} from './architecturalKit';

export interface SanctuaryBuildOptions {
  showRoofs: boolean;
}

/**
 * Museum-grade Three.js builder for Herod's Temple Sanctuary & Inner Sacred Precinct
 * styled after the Israel Museum 1:50 Holyland Model (Michael Avi-Yonah) and grounded in
 * Ritmeyer (pp. 26-30, 122-125), BAR ("What Did Herod's Temple Look Like?"), Josephus,
 * and Mishnah Middot 1:1-5:4.
 * Oriented facing East (+X) with Ritmeyer's 4.223-degree skew over es-Sakhra (0, 0).
 */
export function buildSanctuaryGroup(
  mats: MuseumMaterialSet,
  opts: SanctuaryBuildOptions,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HerodsTempleSanctuary';
  group.position.set(0, TEMPLE_MOUNT.esplanadeY + 0.1, 0);
  group.rotation.y = TEMPLE_MOUNT.sacredSquareSkewRad;

  const totalLen = SANCTUARY.innerCourtLength + SANCTUARY.courtOfWomenSize; // ~169 m E-W
  const courtW = SANCTUARY.innerCourtWidth; // ~70.9 m N-S
  const courtCenterX = 38;
  const courtY = 3.2;
  const wallH = 14.5;
  const wallT = 3.2;
  const dummy = new THREE.Object3D();

  // 1. Soreg (stone balustrade warning Gentiles) with clean low parapet & corner piers
  const soregW = SANCTUARY.innerCourtLength + 114;
  const soregD = courtW + 40;
  const soregCX = 40;
  const soregGroup = new THREE.Group();
  soregGroup.name = 'SoregBalustrade';

  const buildSoregRun = (len: number, x: number, z: number, alongX: boolean) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len : 0.75, 1.35, alongX ? 0.75 : len),
      mats.dressedLimestone,
    );
    rail.position.set(x, 0.68, z);
    rail.castShadow = true;
    rail.receiveShadow = true;
    soregGroup.add(rail);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len + 0.3 : 1.05, 0.24, alongX ? 1.05 : len + 0.3),
      mats.marbleWhite,
    );
    coping.position.set(x, 1.46, z);
    soregGroup.add(coping);

    const pierCount = Math.max(4, Math.floor(len / 24));
    for (let i = 0; i <= pierCount; i++) {
      const t = i / pierCount - 0.5;
      const px = alongX ? x + t * len : x;
      const pz = alongX ? z : z + t * len;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 1.3), mats.marbleWhite);
      pier.position.set(px, 1.0, pz);
      pier.castShadow = true;
      soregGroup.add(pier);
    }
  };
  buildSoregRun(soregW, soregCX, -soregD / 2, true);
  buildSoregRun(soregW, soregCX, soregD / 2, true);
  buildSoregRun(soregD, soregCX + soregW / 2, 0, false);
  buildSoregRun(soregD, soregCX - soregW / 2, 0, false);
  group.add(soregGroup);

  // 2. Stepped 12-Step Hel Terrace (4 crisp concentric limestone steps)
  const chelW = SANCTUARY.innerCourtLength + 92;
  const chelD = courtW + 26;
  for (let tier = 0; tier < 4; tier++) {
    const inset = tier * 2.0;
    const h = 0.8;
    const stepTier = new THREE.Mesh(
      new THREE.BoxGeometry(chelW - inset * 2, h, chelD - inset * 2),
      mats.dressedLimestone,
    );
    stepTier.position.set(39, tier * h + h / 2, 0);
    stepTier.receiveShadow = true;
    stepTier.castShadow = true;
    if (tier === 0) stepTier.name = 'HelTerrace';
    group.add(stepTier);
  }

  // Inner Court & Court of Women paved floor
  const innerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen - 2, 0.35, courtW - 2),
    mats.esplanadePaving,
  );
  innerFloor.position.set(courtCenterX, courtY + 0.18, 0);
  innerFloor.receiveShadow = true;
  group.add(innerFloor);

  // 3. Articulated Inner Court Enclosure Walls (flush pilasters, cornices & battlements)
  const addArticulatedWall = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    alongX: boolean,
  ) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.dressedLimestone);
    wall.position.set(x, y, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.7, 0.75, d + 0.7),
      mats.marbleWhite,
    );
    cornice.position.set(x, y + h / 2 + 0.38, z);
    cornice.castShadow = true;
    group.add(cornice);

    const span = alongX ? w : d;
    const wallThick = alongX ? d : w;
    const pCount = Math.max(4, Math.floor(span / 10));
    const pilGeom = new THREE.BoxGeometry(
      alongX ? 1.2 : wallThick + 0.8,
      h - 0.8,
      alongX ? wallThick + 0.8 : 1.2,
    );
    const pilInst = new THREE.InstancedMesh(pilGeom, mats.dressedLimestone, pCount);
    pilInst.castShadow = true;
    pilInst.receiveShadow = true;
    for (let i = 0; i < pCount; i++) {
      const off = -span / 2 + ((i + 0.5) / pCount) * span;
      dummy.position.set(alongX ? x + off : x, y, alongX ? z : z + off);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilInst.setMatrixAt(i, dummy.matrix);
    }
    pilInst.instanceMatrix.needsUpdate = true;
    group.add(pilInst);

    if (alongX) {
      addMerlonRowX(group, w - 2, d * 0.45, y + h / 2 + 0.75, z, mats, 3.4, 1.15, x);
    } else {
      addMerlonRowZ(group, d - 2, w * 0.45, x, y + h / 2 + 0.75, mats, 3.4, 1.15);
    }
  };

  addArticulatedWall(totalLen, wallH, wallT, courtCenterX, courtY + wallH / 2, -courtW / 2, true);
  addArticulatedWall(totalLen, wallH, wallT, courtCenterX, courtY + wallH / 2, courtW / 2, true);
  addArticulatedWall(wallT, wallH, courtW, courtCenterX - totalLen / 2, courtY + wallH / 2, 0, false);
  addArticulatedWall(wallT, wallH, courtW, courtCenterX + totalLen / 2, courtY + wallH / 2, 0, false);

  const nicanorX = courtCenterX + totalLen / 2 - SANCTUARY.courtOfWomenSize;
  addArticulatedWall(wallT, wallH + 1.5, courtW, nicanorX, courtY + (wallH + 1.5) / 2, 0, false);

  // 4. Six Majestic Crenelated Corner & Dividing Fortress Towers (Holyland Model)
  const addPrecinctTower = (tx: number, tz: number, th = 22.5, tw = 11.5) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, courtY, tz);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw), mats.dressedLimestone);
    shaft.position.y = th / 2;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    tGroup.add(shaft);

    const midBelt = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.9, 0.75, tw + 0.9), mats.marbleWhite);
    midBelt.position.y = th * 0.62;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(tw + 1.2, 0.85, tw + 1.2), mats.marbleWhite);
    crown.position.y = th + 0.42;
    crown.castShadow = true;
    tGroup.add(midBelt, crown);

    addWindowRowX(tGroup, tw * 0.6, 2, 0.85, 2.0, th * 0.8, tw / 2 + 0.25, mats);
    addWindowRowX(tGroup, tw * 0.6, 2, 0.85, 2.0, th * 0.8, -tw / 2 - 0.25, mats);
    addWindowRowZ(tGroup, tw * 0.6, 2, 0.85, 2.0, tw / 2 + 0.25, th * 0.8, mats);
    addWindowRowZ(tGroup, tw * 0.6, 2, 0.85, 2.0, -tw / 2 - 0.25, th * 0.8, mats);

    addMerlonRowX(tGroup, tw - 0.8, 1.0, th + 0.85, tw / 2 - 0.5, mats, 2.6, 1.2);
    addMerlonRowX(tGroup, tw - 0.8, 1.0, th + 0.85, -tw / 2 + 0.5, mats, 2.6, 1.2);
    addMerlonRowZ(tGroup, tw - 0.8, 1.0, tw / 2 - 0.5, th + 0.85, mats, 2.6, 1.2);
    addMerlonRowZ(tGroup, tw - 0.8, 1.0, -tw / 2 + 0.5, th + 0.85, mats, 2.6, 1.2);

    group.add(tGroup);
  };

  const eastWallX = courtCenterX + totalLen / 2;
  const westWallX = courtCenterX - totalLen / 2;
  addPrecinctTower(westWallX, -courtW / 2, 23, 12);
  addPrecinctTower(westWallX, courtW / 2, 23, 12);
  addPrecinctTower(nicanorX, -courtW / 2, 23.5, 12.5);
  addPrecinctTower(nicanorX, courtW / 2, 23.5, 12.5);
  addPrecinctTower(eastWallX, -courtW / 2, 22, 11.5);
  addPrecinctTower(eastWallX, courtW / 2, 22, 11.5);

  // Monumental Arched Gatehouses (3 North, 3 South, 1 East Beautiful Gate) with stone approach steps
  const addSideGate = (gx: number, gz: number, rotY: number, name: string) => {
    const gh = new THREE.Group();
    gh.name = name;
    gh.position.set(gx, courtY, gz);
    gh.rotation.y = rotY;

    const portal = createMonumentalPortal(9.2, 12.5, 5.2, mats, {
      withBronzeDoors: true,
      withPediment: true,
    });
    gh.add(portal);

    const steps = createSteppedStaircase(7.2, courtY, 5.5, 6, mats, mats.dressedLimestone);
    steps.position.set(0, -courtY, 5.2);
    gh.add(steps);
    group.add(gh);
  };

  for (const gx of [nicanorX - 20, nicanorX - 46, nicanorX - 72]) {
    addSideGate(gx, -courtW / 2, Math.PI, 'NorthInnerCourtGate');
    addSideGate(gx, courtW / 2, 0, 'SouthInnerCourtGate');
  }
  addSideGate(eastWallX, 0, Math.PI / 2, 'BeautifulGateEast');

  // Chamber of Hewn Stone (Lishkat HaGazit) straddling the SE Inner Court Wall (Middot 5:4)
  const gazitGroup = new THREE.Group();
  gazitGroup.name = 'ChamberOfHewnStone';
  gazitGroup.position.set(nicanorX - 11, courtY, courtW / 2 - 4.2);
  const gazitHall = new THREE.Mesh(new THREE.BoxGeometry(15, 11.2, 11), mats.marbleWhite);
  gazitHall.position.y = 5.6;
  gazitHall.castShadow = true;
  gazitHall.receiveShadow = true;
  const gazitCornice = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.9, 12.2), mats.dressedLimestone);
  gazitCornice.position.y = 11.5;
  gazitGroup.add(gazitHall, gazitCornice);
  group.add(gazitGroup);

  // 5. Ornate Classical Nicanor Gate (Marble Portico + Golden Trim + Corinthian Bronze Doors)
  const nicanorGroup = new THREE.Group();
  nicanorGroup.name = 'NicanorGate';
  nicanorGroup.position.set(nicanorX, courtY, 0);
  nicanorGroup.rotation.y = Math.PI / 2;

  const nicTower = new THREE.Mesh(new THREE.BoxGeometry(19.5, 22.0, 9.5), mats.marbleWhite);
  nicTower.position.y = 11.0;
  nicTower.castShadow = true;
  nicTower.receiveShadow = true;
  nicanorGroup.add(nicTower);

  const nicPortal = createMonumentalPortal(12.2, 15.5, 11.0, mats, {
    withBronzeDoors: true,
    withPediment: true,
  });
  nicanorGroup.add(nicPortal);

  const nicColGeom = createCorinthianColumnGeometry(0.68, 0.58, 16.5, 14);
  for (const cx of [-7.6, 7.6]) {
    const col = new THREE.Mesh(nicColGeom, mats.marbleWhite);
    col.position.set(cx, 8.25, 5.4);
    col.castShadow = true;
    nicanorGroup.add(col);
  }
  const nicCornice = new THREE.Mesh(new THREE.BoxGeometry(21.0, 1.1, 11.2), mats.marbleWhite);
  nicCornice.position.y = 22.55;
  const nicGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.85, 10.6), mats.gildedGold);
  nicGoldTrim.position.y = 23.45;
  nicanorGroup.add(nicCornice, nicGoldTrim);
  group.add(nicanorGroup);

  // 15 Semicircular Stepped Marble Risers ascending to Nicanor Gate
  for (let s = 0; s < 15; s++) {
    const r = 13.0 - s * 0.4;
    const h = 0.22;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r + 0.12, h, 24, 1, false, 0, Math.PI),
      mats.marbleWhite,
    );
    step.position.set(nicanorX + 4.8, courtY + s * h + h / 2, 0);
    step.receiveShadow = true;
    step.castShadow = true;
    group.add(step);
  }

  // 4 Corner Chambers of the Court of the Women (Nazarites, Wood, Lepers, Oils) + Perimeter Gallery
  const cwCenterX = nicanorX + SANCTUARY.courtOfWomenSize / 2;
  const chamberSize = 18.5;
  const chamberColGeom = createCorinthianColumnGeometry(0.4, 0.34, 7.6, 10);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const chX = cwCenterX + sx * (SANCTUARY.courtOfWomenSize / 2 - chamberSize / 2 - 2.4);
      const chZ = sz * (courtW / 2 - chamberSize / 2 - 2.4);
      const chGroup = new THREE.Group();
      chGroup.position.set(chX, courtY, chZ);

      const w1 = new THREE.Mesh(new THREE.BoxGeometry(chamberSize, 8.8, 1.5), mats.dressedLimestone);
      w1.position.set(0, 4.4, -chamberSize / 2 + 0.75);
      const w2 = w1.clone();
      w2.position.z = chamberSize / 2 - 0.75;
      const w3 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.8, chamberSize), mats.dressedLimestone);
      w3.position.set(-chamberSize / 2 + 0.75, 4.4, 0);
      const w4 = w3.clone();
      w4.position.x = chamberSize / 2 - 0.75;
      for (const wall of [w1, w2, w3, w4]) {
        wall.castShadow = true;
        wall.receiveShadow = true;
        chGroup.add(wall);
      }

      for (const ix of [-5.2, 0, 5.2]) {
        for (const iz of [-5.2, 5.2]) {
          const c = new THREE.Mesh(chamberColGeom, mats.marbleWhite);
          c.position.set(ix, 3.8, iz);
          c.castShadow = true;
          chGroup.add(c);
        }
      }
      group.add(chGroup);
    }
  }

  // Women's Balcony Colonnade & 13 Trumpet-Shaped Bronze Treasury Chests (Shofarot — Luke 21:1-4)
  const shofarGeom = new THREE.CylinderGeometry(0.32, 0.62, 1.35, 10);
  const shofarInst = new THREE.InstancedMesh(shofarGeom, mats.corinthianBronze, 13);
  shofarInst.castShadow = true;
  for (let i = 0; i < 13; i++) {
    const isNorth = i < 7;
    const slot = isNorth ? i : i - 7;
    const totalSlots = isNorth ? 7 : 6;
    const sx = cwCenterX - 12 + (slot / Math.max(1, totalSlots - 1)) * 24;
    const sz = isNorth ? -courtW / 2 + 5.0 : courtW / 2 - 5.0;
    dummy.position.set(sx, courtY + 0.85, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    shofarInst.setMatrixAt(i, dummy.matrix);
  }
  shofarInst.instanceMatrix.needsUpdate = true;
  group.add(shofarInst);

  for (const side of [-1, 1]) {
    const galleryDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 4.2), mats.dressedLimestone);
    galleryDeck.position.set(cwCenterX, courtY + 6.4, side * (courtW / 2 - 3.6));
    galleryDeck.castShadow = true;
    group.add(galleryDeck);
    for (let i = 0; i < 6; i++) {
      const col = new THREE.Mesh(chamberColGeom, mats.marbleWhite);
      col.scale.set(0.82, 0.82, 0.82);
      col.position.set(cwCenterX - 11.5 + (i / 5) * 23, courtY + 3.2, side * (courtW / 2 - 5.2));
      col.castShadow = true;
      group.add(col);
    }
  }

  // 6. Altar of Burnt Sacrifice (32x32x15 royal cubits) + 4 Horns + Stepped South Ramp + Laver
  const altarX = nicanorX - 24;
  const altarBaseY = courtY + 2.2;
  const altarGroup = new THREE.Group();
  altarGroup.name = 'AltarOfBurntSacrifice';
  altarGroup.position.set(altarX, altarBaseY, 0);

  const aSize = SANCTUARY.altarSize;
  const aH = SANCTUARY.altarHeight;
  const t1H = aH * 0.16;
  const t2H = aH * 0.44;
  const t3H = aH * 0.4;

  const t1 = new THREE.Mesh(new THREE.BoxGeometry(aSize, t1H, aSize), mats.marbleWhite);
  t1.position.y = t1H / 2;
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(aSize - 1.2, t2H, aSize - 1.2), mats.marbleWhite);
  t2.position.y = t1H + t2H / 2;
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(aSize - 2.6, t3H, aSize - 2.6), mats.marbleWhite);
  t3.position.y = t1H + t2H + t3H / 2;
  for (const tier of [t1, t2, t3]) {
    tier.castShadow = true;
    tier.receiveShadow = true;
    altarGroup.add(tier);
  }

  const scarletBand = new THREE.Mesh(
    new THREE.BoxGeometry(aSize - 1.05, 0.25, aSize - 1.05),
    new THREE.MeshStandardMaterial({ color: '#9e2a2b', roughness: 0.7 }),
  );
  scarletBand.position.y = t1H + t2H * 0.72;
  altarGroup.add(scarletBand);

  const hornOff = (aSize - 2.6) / 2 - 0.6;
  for (const hx of [-hornOff, hornOff]) {
    for (const hz of [-hornOff, hornOff]) {
      const horn = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 1.15), mats.marbleWhite);
      horn.position.set(hx, aH + 0.675, hz);
      horn.castShadow = true;
      altarGroup.add(horn);
    }
  }
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.1, 0.65, 12), mats.emberGlow);
  hearth.position.y = aH + 0.32;
  altarGroup.add(hearth);
  group.add(altarGroup);

  const altarRamp = createSteppedStaircase(8.4, aH - 0.5, 17.0, 14, mats, mats.marbleWhite);
  altarRamp.position.set(altarX, altarBaseY, aSize / 2 + 8.4);
  group.add(altarRamp);

  // Ornate Corinthian Bronze Laver
  const laverGroup = new THREE.Group();
  laverGroup.name = 'BronzeLaver';
  laverGroup.position.set(altarX - 13, courtY, 11.5);
  const laverBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 0.8, 16), mats.marbleWhite);
  laverBase.position.y = 0.4;
  const laverStem = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.1, 2.0, 16), mats.corinthianBronze);
  laverStem.position.y = 1.8;
  const laverBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 1.3, 1.6, 20), mats.corinthianBronze);
  laverBowl.position.y = 3.4;
  const laverWater = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.2, 20), mats.waterPool);
  laverWater.position.y = 4.15;
  laverGroup.add(laverBase, laverStem, laverBowl, laverWater);
  group.add(laverGroup);

  // Place of Slaughtering (8 marble tables + cedar-beam pillars)
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 4; i++) {
      const tx = altarX - 7.5 + i * 5.0;
      const tz = -16.5 - row * 5.2;
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 2.0), mats.marbleWhite);
      table.position.set(tx, courtY + 0.68, tz);
      table.castShadow = true;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 0.9), mats.dressedLimestone);
      pillar.position.set(tx, courtY + 1.6, tz - 2.1);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.45), mats.cedarWood);
      beam.position.set(tx, courtY + 3.25, tz - 2.1);
      group.add(table, pillar, beam);
    }
  }

  // 7. HEROD'S TEMPLE SANCTUARY (Grand White-Marble & Radiant Gold Centerpiece — Holyland Model)
  const sancX = altarX - 36;
  const sancBaseY = courtY + SANCTUARY.foundationHeight;

  // Raised marble Sanctuary Plinth + 12-step monumental porch stairs
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(
      SANCTUARY.bodyLength + 8,
      SANCTUARY.foundationHeight + 2.5,
      SANCTUARY.facadeWidth + 6,
    ),
    mats.marbleWhite,
  );
  plinth.position.set(sancX, courtY + (SANCTUARY.foundationHeight + 2.5) / 2, 0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  const porchStairs = createSteppedStaircase(26, SANCTUARY.foundationHeight + 2.5, 9.5, 12, mats, mats.marbleWhite);
  porchStairs.position.set(sancX + SANCTUARY.bodyLength / 2 + 8.5, courtY, 0);
  porchStairs.rotation.y = Math.PI / 2;
  group.add(porchStairs);

  // Monumental 100 x 100 Cubit Sanctuary Facade (52.5 m x 52.5 m)
  const facadeDepth = 12.0;
  const facadeX = sancX + SANCTUARY.bodyLength / 2 - facadeDepth / 2;
  const facade = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth, SANCTUARY.facadeHeight, SANCTUARY.facadeWidth),
    mats.marbleWhite,
  );
  facade.position.set(facadeX, sancBaseY + SANCTUARY.facadeHeight / 2, 0);
  facade.castShadow = true;
  facade.receiveShadow = true;
  facade.name = 'SanctuaryFacade';
  group.add(facade);

  // Recessed golden-framed Porch surround on Eastern Facade
  const goldFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 28.5, 18.0),
    mats.gildedGold,
  );
  goldFrame.position.set(facadeX + facadeDepth / 2 + 0.35, sancBaseY + 14.25, 0);
  group.add(goldFrame);

  // 4 Colossal Fluted Corinthian Columns with Gilded Capitals & Bases on Sanctuary Front
  const colossalColGeom = createCorinthianColumnGeometry(1.5, 1.28, SANCTUARY.facadeHeight - 8.0, 18);
  for (const cz of [-21.5, -11.5, 11.5, 21.5]) {
    const col = new THREE.Mesh(colossalColGeom, mats.marbleWhite);
    col.position.set(
      facadeX + facadeDepth / 2 + 1.8,
      sancBaseY + (SANCTUARY.facadeHeight - 8.0) / 2 + 0.8,
      cz,
    );
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.8, 3.9), mats.gildedGold);
    cap.position.set(facadeX + facadeDepth / 2 + 1.8, sancBaseY + SANCTUARY.facadeHeight - 7.8, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.9, 3.9), mats.marbleWhite);
    base.position.set(facadeX + facadeDepth / 2 + 1.8, sancBaseY + 0.95, cz);
    group.add(cap, base);
  }

  // Towering Porch Doorway + Colossal 49 ft x 24.5 ft Gilded Doors (Josephus / BAR Avi-Yonah Model)
  // + Outer Babylonian Tapestry Curtain + 5 Graduated Gold Lintel Beams (Amaltara)
  const doorway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 22.5, 11.2), mats.darkRecess);
  doorway.position.set(facadeX + facadeDepth / 2 + 0.25, sancBaseY + 11.25, 0);
  group.add(doorway);

  // Colossal recessed gilded double doors (scaled to Josephus's 49 ft x 24.5 ft / 15 m x 7.5 m inner gate)
  for (const side of [-1, 1]) {
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 16.5, 3.65), mats.gildedGold);
    doorLeaf.position.set(facadeX + facadeDepth / 2 + 0.9, sancBaseY + 8.3, side * 1.95);
    doorLeaf.rotation.y = side * 0.22; // Slightly ajar revealing the Babylonian curtain
    doorLeaf.castShadow = true;
    group.add(doorLeaf);
  }
  const outerTapestry = new THREE.Mesh(new THREE.BoxGeometry(0.35, 18.0, 9.6), mats.tapestryVeil);
  outerTapestry.position.set(facadeX + facadeDepth / 2 + 0.55, sancBaseY + 9.2, 0);
  const curtainRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 10.6, 10),
    mats.gildedGold,
  );
  curtainRod.rotation.x = Math.PI / 2;
  curtainRod.position.set(facadeX + facadeDepth / 2 + 0.95, sancBaseY + 18.4, 0);
  group.add(outerTapestry, curtainRod);

  for (let b = 0; b < 5; b++) {
    const beamSpan = 13.0 + b * 2.0;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.78, beamSpan), mats.gildedGold);
    beam.position.set(facadeX + facadeDepth / 2 + 1.15, sancBaseY + 23.0 + b * 1.28, 0);
    beam.castShadow = true;
    group.add(beam);
  }

  // Sculpted Golden Vine with 14 Hanging Golden Grape Clusters (Josephus War 5.210; John 15:1)
  const goldenVine = new THREE.Mesh(
    new THREE.TorusGeometry(5.2, 0.42, 12, 24, Math.PI),
    mats.gildedGold,
  );
  goldenVine.position.set(facadeX + facadeDepth / 2 + 1.35, sancBaseY + 22.6, 0);
  goldenVine.rotation.y = Math.PI / 2;
  group.add(goldenVine);

  const grapeGeom = new THREE.DodecahedronGeometry(0.45, 0);
  const grapeInst = new THREE.InstancedMesh(grapeGeom, mats.gildedGold, 14);
  for (let g = 0; g < 14; g++) {
    const ang = (Math.PI * (g + 0.5)) / 14;
    const gz = Math.cos(ang) * 5.0;
    const gy = sancBaseY + 22.1 + Math.sin(ang) * 4.85;
    dummy.position.set(facadeX + facadeDepth / 2 + 1.48, gy, gz);
    dummy.scale.set(0.8, 1.35, 0.8);
    dummy.rotation.set(0, g * 0.5, 0);
    dummy.updateMatrix();
    grapeInst.setMatrixAt(g, dummy.matrix);
  }
  grapeInst.instanceMatrix.needsUpdate = true;
  group.add(grapeInst);

  // Narrower Rear Sanctuary ("like a lion": 70 cubits wide lower, cohesive monumental upper crown)
  const bodyLen = SANCTUARY.bodyLength - facadeDepth;
  const bodyX = sancX - facadeDepth / 2;

  const lowerBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen, 36, SANCTUARY.bodyWidth),
    mats.marbleWhite,
  );
  lowerBody.position.set(bodyX, sancBaseY + 18, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  // 38 Three-Story Side Chambers (Tza'lot — Middot 4:3) hugging North, South & West Sanctuary Flanks
  for (const side of [-1, 1]) {
    const sideChamber = new THREE.Mesh(
      new THREE.BoxGeometry(bodyLen - 2.5, 22.0, 4.2),
      mats.dressedLimestone,
    );
    sideChamber.position.set(bodyX - 0.5, sancBaseY + 11.0, side * (SANCTUARY.bodyWidth / 2 + 2.1));
    sideChamber.castShadow = true;
    sideChamber.receiveShadow = true;
    group.add(sideChamber);

    // 3 horizontal story cornice bands + recessed clerestory slits on the 3-story side chambers
    for (const sy of [7.5, 14.8, 22.0]) {
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(bodyLen - 1.8, 0.55, 4.8),
        mats.marbleWhite,
      );
      band.position.set(bodyX - 0.5, sancBaseY + sy, side * (SANCTUARY.bodyWidth / 2 + 2.1));
      group.add(band);
    }
    addWindowRowX(
      group,
      bodyLen - 8,
      7,
      1.1,
      1.8,
      sancBaseY + 18.2,
      side * (SANCTUARY.bodyWidth / 2 + 4.35),
      mats,
      bodyX - 0.5,
    );
  }

  // Rhythmic Engaged Marble Pilasters along North & South Sanctuary Walls (Holyland Model)
  const sidePilCount = 8;
  const sidePilGeom = new THREE.BoxGeometry(1.6, 35.0, 1.2);
  for (const side of [-1, 1]) {
    const sz = side * (SANCTUARY.bodyWidth / 2 + 0.5);
    const pInst = new THREE.InstancedMesh(sidePilGeom, mats.marbleWhite, sidePilCount);
    pInst.castShadow = true;
    pInst.receiveShadow = true;
    for (let i = 0; i < sidePilCount; i++) {
      const px = bodyX - bodyLen / 2 + 2.5 + (i / (sidePilCount - 1)) * (bodyLen - 5.0);
      dummy.position.set(px, sancBaseY + 17.5, sz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pInst.setMatrixAt(i, dummy.matrix);
    }
    pInst.instanceMatrix.needsUpdate = true;
    group.add(pInst);

    const capInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 1.3, 1.5), mats.gildedGold, sidePilCount);
    for (let i = 0; i < sidePilCount; i++) {
      const px = bodyX - bodyLen / 2 + 2.5 + (i / (sidePilCount - 1)) * (bodyLen - 5.0);
      dummy.position.set(px, sancBaseY + 35.2, sz);
      dummy.updateMatrix();
      capInst.setMatrixAt(i, dummy.matrix);
    }
    capInst.instanceMatrix.needsUpdate = true;
    group.add(capInst);
  }

  // Upper Sanctuary Chamber (Aliyah) rising to full 52.5 m parapet height with unified golden crown
  const upperH = opts.showRoofs ? 16.5 : 13.5;
  const upperBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen - 1.5, upperH, SANCTUARY.bodyWidth - 2.0),
    mats.marbleWhite,
  );
  upperBody.position.set(bodyX, sancBaseY + 36 + upperH / 2, 0);
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  // Unified Classical Entablature & Radiant Golden Crown wrapping ALL FOUR SIDES of the Sanctuary
  const entabY = sancBaseY + SANCTUARY.facadeHeight;
  const facadeFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 3.0, 2.2, SANCTUARY.facadeWidth + 2.4),
    mats.gildedGold,
  );
  facadeFrieze.position.set(facadeX + 0.6, entabY - 4.2, 0);
  const facadeCornice = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 4.0, 2.2, SANCTUARY.facadeWidth + 3.4),
    mats.marbleWhite,
  );
  facadeCornice.position.set(facadeX + 0.8, entabY - 1.8, 0);
  facadeCornice.castShadow = true;
  const facadeParapet = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 2.6, 2.6, SANCTUARY.facadeWidth + 2.2),
    mats.marbleWhite,
  );
  facadeParapet.position.set(facadeX + 0.5, entabY + 0.8, 0);
  const facadeGoldRim = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 3.0, 0.9, SANCTUARY.facadeWidth + 2.6),
    mats.gildedGold,
  );
  facadeGoldRim.position.set(facadeX + 0.5, entabY + 2.4, 0);
  group.add(facadeFrieze, facadeCornice, facadeParapet, facadeGoldRim);

  const rearFrieze = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen + 0.6, 1.8, SANCTUARY.bodyWidth + 0.6),
    mats.gildedGold,
  );
  rearFrieze.position.set(bodyX, entabY - 3.6, 0);
  const rearCornice = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen + 1.8, 1.8, SANCTUARY.bodyWidth + 1.8),
    mats.marbleWhite,
  );
  rearCornice.position.set(bodyX, entabY - 1.6, 0);
  const rearGoldRim = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen + 0.8, 0.85, SANCTUARY.bodyWidth + 0.8),
    mats.gildedGold,
  );
  rearGoldRim.position.set(bodyX, entabY + 0.5, 0);
  group.add(rearFrieze, rearCornice, rearGoldRim);

  // Radiant Golden Spikes (Kali'a Orev) crowning ALL FOUR SIDES of the Sanctuary roof
  const spikeGeom = new THREE.ConeGeometry(0.28, 2.3, 6);
  const frontSpikes = 28;
  const sideSpikes = 20;
  const totalSpikes = frontSpikes + sideSpikes * 2 + 18;
  const spikeInst = new THREE.InstancedMesh(spikeGeom, mats.gildedGold, totalSpikes);
  let sIdx = 0;
  for (let i = 0; i < frontSpikes; i++) {
    const sz = -SANCTUARY.facadeWidth / 2 + 1.2 + (i / (frontSpikes - 1)) * (SANCTUARY.facadeWidth - 2.4);
    dummy.position.set(facadeX + facadeDepth / 2 + 0.9, entabY + 3.8, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spikeInst.setMatrixAt(sIdx++, dummy.matrix);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < sideSpikes; i++) {
      const sx = bodyX - bodyLen / 2 + 1.5 + (i / (sideSpikes - 1)) * (bodyLen - 3.0);
      dummy.position.set(sx, entabY + 2.0, side * (SANCTUARY.bodyWidth / 2 - 0.3));
      dummy.updateMatrix();
      spikeInst.setMatrixAt(sIdx++, dummy.matrix);
    }
  }
  for (let i = 0; i < 18; i++) {
    const sz = -SANCTUARY.bodyWidth / 2 + 1.5 + (i / 17) * (SANCTUARY.bodyWidth - 3.0);
    dummy.position.set(bodyX - bodyLen / 2 + 0.5, entabY + 2.0, sz);
    dummy.updateMatrix();
    spikeInst.setMatrixAt(sIdx++, dummy.matrix);
  }
  spikeInst.instanceMatrix.needsUpdate = true;
  group.add(spikeInst);

  // 8. Detailed Cutaway Interior (Holy Place, Embroidered Veil, Empty Holy of Holies + es-Sakhra)
  const interiorChamber = new THREE.Mesh(
    new THREE.BoxGeometry(33, 21.5, 10.6),
    mats.sanctuaryInterior,
  );
  interiorChamber.position.set(bodyX + 2, sancBaseY + 11.5, 0);
  group.add(interiorChamber);

  const veil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 20.8, 10.2), mats.veilRoyal);
  veil.position.set(bodyX - 2.5, sancBaseY + 11.2, 0);
  group.add(veil);

  const foundationStone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(4.6, 2),
    mats.quarryStone,
  );
  foundationStone.scale.set(1.42, 0.56, 1.82);
  foundationStone.position.set(bodyX - 9, sancBaseY + 1.5, 0);
  foundationStone.name = 'FoundationStoneEsSakhra';
  group.add(foundationStone);

  // Articulated 7-Branch Golden Menorah + Showbread + Incense Altar
  const menorahGroup = new THREE.Group();
  menorahGroup.position.set(bodyX + 6.5, sancBaseY + 1.0, 3.2);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 0.45, 8), mats.gildedGold);
  mBase.position.y = 0.22;
  const mStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.3, 8), mats.gildedGold);
  mStem.position.y = 1.4;
  menorahGroup.add(mBase, mStem);
  for (const r of [0.45, 0.78, 1.1]) {
    const branch = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.08, 6, 14, Math.PI),
      mats.gildedGold,
    );
    branch.position.y = 1.55;
    branch.rotation.z = Math.PI;
    branch.rotation.y = Math.PI / 2;
    menorahGroup.add(branch);
  }
  group.add(menorahGroup);

  const showbread = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.95), mats.gildedGold);
  showbread.position.set(bodyX + 6.5, sancBaseY + 1.65, -3.2);
  const loaf1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 10), mats.gildedGold);
  loaf1.position.set(bodyX + 6.1, sancBaseY + 2.55, -3.2);
  const loaf2 = loaf1.clone();
  loaf2.position.x = bodyX + 6.9;
  const incenseAltar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.75, 1.05), mats.gildedGold);
  incenseAltar.position.set(bodyX + 1.6, sancBaseY + 1.88, 0);
  const incenseEmber = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.2, 8), mats.emberGlow);
  incenseEmber.position.set(bodyX + 1.6, sancBaseY + 2.82, 0);
  group.add(showbread, loaf1, loaf2, incenseAltar, incenseEmber);

  return group;
}
