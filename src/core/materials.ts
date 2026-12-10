import * as THREE from 'three';

export interface MuseumMaterialSet {
  ashlarWall: THREE.MeshStandardMaterial;
  dressedLimestone: THREE.MeshStandardMaterial;
  marbleWhite: THREE.MeshStandardMaterial;
  gildedGold: THREE.MeshStandardMaterial;
  corinthianBronze: THREE.MeshStandardMaterial;
  metalRoof: THREE.MeshStandardMaterial;
  plasterHouse: THREE.MeshStandardMaterial;
  esplanadePaving: THREE.MeshStandardMaterial;
  bedrockTerrain: THREE.MeshStandardMaterial;
  waterPool: THREE.MeshStandardMaterial;
  foliageOlive: THREE.MeshStandardMaterial;
  foliageCypress: THREE.MeshStandardMaterial;
  plinthWood: THREE.MeshStandardMaterial;
  quarryStone: THREE.MeshStandardMaterial;
  sanctuaryInterior: THREE.MeshStandardMaterial;
  darkRecess: THREE.MeshStandardMaterial;
  cedarWood: THREE.MeshStandardMaterial;
  terraceStone: THREE.MeshStandardMaterial;
  veilRoyal: THREE.MeshStandardMaterial;
  emberGlow: THREE.MeshStandardMaterial;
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
 * Builds the 4K-ready photographic PBR material suite for Second Temple Jerusalem.
 * All 9 primary architectural & geological materials use seamless 4096x4096 Albedo,
 * Normal, and Roughness maps with anisotropic filtering.
 * Strictly avoids red terracotta roof tiles on the Royal Stoa (Ritmeyer p. 69; Notley p. 89).
 */
export function createMuseumMaterials(
  clippingPlanes: THREE.Plane[] = [],
  anisotropy = 16,
): MuseumMaterialSet {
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

  return {
    ashlarWall: new THREE.MeshStandardMaterial({
      color: '#efe5d2',
      map: ashlar.map,
      normalMap: ashlar.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: ashlar.roughnessMap,
      roughness: 0.9,
      metalness: 0.02,
    }),
    dressedLimestone: new THREE.MeshStandardMaterial({
      color: '#f3ebdc',
      map: dressed.map,
      normalMap: dressed.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: dressed.roughnessMap,
      roughness: 0.84,
      metalness: 0.02,
      clippingPlanes,
    }),
    marbleWhite: new THREE.MeshStandardMaterial({
      color: '#fbf8f2',
      map: marble.map,
      normalMap: marble.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: marble.roughnessMap,
      roughness: 0.36,
      metalness: 0.05,
      clippingPlanes,
    }),
    // Radiant sunlit 24k hammered gold leaf (calibrated for bright IBL so it gleams gold, never dark brown)
    gildedGold: new THREE.MeshStandardMaterial({
      color: '#ffd966',
      emissive: '#593e0c',
      emissiveIntensity: 0.24,
      map: gold.map,
      normalMap: gold.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: gold.roughnessMap,
      roughness: 0.26,
      metalness: 0.72,
      clippingPlanes,
    }),
    corinthianBronze: new THREE.MeshStandardMaterial({
      color: '#d4a259',
      emissive: '#33200a',
      emissiveIntensity: 0.14,
      map: bronze.map,
      normalMap: bronze.normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      roughnessMap: bronze.roughnessMap,
      roughness: 0.34,
      metalness: 0.68,
      clippingPlanes,
    }),
    // Weathered standing-seam lead-copper slate roof for Royal Stoa (NO terracotta tiles before AD 70)
    metalRoof: new THREE.MeshStandardMaterial({
      color: '#737f7c',
      map: metalRoofTex.map,
      normalMap: metalRoofTex.normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: metalRoofTex.roughnessMap,
      roughness: 0.44,
      metalness: 0.52,
    }),
    plasterHouse: new THREE.MeshStandardMaterial({
      color: '#eee3cf',
      map: plaster.map,
      normalMap: plaster.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: plaster.roughnessMap,
      roughness: 0.92,
      metalness: 0.01,
    }),
    esplanadePaving: new THREE.MeshStandardMaterial({
      color: '#efe7d8',
      map: paving.map,
      normalMap: paving.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: paving.roughnessMap,
      roughness: 0.84,
      metalness: 0.02,
    }),
    bedrockTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: bedrock.map,
      normalMap: bedrock.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: bedrock.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
    }),
    waterPool: new THREE.MeshStandardMaterial({
      color: '#2e6b78',
      roughness: 0.1,
      metalness: 0.25,
    }),
    foliageOlive: new THREE.MeshStandardMaterial({
      color: '#5a6845',
      roughness: 0.9,
      metalness: 0.0,
    }),
    foliageCypress: new THREE.MeshStandardMaterial({
      color: '#34472d',
      roughness: 0.92,
      metalness: 0.0,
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
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.94,
      metalness: 0.0,
    }),
    sanctuaryInterior: new THREE.MeshStandardMaterial({
      color: '#e6c278',
      emissive: '#3a280a',
      emissiveIntensity: 0.16,
      map: gold.map,
      normalMap: gold.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.42,
      metalness: 0.42,
      side: THREE.DoubleSide,
      clippingPlanes,
    }),
    darkRecess: new THREE.MeshStandardMaterial({
      color: '#1f1914',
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
    emberGlow: new THREE.MeshStandardMaterial({
      color: '#d9531e',
      emissive: '#ff5e1a',
      emissiveIntensity: 1.4,
      roughness: 0.7,
    }),
  };
}
