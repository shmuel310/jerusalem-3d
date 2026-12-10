import * as THREE from 'three';

export interface MuseumMaterialSet {
  ashlarWall: THREE.MeshStandardMaterial;
  dressedLimestone: THREE.MeshStandardMaterial;
  wornStepStone: THREE.MeshStandardMaterial;
  marbleWhite: THREE.MeshPhysicalMaterial;
  gildedGold: THREE.MeshPhysicalMaterial;
  corinthianBronze: THREE.MeshStandardMaterial;
  metalRoof: THREE.MeshStandardMaterial;
  plasterHouse: THREE.MeshStandardMaterial;
  parthianBrick: THREE.MeshStandardMaterial;
  esplanadePaving: THREE.MeshPhysicalMaterial;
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
  terracottaJar: THREE.MeshStandardMaterial;
  woolAnimal: THREE.MeshStandardMaterial;
  donkeyCoat: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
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

/** Loads CC0 scanned 1K PBR triplets downloaded from Poly Haven (public/textures/cc0/). */
function loadCC0PBRTriplet(
  assetId: string,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): PBRTriplet {
  const base = `${getTextureBaseUrl()}cc0/`;
  return {
    map: loadCachedTexture(`${base}${assetId}_diff_1k.jpg`, repeatX, repeatY, true, anisotropy),
    normalMap: loadCachedTexture(
      `${base}${assetId}_nor_gl_1k.jpg`,
      repeatX,
      repeatY,
      false,
      anisotropy,
    ),
    roughnessMap: loadCachedTexture(
      `${base}${assetId}_rough_1k.jpg`,
      repeatX,
      repeatY,
      false,
      anisotropy,
    ),
  };
}

/**
 * Injects world-space dual-octave procedural weathering & macro-variation into architectural PBR
 * materials so large ashlar walls and courtyard flagstones never visibly tile or repeat.
 */
function applyAntiTilingVariation(
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
  opts: { scale?: number; colorStrength?: number; roughStrength?: number; key: string },
): void {
  const scale = opts.scale ?? 0.045;
  const colorStrength = opts.colorStrength ?? 0.14;
  const roughStrength = opts.roughStrength ?? 0.12;

  material.customProgramCacheKey = () => `anti-tile-v3-${opts.key}`;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vMacroWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vec4 macroWp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  macroWp = instanceMatrix * macroWp;
#endif
macroWp = modelMatrix * macroWp;
vMacroWorldPos = macroWp.xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vMacroWorldPos;
float macroHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float macroNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(macroHash(i + vec3(0,0,0)), macroHash(i + vec3(1,0,0)), f.x),
        mix(macroHash(i + vec3(0,1,0)), macroHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(macroHash(i + vec3(0,0,1)), macroHash(i + vec3(1,0,1)), f.x),
        mix(macroHash(i + vec3(0,1,1)), macroHash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float n1 = macroNoise(vMacroWorldPos * ${scale.toFixed(4)});
  float n2 = macroNoise(vMacroWorldPos * ${(scale * 2.75).toFixed(4)} + vec3(13.7, 7.3, 29.1));
  float macroVal = (n1 * 0.65 + n2 * 0.35) - 0.5;
  vec3 warmShift = mix(vec3(0.95, 0.93, 0.90), vec3(1.06, 1.02, 0.96), n1);
  diffuseColor.rgb *= warmShift * (1.0 + macroVal * ${colorStrength.toFixed(3)});
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
{
  float nr = macroNoise(vMacroWorldPos * ${(scale * 1.9).toFixed(4)} + vec3(5.2, 19.4, 3.8)) - 0.5;
  roughnessFactor = clamp(roughnessFactor + nr * ${roughStrength.toFixed(3)}, 0.12, 0.99);
}`,
      );
  };
}

/**
 * Multi-scale rotated non-harmonic UV terrain sampler + Judean limestone contour strata.
 * Samples the soil albedo at 3 non-harmonic scales rotated by 37° and 71° and blends them
 * with smooth world-space FBM noise so aerial & close-up land views show zero tiling patterns.
 */
function applyTerrainAntiTiling(material: THREE.MeshStandardMaterial): void {
  material.customProgramCacheKey = () => 'terrain-no-tile-v3-2';
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vTerrainWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vTerrainWorldPos;
float tHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float tNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = tHash(i);
  float b = tHash(i + vec2(1.0, 0.0));
  float c = tHash(i + vec2(0.0, 1.0));
  float d = tHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
vec2 tRot(vec2 uv, float c, float s) {
  return vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
}`,
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
  vec2 wXZ = vTerrainWorldPos.xz;
  float blend1 = tNoise(wXZ * 0.0085 + vec2(3.1, 7.4));
  float blend2 = tNoise(wXZ * 0.0038 + vec2(19.3, 11.2));
  float macroPatch = tNoise(wXZ * 0.0024 + vec2(41.7, 23.9)) * 0.65
                   + tNoise(wXZ * 0.011 + vec2(5.2, 13.8)) * 0.35;

  // 3 non-harmonic rotated scales eliminate all grid/polka-dot repetition
  vec2 uvA = vMapUv * 1.0;
  vec2 uvB = tRot(vMapUv * 0.43, 0.7986, 0.6018) + vec2(0.37, 0.61);
  vec2 uvC = tRot(vMapUv * 0.17, 0.3256, 0.9455) + vec2(0.71, 0.23);

  vec4 texA = texture2D(map, uvA);
  vec4 texB = texture2D(map, uvB);
  vec4 texC = texture2D(map, uvC);

  vec4 sampledDiffuseColor = mix(mix(texA, texB, smoothstep(0.25, 0.75, blend1)), texC, 0.42 * smoothstep(0.2, 0.8, blend2));

  // Subtle Judean limestone contour strata & dry Mediterranean earth patches
  float strata = sin(vTerrainWorldPos.y * 0.26 + macroPatch * 3.2) * 0.5 + 0.5;
  vec3 limestoneTint = vec3(1.12, 1.07, 0.96);
  vec3 terraRossaTint = vec3(0.94, 0.86, 0.76);
  vec3 groundTint = mix(terraRossaTint, limestoneTint, macroPatch * 0.7 + strata * 0.3);
  sampledDiffuseColor.rgb *= groundTint;

  diffuseColor *= sampledDiffuseColor;
#endif`,
      );
  };
}

/**
 * Builds the v3.0 Realistic PBR material suite for Second Temple Jerusalem.
 * Combines real CC0 photogrammetry scans from Poly Haven (sandstone ashlar, dressed limestone,
 * courtyard stone tiles, fine-grained Judean soil/dirt, weathered cedar wood, woven linen)
 * with world-space anti-tiling shaders, plus 4K specialty maps for marble, 24k gold, bronze,
 * metal roofing, plaster, and animated water ripples.
 * Strictly avoids red terracotta roof tiles on the Royal Stoa (Ritmeyer p. 69; Notley p. 89).
 */
export function createMuseumMaterials(
  clippingPlanes: THREE.Plane[] = [],
  anisotropy = 16,
): MuseumMaterialSet {
  const base = getTextureBaseUrl();

  // CC0 Poly Haven scanned photogrammetry triplets
  const cc0Ashlar = loadCC0PBRTriplet('sandstone_blocks_05', 3.5, 2.5, anisotropy);
  const cc0Dressed = loadCC0PBRTriplet('white_sandstone_blocks_02', 2.5, 2.0, anisotropy);
  const cc0Steps = loadCC0PBRTriplet('white_sandstone_blocks_02', 3.0, 1.5, anisotropy);
  const cc0Paving = loadCC0PBRTriplet('stone_tiles_02', 2.0, 2.0, anisotropy);
  const cc0Dirt = loadCC0PBRTriplet('dirt', 18, 18, anisotropy);
  const cc0Rocks = loadCC0PBRTriplet('rocks_ground_02', 2, 2, anisotropy);
  const cc0Wood = loadCC0PBRTriplet('weathered_brown_planks', 2, 2, anisotropy);
  const cc0Fabric = loadCC0PBRTriplet('fabric_pattern_07', 2, 2, anisotropy);
  const cc0Terrace = loadCC0PBRTriplet('sandstone_blocks_05', 2.2, 1.4, anisotropy);

  // Retained 4K specialty maps
  const marble = load4KPBRTriplet('temple-marble-4k', 2, 2, anisotropy);
  const gold = load4KPBRTriplet('gilded-gold-4k', 2, 2, anisotropy);
  const bronze = load4KPBRTriplet('corinthian-bronze-4k', 2, 2, anisotropy);
  const metalRoofTex = load4KPBRTriplet('metal-roof-4k', 10, 2, anisotropy);
  const plaster = load4KPBRTriplet('plaster-house-4k', 1.5, 1.5, anisotropy);
  const waterNormalMap = loadCachedTexture(
    `${base}water-ripple-4k_normal.jpg`,
    6,
    6,
    false,
    anisotropy,
  );

  const ashlarWall = new THREE.MeshStandardMaterial({
    color: '#e8d7bc',
    map: cc0Ashlar.map,
    normalMap: cc0Ashlar.normalMap,
    normalScale: new THREE.Vector2(1.35, 1.35),
    roughnessMap: cc0Ashlar.roughnessMap,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.95,
  });
  applyAntiTilingVariation(ashlarWall, {
    key: 'ashlar',
    scale: 0.032,
    colorStrength: 0.18,
    roughStrength: 0.14,
  });

  const dressedLimestone = new THREE.MeshStandardMaterial({
    color: '#f2e8d6',
    map: cc0Dressed.map,
    normalMap: cc0Dressed.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: cc0Dressed.roughnessMap,
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 1.0,
    clippingPlanes,
  });
  applyAntiTilingVariation(dressedLimestone, {
    key: 'dressed',
    scale: 0.048,
    colorStrength: 0.14,
    roughStrength: 0.12,
  });

  const wornStepStone = new THREE.MeshStandardMaterial({
    color: '#eadcc3',
    map: cc0Steps.map,
    normalMap: cc0Steps.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: cc0Steps.roughnessMap,
    roughness: 0.64,
    metalness: 0.03,
    envMapIntensity: 1.1,
  });
  applyAntiTilingVariation(wornStepStone, {
    key: 'worn-steps',
    scale: 0.09,
    colorStrength: 0.16,
    roughStrength: 0.18,
  });

  // Sun-polished Herodian inlaid limestone paving with subtle clearcoat glaze for golden-hour reflections
  const esplanadePaving = new THREE.MeshPhysicalMaterial({
    color: '#ede0c8',
    map: cc0Paving.map,
    normalMap: cc0Paving.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: cc0Paving.roughnessMap,
    roughness: 0.56,
    metalness: 0.03,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    envMapIntensity: 1.18,
  });
  applyAntiTilingVariation(esplanadePaving, {
    key: 'esplanade',
    scale: 0.04,
    colorStrength: 0.16,
    roughStrength: 0.22,
  });

  // Non-repeating Judean limestone & dry earth terrain using fine-grained CC0 dirt + 3-scale rotated blending
  const bedrockTerrain = new THREE.MeshStandardMaterial({
    vertexColors: true,
    color: '#e8dcc6',
    map: cc0Dirt.map,
    normalMap: cc0Dirt.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: cc0Dirt.roughnessMap,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.72,
  });
  applyTerrainAntiTiling(bedrockTerrain);

  const plasterHouse = new THREE.MeshStandardMaterial({
    color: '#eee2cd',
    map: plaster.map,
    normalMap: plaster.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: plaster.roughnessMap,
    roughness: 0.91,
    metalness: 0.01,
    envMapIntensity: 0.88,
  });
  applyAntiTilingVariation(plasterHouse, {
    key: 'plaster',
    scale: 0.055,
    colorStrength: 0.14,
    roughStrength: 0.1,
  });

  const terraceStone = new THREE.MeshStandardMaterial({
    color: '#dacab0',
    map: cc0Terrace.map,
    normalMap: cc0Terrace.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: cc0Terrace.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.85,
  });
  applyAntiTilingVariation(terraceStone, {
    key: 'terrace',
    scale: 0.05,
    colorStrength: 0.16,
    roughStrength: 0.12,
  });

  return {
    ashlarWall,
    dressedLimestone,
    wornStepStone,
    marbleWhite: new THREE.MeshPhysicalMaterial({
      color: '#fcf8f0',
      map: marble.map,
      normalMap: marble.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: marble.roughnessMap,
      roughness: 0.32,
      metalness: 0.04,
      clearcoat: 0.3,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.25,
      clippingPlanes,
    }),
    gildedGold: new THREE.MeshPhysicalMaterial({
      color: '#ffe078',
      emissive: '#6e4c0e',
      emissiveIntensity: 0.24,
      map: gold.map,
      normalMap: gold.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: gold.roughnessMap,
      roughness: 0.2,
      metalness: 0.86,
      clearcoat: 0.38,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.55,
      clippingPlanes,
    }),
    corinthianBronze: new THREE.MeshStandardMaterial({
      color: '#cfa05c',
      emissive: '#382208',
      emissiveIntensity: 0.12,
      map: bronze.map,
      normalMap: bronze.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: bronze.roughnessMap,
      roughness: 0.3,
      metalness: 0.76,
      envMapIntensity: 1.3,
      clippingPlanes,
    }),
    metalRoof: new THREE.MeshStandardMaterial({
      color: '#717d7a',
      map: metalRoofTex.map,
      normalMap: metalRoofTex.normalMap,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: metalRoofTex.roughnessMap,
      roughness: 0.42,
      metalness: 0.56,
      envMapIntensity: 1.2,
    }),
    plasterHouse,
    parthianBrick: new THREE.MeshStandardMaterial({
      color: '#cfa374',
      map: plaster.map,
      normalMap: cc0Dressed.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: plaster.roughnessMap,
      roughness: 0.9,
      metalness: 0.01,
      envMapIntensity: 0.82,
    }),
    esplanadePaving,
    bedrockTerrain,
    waterPool: new THREE.MeshPhysicalMaterial({
      color: '#1b5d6c',
      normalMap: waterNormalMap,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughness: 0.06,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.333,
      reflectivity: 0.96,
      envMapIntensity: 1.75,
    }),
    waterNormalMap,
    foliageOlive: new THREE.MeshStandardMaterial({
      color: '#5c6b47',
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.75,
    }),
    foliageCypress: new THREE.MeshStandardMaterial({
      color: '#31452b',
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.7,
    }),
    scrubBush: new THREE.MeshStandardMaterial({
      color: '#72764c',
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.65,
    }),
    plinthWood: new THREE.MeshStandardMaterial({
      color: '#241e18',
      roughness: 0.65,
      metalness: 0.08,
    }),
    quarryStone: new THREE.MeshStandardMaterial({
      color: '#d8ccb4',
      map: cc0Rocks.map,
      normalMap: cc0Rocks.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: cc0Rocks.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.8,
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
      color: '#17120e',
      roughness: 0.96,
      metalness: 0.02,
      clippingPlanes,
    }),
    cedarWood: new THREE.MeshStandardMaterial({
      color: '#8c6544',
      map: cc0Wood.map,
      normalMap: cc0Wood.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: cc0Wood.roughnessMap,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.82,
      clippingPlanes,
    }),
    terraceStone,
    veilRoyal: new THREE.MeshStandardMaterial({
      color: '#4c265e',
      map: cc0Fabric.map,
      normalMap: cc0Fabric.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.84,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }),
    tapestryVeil: new THREE.MeshStandardMaterial({
      color: '#6b2645',
      emissive: '#220b18',
      emissiveIntensity: 0.14,
      map: cc0Fabric.map,
      normalMap: cc0Fabric.normalMap,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughness: 0.84,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    emberGlow: new THREE.MeshStandardMaterial({
      color: '#ff6e26',
      emissive: '#ff5514',
      emissiveIntensity: 2.8,
      roughness: 0.5,
      toneMapped: false,
    }),
    linenAwning: new THREE.MeshStandardMaterial({
      color: '#e6d7bd',
      map: cc0Fabric.map,
      normalMap: cc0Fabric.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: cc0Fabric.roughnessMap,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    pilgrimRobe: new THREE.MeshStandardMaterial({
      color: '#e8decb',
      map: cc0Fabric.map,
      normalMap: cc0Fabric.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.9,
      metalness: 0.0,
    }),
    terracottaJar: new THREE.MeshStandardMaterial({
      color: '#b86c47',
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.85,
    }),
    woolAnimal: new THREE.MeshStandardMaterial({
      color: '#dfd8c8',
      roughness: 0.95,
      metalness: 0.0,
    }),
    donkeyCoat: new THREE.MeshStandardMaterial({
      color: '#7c6d5d',
      roughness: 0.94,
      metalness: 0.0,
    }),
    skinTone: new THREE.MeshStandardMaterial({
      color: '#c7956d',
      roughness: 0.78,
      metalness: 0.0,
    }),
  };
}
