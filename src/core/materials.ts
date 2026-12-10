import * as THREE from 'three';

export interface MuseumMaterialSet {
  ashlarWall: THREE.MeshStandardMaterial;
  dressedLimestone: THREE.MeshStandardMaterial;
  marbleWhite: THREE.MeshPhysicalMaterial;
  gildedGold: THREE.MeshPhysicalMaterial;
  corinthianBronze: THREE.MeshStandardMaterial;
  metalRoof: THREE.MeshStandardMaterial;
  plasterHouse: THREE.MeshStandardMaterial;
  parthianBrick: THREE.MeshStandardMaterial;
  esplanadePaving: THREE.MeshStandardMaterial;
  bedrockTerrain: THREE.MeshStandardMaterial;
  waterPool: THREE.MeshPhysicalMaterial;
  waterNormalMap: THREE.Texture | null;
  foliageOlive: THREE.MeshStandardMaterial;
  foliageCypress: THREE.MeshStandardMaterial;
  scrubBush: THREE.MeshStandardMaterial;
  plinthWood: THREE.MeshStandardMaterial;
  quarryStone: THREE.MeshStandardMaterial;
  sanctuaryInterior: THREE.MeshStandardMaterial;
  darkRecess: THREE.MeshStandardMaterial;
  cedarWood: THREE.MeshStandardMaterial;
  terraceStone: THREE.MeshStandardMaterial;
  veilRoyal: THREE.MeshStandardMaterial;
  tapestryVeil: THREE.MeshStandardMaterial;
  emberGlow: THREE.MeshStandardMaterial;
  linenAwning: THREE.MeshStandardMaterial;
  pilgrimRobe: THREE.MeshStandardMaterial;
}

interface PBRTriplet {
  map: THREE.Texture | null;
  normalMap: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
}

const textureCache = new Map<string, THREE.Texture>();

function getTextureBaseUrl(): string {
  try {
    const base = (import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL ?? './';
    return base.endsWith('/') ? `${base}textures/` : `${base}/textures/`;
  } catch {
    return './textures/';
  }
}

function loadCachedTexture(
  url: string,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.Texture | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  const cacheKey = `${url}|${repeatX}|${repeatY}|${isColor ? 'srgb' : 'lin'}|${anisotropy}`;
  const existing = textureCache.get(cacheKey);
  if (existing) return existing;

  const loader = new THREE.TextureLoader();
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, Math.min(16, anisotropy));
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  textureCache.set(cacheKey, tex);
  return tex;
}

function load4KPBRTriplet(
  name: string,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): PBRTriplet {
  const base = getTextureBaseUrl();
  return {
    map: loadCachedTexture(`${base}${name}_albedo.jpg`, repeatX, repeatY, true, anisotropy),
    normalMap: loadCachedTexture(`${base}${name}_normal.jpg`, repeatX, repeatY, false, anisotropy),
    roughnessMap: loadCachedTexture(
      `${base}${name}_roughness.jpg`,
      repeatX,
      repeatY,
      false,
      anisotropy,
    ),
  };
}

/**
 * Builds the 4K-ready AAA physical PBR material suite for Second Temple Jerusalem.
 * Uses 28 seamless 4096x4096 Albedo, Normal, Roughness, and animated Water Ripple maps
 * with MeshPhysicalMaterial clearcoat & Fresnel specular on Temple marble, 24k gold, and pools.
 * Strictly avoids red terracotta roof tiles on the Royal Stoa (Ritmeyer p. 69; Notley p. 89).
 */
