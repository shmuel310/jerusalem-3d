import * as THREE from 'three';
import { SANCTUARY, TEMPLE_MOUNT } from '../core/constants';
import { MuseumMaterialSet } from '../core/materials';

export interface SanctuaryBuildOptions {
  showRoofs: boolean;
}

/**
 * Pure Three.js builder for Herod's Temple Sanctuary & Inner Sacred Precinct
 * grounded in Ritmeyer (pp. 26-30, 122-125) and Mishnah Middot 1:1-5:4.
 * Oriented facing East (+X) with Ritmeyer's 4.223-degree skew over es-Sakhra (0, 0).
 * Includes full cutaway interior: Foundation Stone (es-Sakhra), Veil, Menorah,
 * Table of Showbread, Altar of Incense, Laver, and Place of Slaughtering.
 */
export function buildSanctuaryGroup(
  mats: MuseumMaterialSet,
  opts: SanctuaryBuildOptions,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'HerodsTempleSanctuary';
  group.position.set(0, TEMPLE_MOUNT.esplanadeY + 0.1, 0);
  group.rotation.y = TEMPLE_MOUNT.sacredSquareSkewRad;

  // 1. Soreg (stone balustrade warning Gentiles) & 12-step Hel Terrace
  const soregN = new THREE.Mesh(
    new THREE.BoxGeometry(SANCTUARY.innerCourtLength + 115, 1.8, 1.2),
    mats.dressedLimestone,
  );
  soregN.position.set(42, 0.9, -(SANCTUARY.innerCourtWidth / 2 + 22));
  const soregS = soregN.clone();
  soregS.position.z = SANCTUARY.innerCourtWidth / 2 + 22;
  const soregE = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 1.8, SANCTUARY.innerCourtWidth + 44),
    mats.dressedLimestone,
  );
  soregE.position.set(42 + (SANCTUARY.innerCourtLength + 115) / 2, 0.9, 0);
  group.add(soregN, soregS, soregE);

  const chelBase = new THREE.Mesh(
    new THREE.BoxGeometry(SANCTUARY.innerCourtLength + 92, 3.2, SANCTUARY.innerCourtWidth + 28),
    mats.dressedLimestone,
  );
  chelBase.position.set(42, 1.6, 0);
  chelBase.receiveShadow = true;
  chelBase.name = 'HelTerrace';
  group.add(chelBase);

  // Outer Sanctuary Court Enclosure Walls (Court of the Women + Inner Court)
  const courtY = 3.2;
  const totalLen = SANCTUARY.innerCourtLength + SANCTUARY.courtOfWomenSize; // ~169 m E-W
  const courtW = SANCTUARY.innerCourtWidth; // ~70.9 m N-S
  const wallH = 14.5;
  const wallT = 3.2;

  const addWall = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.dressedLimestone);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  };

  addWall(totalLen, wallH, wallT, 38, courtY + wallH / 2, -courtW / 2);
  addWall(totalLen, wallH, wallT, 38, courtY + wallH / 2, courtW / 2);
  addWall(wallT, wallH, courtW, 38 - totalLen / 2, courtY + wallH / 2, 0);
  addWall(wallT, wallH, courtW, 38 + totalLen / 2, courtY + wallH / 2, 0);

  // Dividing wall between Court of the Women (East) and Court of Israel/Priests (West) + Nicanor Gate
  const nicanorX = 38 + totalLen / 2 - SANCTUARY.courtOfWomenSize;
  addWall(wallT, wallH + 2, courtW, nicanorX, courtY + (wallH + 2) / 2, 0);

  const nicanorGate = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 13.5, 11.5),
    mats.corinthianBronze,
  );
  nicanorGate.position.set(nicanorX + 1.2, courtY + 6.75, 0);
  nicanorGate.castShadow = true;
  nicanorGate.name = 'NicanorGate';
  group.add(nicanorGate);

  const steps15 = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 11.5, 2.8, 16, 1, false, 0, Math.PI),
    mats.marbleWhite,
  );
  steps15.position.set(nicanorX + 2.5, courtY + 1.4, 0);
  group.add(steps15);

  // 4 Corner Chambers of the Court of the Women (Lepers NW, Woodshed NE, Oil SW, Nazarites SE)
  const cwCenterX = nicanorX + SANCTUARY.courtOfWomenSize / 2;
  const chamberSize = 18;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ch = new THREE.Mesh(
        new THREE.BoxGeometry(chamberSize, 10.5, chamberSize),
        mats.dressedLimestone,
      );
      ch.position.set(
        cwCenterX + sx * (SANCTUARY.courtOfWomenSize / 2 - chamberSize / 2 - 2),
        courtY + 5.25,
        sz * (courtW / 2 - chamberSize / 2 - 2),
      );
      ch.castShadow = true;
      ch.receiveShadow = true;
      group.add(ch);
    }
  }

  // 2. Altar of Burnt Sacrifice (32x32x15 royal cubits) + South Ramp + Laver + Slaughtering Floor
  const altarX = nicanorX - 24;
  const altar = new THREE.Mesh(
    new THREE.BoxGeometry(SANCTUARY.altarSize, SANCTUARY.altarHeight, SANCTUARY.altarSize),
    mats.marbleWhite,
  );
  altar.position.set(altarX, courtY + 2.5 + SANCTUARY.altarHeight / 2, 0);
  altar.castShadow = true;
  altar.receiveShadow = true;
  altar.name = 'AltarOfBurntSacrifice';
  group.add(altar);

  const ramp = new THREE.Mesh(new THREE.BoxGeometry(8.4, 5.0, 16.8), mats.dressedLimestone);
  ramp.position.set(altarX, courtY + 4.2, SANCTUARY.altarSize / 2 + 7.5);
  ramp.rotation.x = 0.34;
  group.add(ramp);

  // Bronze Laver (between Porch and Altar, SW)
  const laver = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.4, 3.2, 12), mats.corinthianBronze);
  laver.position.set(altarX - 13, courtY + 1.6, 11);
  laver.name = 'BronzeLaver';
  group.add(laver);

  // Place of Slaughtering (north of Altar: marble tables & pillars)
  for (let i = 0; i < 4; i++) {
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.4, 2.5), mats.marbleWhite);
    table.position.set(altarX - 6 + i * 5, courtY + 0.7, -18);
    group.add(table);
  }

  // 3. Herod's Temple Sanctuary centered over es-Sakhra (0, 0)
  const sancX = altarX - 36;
  const sancBaseY = courtY + SANCTUARY.foundationHeight;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(SANCTUARY.bodyLength + 8, SANCTUARY.foundationHeight + 2.5, SANCTUARY.facadeWidth + 4),
    mats.marbleWhite,
  );
  plinth.position.set(sancX, courtY + (SANCTUARY.foundationHeight + 2.5) / 2, 0);
  plinth.receiveShadow = true;
  group.add(plinth);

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

  const goldFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, SANCTUARY.facadeHeight - 4, SANCTUARY.facadeWidth - 4),
    mats.gildedGold,
  );
  goldFront.position.set(facadeX + facadeDepth / 2 + 0.3, sancBaseY + SANCTUARY.facadeHeight / 2, 0);
  group.add(goldFront);

  // 4 Whitewashed Corinthian Columns on the Sanctuary Front
  for (const cz of [-20, -10.5, 10.5, 20]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.45, SANCTUARY.facadeHeight - 6, 12),
      mats.marbleWhite,
    );
    col.position.set(facadeX + facadeDepth / 2 + 1.6, sancBaseY + (SANCTUARY.facadeHeight - 6) / 2, cz);
    col.castShadow = true;
    group.add(col);
  }

  const doorway = new THREE.Mesh(new THREE.BoxGeometry(2.4, 21, 10.5), mats.sanctuaryInterior);
  doorway.position.set(facadeX + facadeDepth / 2 + 0.5, sancBaseY + 10.5, 0);
  group.add(doorway);

  // Golden Vine over the Porch entrance (John 15:1; Ritmeyer p. 122)
  const goldenVine = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.45, 8, 16, Math.PI), mats.gildedGold);
  goldenVine.position.set(facadeX + facadeDepth / 2 + 1.0, sancBaseY + 21.5, 0);
  goldenVine.rotation.y = Math.PI / 2;
  group.add(goldenVine);

  const goldenCrown = new THREE.Mesh(
    new THREE.BoxGeometry(facadeDepth + 1.2, 2.0, SANCTUARY.facadeWidth + 1.2),
    mats.gildedGold,
  );
  goldenCrown.position.set(facadeX, sancBaseY + SANCTUARY.facadeHeight + 1.0, 0);
  group.add(goldenCrown);

  // Narrower rear Sanctuary ("like a lion": 70 cubits wide)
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

  const upperBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyLen - 2, opts.showRoofs ? 20.5 : 17.5, SANCTUARY.upperWidth),
    mats.marbleWhite,
  );
  upperBody.position.set(bodyX, sancBaseY + 32 + 10.25, 0);
  upperBody.castShadow = true;
  group.add(upperBody);

  // 4. Cutaway Interior (Holy Place, Veil, Empty Holy of Holies + Foundation Stone es-Sakhra)
  const interiorChamber = new THREE.Mesh(
    new THREE.BoxGeometry(32, 21, 10.5),
    mats.sanctuaryInterior,
  );
  interiorChamber.position.set(bodyX + 2, sancBaseY + 11.5, 0);
  group.add(interiorChamber);

  // Double Veil (Parochet) dividing Holy Place (20x40c) from Holy of Holies (20x20c)
  const veil = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 20.5, 10.2),
    new THREE.MeshStandardMaterial({ color: '#4a2e68', roughness: 0.8 }),
  );
  veil.position.set(bodyX - 2.5, sancBaseY + 11.2, 0);
  group.add(veil);

  // Exposed Foundation Stone (es-Sakhra: 13 x 17 m, rising 2.75 m inside empty Holy of Holies)
  const foundationStone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(4.5, 1),
    mats.quarryStone,
  );
  foundationStone.scale.set(1.4, 0.55, 1.8);
  foundationStone.position.set(bodyX - 9, sancBaseY + 1.5, 0);
  foundationStone.name = 'FoundationStoneEsSakhra';
  group.add(foundationStone);

  // Golden Menorah (South), Table of Showbread (North), Altar of Incense (Center)
  const menorah = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.75, 2.2, 8), mats.gildedGold);
  menorah.position.set(bodyX + 6, sancBaseY + 2.1, 3.2);
  const showbread = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.3, 0.9), mats.gildedGold);
  showbread.position.set(bodyX + 6, sancBaseY + 1.65, -3.2);
  const incenseAltar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 1.0), mats.gildedGold);
  incenseAltar.position.set(bodyX + 1.5, sancBaseY + 1.8, 0);
  group.add(menorah, showbread, incenseAltar);

  return group;
}
