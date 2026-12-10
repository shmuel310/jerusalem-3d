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
 * Museum-grade high-detail Three.js builder for Herod's Temple Sanctuary & Inner Sacred Precinct
 * grounded in Ritmeyer (pp. 26-30, 122-125) and Mishnah Middot 1:1-5:4.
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

  // 1. Soreg (Gentile warning stone balustrade) with 13 gated piers + inscription stelae
  const soregW = SANCTUARY.innerCourtLength + 118;
  const soregD = courtW + 46;
  const soregCX = 42;
  const soregGroup = new THREE.Group();
  soregGroup.name = 'SoregBalustrade';

  const buildSoregRun = (len: number, x: number, z: number, alongX: boolean) => {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len : 0.9, 1.5, alongX ? 0.9 : len),
      mats.dressedLimestone,
    );
    rail.position.set(x, 0.75, z);
    rail.castShadow = true;
    rail.receiveShadow = true;
    soregGroup.add(rail);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(alongX ? len + 0.4 : 1.25, 0.28, alongX ? 1.25 : len + 0.4),
      mats.marbleWhite,
    );
    coping.position.set(x, 1.62, z);
    soregGroup.add(coping);

    const pierCount = Math.max(4, Math.floor(len / 22));
    for (let i = 0; i <= pierCount; i++) {
      const t = i / pierCount - 0.5;
      const px = alongX ? x + t * len : x;
      const pz = alongX ? z : z + t * len;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.35, 1.6), mats.marbleWhite);
      pier.position.set(px, 1.18, pz);
      pier.castShadow = true;
      soregGroup.add(pier);
    }
  };

  buildSoregRun(soregW, soregCX, -soregD / 2, true);
  buildSoregRun(soregW, soregCX, soregD / 2, true);
  buildSoregRun(soregD, soregCX + soregW / 2, 0, false);
  buildSoregRun(soregD, soregCX - soregW / 2, 0, false);
  group.add(soregGroup);

  // 2. Stepped 12-Step Hel Terrace (3 real concentric stepped tiers)
  const chelW = SANCTUARY.innerCourtLength + 94;
  const chelD = courtW + 30;
  for (let tier = 0; tier < 4; tier++) {
    const inset = tier * 2.2;
    const h = 0.8;
    const stepTier = new THREE.Mesh(
      new THREE.BoxGeometry(chelW - inset * 2, h, chelD - inset * 2),
      mats.esplanadePaving,
    );
    stepTier.position.set(40, tier * h + h / 2, 0);
    stepTier.receiveShadow = true;
    stepTier.castShadow = true;
    if (tier === 0) stepTier.name = 'HelTerrace';
    group.add(stepTier);
  }

  // Inner Court & Court of Women paved floor
  const innerFloor = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen - 2, 0.3, courtW - 2),
    mats.esplanadePaving,
  );
  innerFloor.position.set(courtCenterX, courtY + 0.15, 0);
  innerFloor.receiveShadow = true;
  group.add(innerFloor);

  // 3. Articulated Inner Court Enclosure Walls (pilasters, cornices, merlons & 7 gatehouses)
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

    // Classical cornice band
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.8, 0.9, d + 0.8),
      mats.marbleWhite,
    );
    cornice.position.set(x, y + h / 2 + 0.45, z);
    cornice.castShadow = true;
    group.add(cornice);

    // Engaged exterior pilasters
    const span = alongX ? w : d;
    const pCount = Math.max(4, Math.floor(span / 12));
    const pilGeom = new THREE.BoxGeometry(alongX ? 1.4 : d + 0.9, h - 1.2, alongX ? d + 0.9 : 1.4);
    const pilInst = new THREE.InstancedMesh(pilGeom, mats.dressedLimestone, pCount);
    pilInst.castShadow = true;
    pilInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < pCount; i++) {
      const off = -span / 2 + ((i + 0.5) / pCount) * span;
      dummy.position.set(alongX ? x + off : x, y, alongX ? z : z + off);
      dummy.updateMatrix();
      pilInst.setMatrixAt(i, dummy.matrix);
    }
    pilInst.instanceMatrix.needsUpdate = true;
    group.add(pilInst);

    // Battlement merlons
    if (alongX) {
      addMerlonRowX(group, w - 2, d * 0.5, y + h / 2 + 0.9, z, mats, 4.2, 1.3);
    } else {
      addMerlonRowZ(group, d - 2, w * 0.5, x, y + h / 2 + 0.9, mats, 4.2, 1.3);
    }
  };

  addArticulatedWall(totalLen, wallH, wallT, courtCenterX, courtY + wallH / 2, -courtW / 2, true);
  addArticulatedWall(totalLen, wallH, wallT, courtCenterX, courtY + wallH / 2, courtW / 2, true);
  addArticulatedWall(wallT, wallH, courtW, courtCenterX - totalLen / 2, courtY + wallH / 2, 0, false);
  addArticulatedWall(wallT, wallH, courtW, courtCenterX + totalLen / 2, courtY + wallH / 2, 0, false);

  // Monumental Gatehouses around the Sacred Court (3 North, 3 South, 1 East Beautiful Gate)
  const addGatehouse = (gx: number, gz: number, rotY: number, name: string, towerH = 21) => {
    const gh = new THREE.Group();
    gh.name = name;
    gh.position.set(gx, courtY, gz);
    gh.rotation.y = rotY;

    const tower = new THREE.Mesh(new THREE.BoxGeometry(15, towerH, 10), mats.dressedLimestone);
    tower.position.y = towerH / 2;
    tower.castShadow = true;
    tower.receiveShadow = true;
    gh.add(tower);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(16.4, 1.2, 11.4), mats.marbleWhite);
    crown.position.y = towerH + 0.6;
    crown.castShadow = true;
    gh.add(crown);

    const portal = createMonumentalPortal(9.5, 13.0, 11.0, mats, {
      withBronzeDoors: true,
      withPediment: true,
    });
    gh.add(portal);

    addMerlonRowX(gh, 14, 1.2, towerH + 1.2, 4.8, mats, 3.0, 1.2);
    addMerlonRowX(gh, 14, 1.2, towerH + 1.2, -4.8, mats, 3.0, 1.2);
    group.add(gh);
  };

  const nicanorX = courtCenterX + totalLen / 2 - SANCTUARY.courtOfWomenSize;
  // 3 North Gates & 3 South Gates (Middot 1:4-5)
  for (const gx of [nicanorX - 18, nicanorX - 46, nicanorX - 74]) {
    addGatehouse(gx, -courtW / 2, 0, 'NorthInnerCourtGate', 20);
    addGatehouse(gx, courtW / 2, Math.PI, 'SouthInnerCourtGate', 20);
  }
  // Eastern Entrance Gate to Court of Women (Beautiful Gate)
  addGatehouse(courtCenterX + totalLen / 2, 0, Math.PI / 2, 'BeautifulGateEast', 23);

  // Dividing Wall between Court of the Women (East) and Court of Israel/Priests (West)
  addArticulatedWall(wallT, wallH + 2.5, courtW, nicanorX, courtY + (wallH + 2.5) / 2, 0, false);

  // Towering Corinthian-Bronze Nicanor Gate (50 cubits high gatehouse with flanking Corinthian columns)
  const nicanorGroup = new THREE.Group();
  nicanorGroup.name = 'NicanorGate';
  nicanorGroup.position.set(nicanorX, courtY, 0);
  nicanorGroup.rotation.y = Math.PI / 2;

  const nicTower = new THREE.Mesh(new THREE.BoxGeometry(19, 25, 11), mats.marbleWhite);
  nicTower.position.y = 12.5;
  nicTower.castShadow = true;
  nicTower.receiveShadow = true;
  nicanorGroup.add(nicTower);

  const nicPortal = createMonumentalPortal(12.5, 16.5, 12.2, mats, {
    withBronzeDoors: true,
    withPediment: true,
  });
  nicanorGroup.add(nicPortal);

  const nicColGeom = createCorinthianColumnGeometry(0.75, 0.65, 18.5, 14);
  for (const cx of [-7.8, 7.8]) {
    const col = new THREE.Mesh(nicColGeom, mats.marbleWhite);
    col.position.set(cx, 9.25, 5.8);
    col.castShadow = true;
    nicanorGroup.add(col);
  }
  const nicGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(20, 1.2, 12), mats.gildedGold);
  nicGoldTrim.position.y = 25.6;
  nicanorGroup.add(nicGoldTrim);
  group.add(nicanorGroup);

  // 15 Real Semicircular Stepped Marble Risers ascending to Nicanor Gate (Psalms of Ascent!)
  for (let s = 0; s < 15; s++) {
    const r = 13.5 - s * 0.42;
    const h = 0.24;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r + 0.15, h, 24, 1, false, 0, Math.PI),
      mats.marbleWhite,
    );
    step.position.set(nicanorX + 5.2, courtY + s * h + h / 2, 0);
    step.receiveShadow = true;
    step.castShadow = true;
    group.add(step);
  }

  // 4 Corner Chambers of the Court of the Women (Lepers NW, Woodshed NE, Oil SW, Nazarites SE)
  // Built as open-air walled chambers with interior colonnades
  const cwCenterX = nicanorX + SANCTUARY.courtOfWomenSize / 2;
  const chamberSize = 19;
  const chamberColGeom = createCorinthianColumnGeometry(0.42, 0.36, 8.2, 10);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const chX = cwCenterX + sx * (SANCTUARY.courtOfWomenSize / 2 - chamberSize / 2 - 2.2);
      const chZ = sz * (courtW / 2 - chamberSize / 2 - 2.2);
      const chGroup = new THREE.Group();
      chGroup.position.set(chX, courtY, chZ);

      // 4 perimeter walls leaving open roof court (Middot 2:5)
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(chamberSize, 9.8, 1.8), mats.dressedLimestone);
      w1.position.set(0, 4.9, -chamberSize / 2 + 0.9);
      const w2 = w1.clone();
      w2.position.z = chamberSize / 2 - 0.9;
      const w3 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 9.8, chamberSize), mats.dressedLimestone);
      w3.position.set(-chamberSize / 2 + 0.9, 4.9, 0);
      const w4 = w3.clone();
      w4.position.x = chamberSize / 2 - 0.9;
      for (const wall of [w1, w2, w3, w4]) {
        wall.castShadow = true;
        wall.receiveShadow = true;
        chGroup.add(wall);
      }

      // Corner colonnade accents
      for (const ix of [-5.5, 5.5]) {
        for (const iz of [-5.5, 5.5]) {
          const c = new THREE.Mesh(chamberColGeom, mats.marbleWhite);
          c.position.set(ix, 4.1, iz);
          c.castShadow = true;
          chGroup.add(c);
        }
      }
      group.add(chGroup);
    }
  }

  // 4. Altar of Burnt Sacrifice (32x32x15 royal cubits = 16.8 x 16.8 x 7.875 m)
  // 3 stepped tiers (Yesod base, Sovev circuit, Ma'arakhah hearth) + 4 corner horns + ember hearth
  const altarX = nicanorX - 24;
  const altarBaseY = courtY + 2.5;
  const altarGroup = new THREE.Group();
  altarGroup.name = 'AltarOfBurntSacrifice';
  altarGroup.position.set(altarX, altarBaseY, 0);

  const aSize = SANCTUARY.altarSize; // 16.8 m
  const aH = SANCTUARY.altarHeight; // 7.875 m
  const tier1H = aH * 0.16;
  const tier2H = aH * 0.44;
  const tier3H = aH * 0.40;

  const t1 = new THREE.Mesh(new THREE.BoxGeometry(aSize, tier1H, aSize), mats.marbleWhite);
  t1.position.y = tier1H / 2;
  t1.castShadow = true;
  t1.receiveShadow = true;
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(aSize - 1.2, tier2H, aSize - 1.2), mats.marbleWhite);
  t2.position.y = tier1H + tier2H / 2;
  t2.castShadow = true;
  t2.receiveShadow = true;
  const t3 = new THREE.Mesh(new THREE.BoxGeometry(aSize - 2.6, tier3H, aSize - 2.6), mats.marbleWhite);
  t3.position.y = tier1H + tier2H + tier3H / 2;
  t3.castShadow = true;
  t3.receiveShadow = true;
  altarGroup.add(t1, t2, t3);

  // Scarlet mid-line band around altar (Middot 3:1)
  const scarletBand = new THREE.Mesh(
    new THREE.BoxGeometry(aSize - 1.05, 0.25, aSize - 1.05),
    new THREE.MeshStandardMaterial({ color: '#9e2a2b', roughness: 0.7 }),
  );
  scarletBand.position.y = tier1H + tier2H * 0.72;
  altarGroup.add(scarletBand);

  // 4 Corner Horns (Kerenot)
  const hornOffset = (aSize - 2.6) / 2 - 0.6;
  for (const hx of [-hornOffset, hornOffset]) {
    for (const hz of [-hornOffset, hornOffset]) {
      const horn = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 1.15), mats.marbleWhite);
      horn.position.set(hx, aH + 0.675, hz);
      horn.castShadow = true;
      altarGroup.add(horn);
    }
  }

  // Glowing hearth embers & wood pyre on top of altar
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.4, 0.75, 12), mats.emberGlow);
  hearth.position.y = aH + 0.35;
  altarGroup.add(hearth);
  group.add(altarGroup);

  // Stepped South Ramp ascending to Altar (Middot 3:3: 32 cubits long, 16 cubits wide)
  const altarRamp = createSteppedStaircase(8.4, aH - 0.6, 17.5, 14, mats, mats.marbleWhite);
  altarRamp.position.set(altarX, altarBaseY, aSize / 2 + 8.6);
  group.add(altarRamp);

  // Ornate Multi-Tiered Corinthian Bronze Laver (between Porch & Altar, SW)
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

  // Place of Slaughtering (north of Altar: 8 marble tables + 8 cedar-beam pillars, Middot 3:5)
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 4; i++) {
      const tx = altarX - 7.5 + i * 5.0;
      const tz = -16.5 - row * 5.2;
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 2.0), mats.marbleWhite);
      table.position.set(tx, courtY + 0.68, tz);
      table.castShadow = true;
      group.add(table);

      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 0.9), mats.dressedLimestone);
      pillar.position.set(tx, courtY + 1.6, tz - 2.1);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.45), mats.cedarWood);
      beam.position.set(tx, courtY + 3.25, tz - 2.1);
      group.add(pillar, beam);
    }
  }

  // 5. Herod's Temple Sanctuary centered over es-Sakhra (0, 0)
  const sancX = altarX - 36;
  const sancBaseY = courtY + SANCTUARY.foundationHeight;

  // Raised marble Sanctuary Plinth (6 royal cubits) + 12-Step Monumental Porch Staircase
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
  const facadeDepth = 11.5;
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

  // Recessed Gilded Gold Cladding Panels framed by marble pilasters (Josephus War 5.207-224)
  const goldFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, SANCTUARY.facadeHeight - 5.5, SANCTUARY.facadeWidth - 5.5),
    mats.gildedGold,
  );
  goldFront.position.set(facadeX + facadeDepth / 2 + 0.32, sancBaseY + SANCTUARY.facadeHeight / 2, 0);
  group.add(goldFront);

  // 4 Colossal Profiled Corinthian Columns on the Sanctuary Front
  const colossalColGeom = createCorinthianColumnGeometry(1.55, 1.32, SANCTUARY.facadeHeight - 7.5, 18);
  for (const cz of [-21.5, -11.2, 11.2, 21.5]) {
    const col = new THREE.Mesh(colossalColGeom, mats.marbleWhite);
    col.position.set(
      facadeX + facadeDepth / 2 + 1.85,
      sancBaseY + (SANCTUARY.facadeHeight - 7.5) / 2 + 0.5,
      cz,
    );
    col.castShadow = true;
    col.receiveShadow = true;
    group.add(col);
  }

  // Classical Entablature: Architrave + Gilded Frieze + Dentil Cornice + Golden Spikes (Kali'a Orev)
  const architrave = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 3.4, 2.2, SANCTUARY.facadeWidth + 2.2),
    mats.marbleWhite,
  );
  architrave.position.set(facadeX + 0.6, sancBaseY + SANCTUARY.facadeHeight - 5.2, 0);
  architrave.castShadow = true;
  group.add(architrave);

  const frieze = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 2.8, 2.4, SANCTUARY.facadeWidth + 1.6),
    mats.gildedGold,
  );
  frieze.position.set(facadeX + 0.4, sancBaseY + SANCTUARY.facadeHeight - 2.8, 0);
  group.add(frieze);

  const goldenCrown = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 3.8, 2.2, SANCTUARY.facadeWidth + 3.2),
    mats.gildedGold,
  );
  goldenCrown.position.set(facadeX + 0.6, sancBaseY + SANCTUARY.facadeHeight + 0.9, 0);
  goldenCrown.castShadow = true;
  group.add(goldenCrown);

  // Golden Spikes (Kali'a Orev) crowning the roof ridge (Middot 4:6; Josephus War 5.224)
  const spikeGeom = new THREE.ConeGeometry(0.24, 1.9, 6);
  const spikeCount = 26;
  const spikeInst = new THREE.InstancedMesh(spikeGeom, mats.gildedGold, spikeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < spikeCount; i++) {
    const sz = -SANCTUARY.facadeWidth / 2 + 1.2 + (i / (spikeCount - 1)) * (SANCTUARY.facadeWidth - 2.4);
    dummy.position.set(facadeX + facadeDepth / 2 + 0.9, sancBaseY + SANCTUARY.facadeHeight + 2.9, sz);
    dummy.updateMatrix();
    spikeInst.setMatrixAt(i, dummy.matrix);
  }
  spikeInst.instanceMatrix.needsUpdate = true;
  group.add(spikeInst);

  // Towering Porch Doorway (40 x 20 cubits) + 5 Graduated Oak/Gold Lintel Beams (Amaltara, Middot 3:7)
  const doorway = new THREE.Mesh(new THREE.BoxGeometry(3.2, 21.5, 10.8), mats.darkRecess);
  doorway.position.set(facadeX + facadeDepth / 2 + 0.1, sancBaseY + 10.75, 0);
  group.add(doorway);

  for (let b = 0; b < 5; b++) {
    const beamSpan = 12.6 + b * 2.1;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, beamSpan), mats.gildedGold);
    beam.position.set(facadeX + facadeDepth / 2 + 1.1, sancBaseY + 22.0 + b * 1.35, 0);
    beam.castShadow = true;
    group.add(beam);
  }

  // Sculpted Golden Vine with Grape Clusters over Porch Entrance (John 15:1; Ritmeyer p. 122)
  const goldenVine = new THREE.Mesh(
    new THREE.TorusGeometry(5.1, 0.48, 12, 24, Math.PI),
    mats.gildedGold,
  );
  goldenVine.position.set(facadeX + facadeDepth / 2 + 1.4, sancBaseY + 21.8, 0);
  goldenVine.rotation.y = Math.PI / 2;
  group.add(goldenVine);

  for (let g = 0; g < 7; g++) {
    const ang = (Math.PI * (g + 0.5)) / 7;
    const cluster = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), mats.gildedGold);
    cluster.position.set(
      facadeX + facadeDepth / 2 + 1.5,
      sancBaseY + 21.8 + Math.sin(ang) * 4.8 - 0.5,
      Math.cos(ang) * 4.8,
    );
    group.add(cluster);
  }

  // Narrower Rear Sanctuary ("like a lion": 70 cubits wide lower, 30 cubits upper chamber)
  const bodyLen = SANCTUARY.bodyLength - facadeDepth;
  const bodyX = sancX - facadeDepth / 2;

  const lowerBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen, 32, SANCTUARY.bodyWidth),
    mats.marbleWhite,
  );
  lowerBody.position.set(bodyX, sancBaseY + 16, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  group.add(lowerBody);

  // Engaged pilasters & 3-story side chamber (ta'im) clerestory windows on Sanctuary flanks
  for (const side of [-1, 1]) {
    const sz = side * (SANCTUARY.bodyWidth / 2 + 0.45);
    addWindowRowX(group, bodyLen - 8, 7, 1.4, 2.8, sancBaseY + 9, sz, mats);
    addWindowRowX(group, bodyLen - 8, 7, 1.4, 2.8, sancBaseY + 18, sz, mats);
    addWindowRowX(group, bodyLen - 8, 7, 1.4, 2.8, sancBaseY + 26.5, sz, mats);

    // Stringcourse ledges between 3 stories of side chambers
    for (const ly of [13.5, 22.5, 32.0]) {
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(bodyLen + 1.2, 0.75, 1.2), mats.marbleWhite);
      ledge.position.set(bodyX, sancBaseY + ly, side * (SANCTUARY.bodyWidth / 2 + 0.35));
      group.add(ledge);
    }
  }
  addWindowRowZ(
    group,
    SANCTUARY.bodyWidth - 10,
    5,
    1.5,
    3.0,
    bodyX - bodyLen / 2 - 0.3,
    sancBaseY + 24,
    mats,
  );

  // Upper Sanctuary Chamber (Aliyah) + Standing-Seam Metal/Gold-Trimmed Roof
  const upperH = opts.showRoofs ? 20.5 : 17.5;
  const upperBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen - 2, upperH, SANCTUARY.upperWidth),
    mats.marbleWhite,
  );
  upperBody.position.set(bodyX, sancBaseY + 32 + upperH / 2, 0);
  upperBody.castShadow = true;
  upperBody.receiveShadow = true;
  group.add(upperBody);

  if (opts.showRoofs) {
    const upperRoof = new THREE.Mesh(
      new THREE.BoxGeometry(bodyLen - 1.2, 1.1, SANCTUARY.upperWidth + 1.4),
      mats.gildedGold,
    );
    upperRoof.position.set(bodyX, sancBaseY + 32 + upperH + 0.55, 0);
    upperRoof.castShadow = true;
    group.add(upperRoof);
  }

  // 6. Detailed Cutaway Interior (Holy Place, Embroidered Veil, Empty Holy of Holies + es-Sakhra)
  const interiorChamber = new THREE.Mesh(
    new THREE.BoxGeometry(33, 21.5, 10.6),
    mats.sanctuaryInterior,
  );
  interiorChamber.position.set(bodyX + 2, sancBaseY + 11.5, 0);
  group.add(interiorChamber);

  // Double Embroidered Veil (Parochet) dividing Holy Place (20x40c) from Holy of Holies (20x20c)
  const veil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 20.8, 10.2), mats.veilRoyal);
  veil.position.set(bodyX - 2.5, sancBaseY + 11.2, 0);
  group.add(veil);

  // Sculpted Bedrock Foundation Stone (es-Sakhra: 13 x 17 m, rising 2.75 m inside empty Holy of Holies)
  const foundationStone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(4.6, 2),
    mats.quarryStone,
  );
  foundationStone.scale.set(1.42, 0.56, 1.82);
  foundationStone.position.set(bodyX - 9, sancBaseY + 1.5, 0);
  foundationStone.name = 'FoundationStoneEsSakhra';
  group.add(foundationStone);

  // Articulated 7-Branch Golden Menorah (South of Holy Place)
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

  // Table of Showbread (North) with 2 stacks of golden loaves
  const showbread = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 0.95), mats.gildedGold);
  showbread.position.set(bodyX + 6.5, sancBaseY + 1.65, -3.2);
  const loaf1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 10), mats.gildedGold);
  loaf1.position.set(bodyX + 6.1, sancBaseY + 2.55, -3.2);
  const loaf2 = loaf1.clone();
  loaf2.position.x = bodyX + 6.9;
  group.add(showbread, loaf1, loaf2);

  // Golden Altar of Incense (Center before the Veil)
  const incenseAltar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.75, 1.05), mats.gildedGold);
  incenseAltar.position.set(bodyX + 1.6, sancBaseY + 1.88, 0);
  const incenseEmber = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.2, 8), mats.emberGlow);
  incenseEmber.position.set(bodyX + 1.6, sancBaseY + 2.82, 0);
  group.add(incenseAltar, incenseEmber);

  return group;
}