export function createMuseumMaterials(
  clippingPlanes: THREE.Plane[] = [],
  anisotropy = 16,
): MuseumMaterialSet {
  const base = getTextureBaseUrl();
  const ashlar = load4KPBRTriplet('herodian-ashlar-4k', 3, 2, anisotropy);
  const dressed = load4KPBRTriplet('dressed-limestone-4k', 2.5, 2, anisotropy);
  const marble = load4KPBRTriplet('temple-marble-4k', 2, 2, anisotropy);
  const gold = load4KPBRTriplet('gilded-gold-4k', 2, 2, anisotropy);
  const bronze = load4KPBRTriplet('corinthian-bronze-4k', 2, 2, anisotropy);
  const paving = load4KPBRTriplet('esplanade-paving-4k', 1, 1, anisotropy);
  const metalRoofTex = load4KPBRTriplet('metal-roof-4k', 10, 2, anisotropy);
  const plaster = load4KPBRTriplet('plaster-house-4k', 1.5, 1.5, anisotropy);
  const bedrock = load4KPBRTriplet('bedrock-terrain-4k', 28, 28, anisotropy);
  const terraceTex = load4KPBRTriplet('herodian-ashlar-4k', 2, 1, anisotropy);
  const waterNormalMap = loadCachedTexture(
    `${base}water-ripple-4k_normal.jpg`,
    5,
    5,
    false,
    anisotropy,
  );

  return {
    ashlarWall: new THREE.MeshStandardMaterial({
      color: '#efe5d2',
      map: ashlar.map,
      normalMap: ashlar.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: ashlar.roughnessMap,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.9,
    }),
    dressedLimestone: new THREE.MeshStandardMaterial({
      color: '#f3ebdc',
      map: dressed.map,
      normalMap: dressed.normalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: dressed.roughnessMap,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.95,
      clippingPlanes,
    }),
    // Physical cut-stone sheen for Herod's Temple Sanctuary & Corinthian columns
    marbleWhite: new THREE.MeshPhysicalMaterial({
      color: '#fcf9f3',
      map: marble.map,
      normalMap: marble.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: marble.roughnessMap,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.15,
      clippingPlanes,
    }),
    // Radiant sunlit 24k hammered gold leaf calibrated for HDR Bloom & physical sky reflection
    gildedGold: new THREE.MeshPhysicalMaterial({
      color: '#ffe078',
      emissive: '#6e4c0e',
      emissiveIntensity: 0.28,
      map: gold.map,
      normalMap: gold.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: gold.roughnessMap,
      roughness: 0.22,
      metalness: 0.82,
      clearcoat: 0.35,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.45,
      clippingPlanes,
    }),
    corinthianBronze: new THREE.MeshStandardMaterial({
      color: '#d6a45c',
      emissive: '#382208',
      emissiveIntensity: 0.14,
      map: bronze.map,
      normalMap: bronze.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: bronze.roughnessMap,
      roughness: 0.32,
      metalness: 0.72,
      envMapIntensity: 1.2,
      clippingPlanes,
    }),
    // Weathered standing-seam lead-copper slate roof for Royal Stoa (NO terracotta tiles before AD 70)
    metalRoof: new THREE.MeshStandardMaterial({
      color: '#717d7a',
      map: metalRoofTex.map,
      normalMap: metalRoofTex.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: metalRoofTex.roughnessMap,
      roughness: 0.42,
      metalness: 0.56,
      envMapIntensity: 1.15,
    }),
    plasterHouse: new THREE.MeshStandardMaterial({
      color: '#eee3cf',
      map: plaster.map,
      normalMap: plaster.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: plaster.roughnessMap,
      roughness: 0.92,
      metalness: 0.01,
      envMapIntensity: 0.85,
    }),
    // Warm ochre fired/mud-brick plaster for Queen Helena of Adiabene's Parthian-style palaces
    parthianBrick: new THREE.MeshStandardMaterial({
      color: '#cfa374',
      map: plaster.map,
      normalMap: dressed.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: plaster.roughnessMap,
      roughness: 0.9,
      metalness: 0.01,
      envMapIntensity: 0.82,
    }),
    esplanadePaving: new THREE.MeshStandardMaterial({
      color: '#efe7d8',
      map: paving.map,
      normalMap: paving.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: paving.roughnessMap,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.9,
    }),
    bedrockTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: bedrock.map,
      normalMap: bedrock.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: bedrock.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.75,
    }),
    // Animated 4K normal-mapped physical water with Fresnel sky reflections
    waterPool: new THREE.MeshPhysicalMaterial({
      color: '#1e5f6e',
      normalMap: waterNormalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.07,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.333,
      reflectivity: 0.95,
      envMapIntensity: 1.6,
    }),
    waterNormalMap,
    foliageOlive: new THREE.MeshStandardMaterial({
      color: '#5a6845',
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.7,
    }),
    foliageCypress: new THREE.MeshStandardMaterial({
      color: '#34472d',
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.65,
    }),
    scrubBush: new THREE.MeshStandardMaterial({
      color: '#6b7048',
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.6,
    }),
    plinthWood: new THREE.MeshStandardMaterial({
      color: '#241e18',
      roughness: 0.65,
      metalness: 0.08,
    }),
    quarryStone: new THREE.MeshStandardMaterial({
      color: '#dcd0b8',
      map: bedrock.map,
      normalMap: bedrock.normalMap,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.94,
      metalness: 0.0,
    }),
    sanctuaryInterior: new THREE.MeshStandardMaterial({
      color: '#e8c47a',
      emissive: '#3d2a0a',
      emissiveIntensity: 0.18,
      map: gold.map,
      normalMap: gold.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.4,
      metalness: 0.45,
      side: THREE.DoubleSide,
      clippingPlanes,
    }),
    darkRecess: new THREE.MeshStandardMaterial({
      color: '#191410',
      roughness: 0.96,
      metalness: 0.02,
      clippingPlanes,
    }),
    cedarWood: new THREE.MeshStandardMaterial({
      color: '#69492f',
      roughness: 0.86,
      metalness: 0.03,
      clippingPlanes,
    }),
    terraceStone: new THREE.MeshStandardMaterial({
      color: '#ddd0b7',
      map: terraceTex.map,
      normalMap: terraceTex.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: terraceTex.roughnessMap,
      roughness: 0.92,
      metalness: 0.02,
    }),
    veilRoyal: new THREE.MeshStandardMaterial({
      color: '#4c265e',
      roughness: 0.82,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    // Outer Babylonian woven tapestry hanging at the Sanctuary Porch entrance (Josephus War 5.212)
    tapestryVeil: new THREE.MeshStandardMaterial({
      color: '#632442',
      emissive: '#220b18',
      emissiveIntensity: 0.12,
      roughness: 0.84,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    // HDR emissive fire embers triggering subtle Bloom
    emberGlow: new THREE.MeshStandardMaterial({
      color: '#ff6e26',
      emissive: '#ff5514',
      emissiveIntensity: 2.8,
      roughness: 0.5,
      toneMapped: false,
    }),
    linenAwning: new THREE.MeshStandardMaterial({
      color: '#dfd0b4',
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    pilgrimRobe: new THREE.MeshStandardMaterial({
      color: '#e6dcc8',
      roughness: 0.92,
      metalness: 0.0,
    }),
  };
}
