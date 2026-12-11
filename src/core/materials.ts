import * as THREE from 'three';

export interface ArchVizUniforms {
  uClayMode: { value: number };
  uGisMode: { value: number };
  uShowContours: { value: number };
  uTime: { value: number };
}

export interface MuseumMaterialSet {
  uniforms: ArchVizUniforms;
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
  roadPaving: THREE.MeshStandardMaterial;
  curbStone: THREE.MeshStandardMaterial;
  bedrockTerrain: THREE.MeshStandardMaterial;
  horizonHills: THREE.MeshStandardMaterial;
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
 * Injects world-space dual-octave procedural weathering, upward sun-bleaching,
 * micro-patina variation, and instant GPU Clay Maquette switching into architectural PBR materials.
 */
function applyArchVizWeathering(
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
  sharedUniforms: ArchVizUniforms,
  opts: {
    scale?: number;
    colorStrength?: number;
    roughStrength?: number;
    clayTone?: [number, number, number];
    key: string;
  },
): void {
  const scale = opts.scale ?? 0.045;
  const colorStrength = opts.colorStrength ?? 0.16;
  const roughStrength = opts.roughStrength ?? 0.14;
  const clay = opts.clayTone ?? [0.89, 0.86, 0.81];

  material.customProgramCacheKey = () => `archviz-weather-v4-${opts.key}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uClayMode = sharedUniforms.uClayMode;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vMacroWorldPos;
varying vec3 vMacroWorldNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vec4 macroWp = vec4(transformed, 1.0);
vec3 macroWn = objectNormal;
#ifdef USE_INSTANCING
  macroWp = instanceMatrix * macroWp;
  macroWn = mat3(instanceMatrix) * macroWn;
#endif
macroWp = modelMatrix * macroWp;
vMacroWorldPos = macroWp.xyz;
vMacroWorldNormal = normalize(mat3(modelMatrix) * macroWn);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uClayMode;
varying vec3 vMacroWorldPos;
varying vec3 vMacroWorldNormal;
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
  float n2 = macroNoise(vMacroWorldPos * ${(scale * 2.85).toFixed(4)} + vec3(13.7, 7.3, 29.1));
  float n3 = macroNoise(vMacroWorldPos * ${(scale * 0.38).toFixed(4)} + vec3(41.2, 11.9, 5.4));
  float macroVal = (n1 * 0.55 + n2 * 0.30 + n3 * 0.15) - 0.5;

  // Warm Jerusalem limestone sun-bleaching on upward faces & subtle dust patina on vertical faces
  float upMask = smoothstep(0.35, 0.92, vMacroWorldNormal.y);
  vec3 warmShift = mix(vec3(0.94, 0.91, 0.87), vec3(1.07, 1.03, 0.97), n1);
  vec3 sunBleach = mix(vec3(0.96, 0.94, 0.91), vec3(1.05, 1.03, 0.99), upMask);
  diffuseColor.rgb *= warmShift * sunBleach * (1.0 + macroVal * ${colorStrength.toFixed(3)});

  // Instant Concept Studio / Blender Clay Maquette mode
  if (uClayMode > 0.01) {
    vec3 clayCol = vec3(${clay[0].toFixed(3)}, ${clay[1].toFixed(3)}, ${clay[2].toFixed(3)}) * (0.95 + n1 * 0.08);
    diffuseColor.rgb = mix(diffuseColor.rgb, clayCol, uClayMode);
  }
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
{
  float nr = macroNoise(vMacroWorldPos * ${(scale * 1.9).toFixed(4)} + vec3(5.2, 19.4, 3.8)) - 0.5;
  roughnessFactor = clamp(roughnessFactor + nr * ${roughStrength.toFixed(3)}, 0.12, 0.99);
  if (uClayMode > 0.01) {
    roughnessFactor = mix(roughnessFactor, 0.88, uClayMode);
  }
}`,
      );
  };
}

/**
 * Concept Studio 3D ArchViz Multi-Layer Terrain Shader:
 *  - Layer 1: 3-scale rotated non-harmonic CC0 Judean soil & olive-grove earth
 *  - Layer 2: Slope-driven exposed Judean limestone cliff strata (CC0 rock texture + sedimentary bands)
 *  - Layer 3: Compacted pale limestone urban ground inside the walled city footprint
 *  - Optional anti-aliased 10m & 50m topographic contour lines (fwidth-filtered) + GIS hypsometric tint
 *  - Instant Clay Maquette terrain mode
 */
function applyConceptStudioTerrainShader(
  material: THREE.MeshStandardMaterial,
  sharedUniforms: ArchVizUniforms,
  rockTexture: THREE.Texture | null,
): void {
  material.customProgramCacheKey = () => 'concept-studio-terrain-v4';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRockMap = { value: rockTexture };
    shader.uniforms.uHasRockMap = { value: rockTexture ? 1.0 : 0.0 };
    shader.uniforms.uClayMode = sharedUniforms.uClayMode;
    shader.uniforms.uGisMode = sharedUniforms.uGisMode;
    shader.uniforms.uShowContours = sharedUniforms.uShowContours;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vTerrainWorldPos;
varying vec3 vTerrainWorldNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D uRockMap;
uniform float uHasRockMap;
uniform float uClayMode;
uniform float uGisMode;
uniform float uShowContours;
varying vec3 vTerrainWorldPos;
varying vec3 vTerrainWorldNormal;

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
  float slope = 1.0 - clamp(vTerrainWorldNormal.y, 0.0, 1.0);
  float elevASL = vTerrainWorldPos.y + 743.0;

  float blend1 = tNoise(wXZ * 0.0085 + vec2(3.1, 7.4));
  float blend2 = tNoise(wXZ * 0.0038 + vec2(19.3, 11.2));
  float macroPatch = tNoise(wXZ * 0.0024 + vec2(41.7, 23.9)) * 0.62
                   + tNoise(wXZ * 0.011 + vec2(5.2, 13.8)) * 0.38;

  // 3 non-harmonic rotated scales eliminate all tiling repetition
  vec2 uvA = vMapUv * 1.0;
  vec2 uvB = tRot(vMapUv * 0.43, 0.7986, 0.6018) + vec2(0.37, 0.61);
  vec2 uvC = tRot(vMapUv * 0.17, 0.3256, 0.9455) + vec2(0.71, 0.23);

  vec4 texA = texture2D(map, uvA);
  vec4 texB = texture2D(map, uvB);
  vec4 texC = texture2D(map, uvC);
  vec4 soilTex = mix(mix(texA, texB, smoothstep(0.25, 0.75, blend1)), texC, 0.42 * smoothstep(0.2, 0.8, blend2));

  // Exposed Judean limestone bedrock cliffs on steep valley slopes
  float cliffMask = smoothstep(0.08, 0.30, slope);
  vec3 cliffCol = soilTex.rgb * vec3(1.18, 1.13, 1.02);
  if (uHasRockMap > 0.5) {
    vec2 rockUv1 = wXZ * 0.032 + vec2(0.0, vTerrainWorldPos.y * 0.045);
    vec2 rockUv2 = tRot(wXZ * 0.014, 0.6, 0.8) + vec2(vTerrainWorldPos.y * 0.025, 0.0);
    vec3 r1 = texture2D(uRockMap, rockUv1).rgb;
    vec3 r2 = texture2D(uRockMap, rockUv2).rgb;
    cliffCol = mix(r1, r2, 0.45) * vec3(1.22, 1.16, 1.04);
  }
  // Horizontal sedimentary limestone strata on cliffs
  float strata = sin(vTerrainWorldPos.y * 0.55 + macroPatch * 4.0) * 0.5 + 0.5;
  cliffCol *= mix(0.86, 1.12, strata);

  // Subtle agricultural stone-terrace contour striping on eastern & southern hillsides
  float eastHill = smoothstep(160.0, 380.0, wXZ.x) * (1.0 - cliffMask);
  float terraceBand = smoothstep(0.78, 0.95, abs(sin(elevASL * 0.52 + blend2 * 0.9)));
  vec3 hillTint = mix(vec3(0.95, 0.88, 0.77), vec3(1.10, 1.05, 0.94), macroPatch);
  vec3 earthCol = soilTex.rgb * hillTint;
  earthCol = mix(earthCol, earthCol * vec3(1.16, 1.12, 1.04), eastHill * terraceBand * 0.35);

  // Compacted pale limestone urban ground inside the walled city footprint
  vec2 cityCenter = vec2(-220.0, 260.0);
  vec2 cityDist = (wXZ - cityCenter) / vec2(460.0, 560.0);
  float urbanMask = (1.0 - smoothstep(0.62, 1.05, length(cityDist))) * (1.0 - cliffMask * 0.65);
  vec3 urbanGround = mix(earthCol, vec3(0.78, 0.72, 0.61) * (0.86 + blend1 * 0.24), 0.58);

  vec3 finalTerrain = mix(earthCol, urbanGround, urbanMask);
  finalTerrain = mix(finalTerrain, cliffCol, cliffMask * 0.88);

  // GIS Hypsometric relief shading mode
  if (uGisMode > 0.01) {
    float hNorm = clamp((elevASL - 610.0) / 215.0, 0.0, 1.0);
    vec3 lowCol = vec3(0.45, 0.53, 0.44);
    vec3 midCol = vec3(0.74, 0.68, 0.55);
    vec3 highCol = vec3(0.88, 0.82, 0.72);
    vec3 hypso = hNorm < 0.5
      ? mix(lowCol, midCol, hNorm * 2.0)
      : mix(midCol, highCol, (hNorm - 0.5) * 2.0);
    hypso *= (1.0 - cliffMask * 0.22);
    finalTerrain = mix(finalTerrain, hypso, uGisMode * 0.78);
  }

  // Architectural Clay Maquette mode
  if (uClayMode > 0.01) {
    vec3 clayTerr = mix(vec3(0.82, 0.79, 0.74), vec3(0.88, 0.85, 0.80), clamp((elevASL - 620.0) / 190.0, 0.0, 1.0));
    clayTerr *= (1.0 - cliffMask * 0.12);
    finalTerrain = mix(finalTerrain, clayTerr, uClayMode);
  }

  // Crisp anti-aliased 10m minor & 50m major topographic contour lines (Concept Studio GIS signature)
  if (uShowContours > 0.5 || uGisMode > 0.5) {
    float c10 = elevASL / 10.0;
    float f10 = abs(fract(c10 - 0.5) - 0.5) / max(0.0001, fwidth(c10));
    float line10 = 1.0 - smoothstep(0.6, 1.55, f10);

    float c50 = elevASL / 50.0;
    float f50 = abs(fract(c50 - 0.5) - 0.5) / max(0.0001, fwidth(c50));
    float line50 = 1.0 - smoothstep(0.8, 1.9, f50);

    vec3 minorCol = uClayMode > 0.5 ? vec3(0.45, 0.42, 0.37) : vec3(0.26, 0.21, 0.15);
    vec3 majorCol = uGisMode > 0.5 ? vec3(0.72, 0.52, 0.16) : vec3(0.18, 0.14, 0.10);
    finalTerrain = mix(finalTerrain, minorCol, line10 * 0.36);
    finalTerrain = mix(finalTerrain, majorCol, line50 * 0.68);
  }

  diffuseColor.rgb = finalTerrain;
#endif`,
      );
  };
}

/**
 * Adds subtle Mediterranean breeze vertex sway & sunlit leaf warmth to olive/cypress foliage.
 */
function applyOrganicFoliageShader(
  material: THREE.MeshStandardMaterial,
  sharedUniforms: ArchVizUniforms,
  swayAmp: number,
  key: string,
): void {
  material.customProgramCacheKey = () => `foliage-breeze-v4-${key}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uClayMode = sharedUniforms.uClayMode;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vec4 fWp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  fWp = instanceMatrix * fWp;
#endif
fWp = modelMatrix * fWp;
float sway = sin(uTime * 1.35 + fWp.x * 0.045 + fWp.z * 0.038) * ${swayAmp.toFixed(4)};
transformed.x += sway * max(0.0, transformed.y + 0.5);
transformed.z += sway * 0.65 * max(0.0, transformed.y + 0.5);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uClayMode;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if (uClayMode > 0.01) {
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.74, 0.69), uClayMode);
}`,
      );
  };
}

/**
 * Builds the v4.0 Concept Studio ArchViz PBR material suite for Second Temple Jerusalem.
 * Combines real CC0 photogrammetry scans from Poly Haven with multi-layer slope/cliff/contour
 * terrain shaders, world-space architectural weathering, GPU clay/GIS render modes, and
 * 4K specialty maps for marble, 24k gold, bronze, metal roofing, plaster, and animated water.
 * Strictly avoids red terracotta roof tiles on the Royal Stoa (Ritmeyer p. 69; Notley p. 89).
 */
export function createMuseumMaterials(
  clippingPlanes: THREE.Plane[] = [],
  anisotropy = 16,
): MuseumMaterialSet {
  const base = getTextureBaseUrl();
  const uniforms: ArchVizUniforms = {
    uClayMode: { value: 0 },
    uGisMode: { value: 0 },
    uShowContours: { value: 0 },
    uTime: { value: 0 },
  };

  // CC0 Poly Haven scanned photogrammetry triplets
  const cc0Ashlar = loadCC0PBRTriplet('sandstone_blocks_05', 3.5, 2.5, anisotropy);
  const cc0Dressed = loadCC0PBRTriplet('white_sandstone_blocks_02', 2.5, 2.0, anisotropy);
  const cc0Steps = loadCC0PBRTriplet('white_sandstone_blocks_02', 3.0, 1.5, anisotropy);
  const cc0Paving = loadCC0PBRTriplet('stone_tiles_02', 2.0, 2.0, anisotropy);
  const cc0Road = loadCC0PBRTriplet('stone_tiles_02', 1.4, 1.4, anisotropy);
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
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: cc0Ashlar.roughnessMap,
    roughness: 0.87,
    metalness: 0.02,
    envMapIntensity: 0.95,
  });
  applyArchVizWeathering(ashlarWall, uniforms, {
    key: 'ashlar',
    scale: 0.032,
    colorStrength: 0.18,
    roughStrength: 0.14,
    clayTone: [0.87, 0.84, 0.79],
  });

  const dressedLimestone = new THREE.MeshStandardMaterial({
    color: '#f2e8d6',
    map: cc0Dressed.map,
    normalMap: cc0Dressed.normalMap,
    normalScale: new THREE.Vector2(1.08, 1.08),
    roughnessMap: cc0Dressed.roughnessMap,
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 1.0,
    clippingPlanes,
  });
  applyArchVizWeathering(dressedLimestone, uniforms, {
    key: 'dressed',
    scale: 0.048,
    colorStrength: 0.14,
    roughStrength: 0.12,
    clayTone: [0.92, 0.9, 0.86],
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
  applyArchVizWeathering(wornStepStone, uniforms, {
    key: 'worn-steps',
    scale: 0.09,
    colorStrength: 0.16,
    roughStrength: 0.18,
    clayTone: [0.88, 0.86, 0.81],
  });

  // Sun-polished Herodian inlaid limestone paving with subtle clearcoat glaze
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
  applyArchVizWeathering(esplanadePaving, uniforms, {
    key: 'esplanade',
    scale: 0.04,
    colorStrength: 0.16,
    roughStrength: 0.22,
    clayTone: [0.9, 0.88, 0.84],
  });

  const roadPaving = new THREE.MeshStandardMaterial({
    color: '#d9cbb3',
    map: cc0Road.map,
    normalMap: cc0Road.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: cc0Road.roughnessMap,
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  applyArchVizWeathering(roadPaving, uniforms, {
    key: 'road-paving',
    scale: 0.06,
    colorStrength: 0.15,
    roughStrength: 0.15,
    clayTone: [0.78, 0.75, 0.7],
  });

  const curbStone = new THREE.MeshStandardMaterial({
    color: '#e5d8c2',
    map: cc0Dressed.map,
    normalMap: cc0Dressed.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.84,
    metalness: 0.02,
  });
  applyArchVizWeathering(curbStone, uniforms, {
    key: 'curb-stone',
    scale: 0.08,
    colorStrength: 0.12,
    roughStrength: 0.1,
    clayTone: [0.86, 0.84, 0.79],
  });

  // Concept Studio multi-layer Judean limestone/soil/cliff/contour terrain
  const bedrockTerrain = new THREE.MeshStandardMaterial({
    vertexColors: false,
    color: '#ffffff',
    map: cc0Dirt.map,
    normalMap: cc0Dirt.normalMap,
    normalScale: new THREE.Vector2(0.82, 0.82),
    roughnessMap: cc0Dirt.roughnessMap,
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.74,
  });
  applyConceptStudioTerrainShader(bedrockTerrain, uniforms, cc0Rocks.map);

  // Seamless surrounding Judean Hills outer horizon skirt
  const horizonHills = new THREE.MeshStandardMaterial({
    vertexColors: true,
    color: '#d8c9ae',
    map: cc0Dirt.map,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.58,
  });
  applyArchVizWeathering(horizonHills, uniforms, {
    key: 'horizon-hills',
    scale: 0.0045,
    colorStrength: 0.18,
    roughStrength: 0.08,
    clayTone: [0.81, 0.78, 0.73],
  });

  const plasterHouse = new THREE.MeshStandardMaterial({
    color: '#eee2cd',
    map: plaster.map,
    normalMap: plaster.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap: plaster.roughnessMap,
    roughness: 0.9,
    metalness: 0.01,
    envMapIntensity: 0.88,
  });
  applyArchVizWeathering(plasterHouse, uniforms, {
    key: 'plaster',
    scale: 0.055,
    colorStrength: 0.15,
    roughStrength: 0.12,
    clayTone: [0.91, 0.89, 0.85],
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
  applyArchVizWeathering(terraceStone, uniforms, {
    key: 'terrace',
    scale: 0.05,
    colorStrength: 0.16,
    roughStrength: 0.12,
    clayTone: [0.84, 0.81, 0.76],
  });

  const foliageOlive = new THREE.MeshStandardMaterial({
    color: '#677752',
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.78,
  });
  applyOrganicFoliageShader(foliageOlive, uniforms, 0.06, 'olive');

  const foliageCypress = new THREE.MeshStandardMaterial({
    color: '#34492d',
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.72,
  });
  applyOrganicFoliageShader(foliageCypress, uniforms, 0.045, 'cypress');

  const scrubBush = new THREE.MeshStandardMaterial({
    color: '#767a50',
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.65,
  });

  return {
    uniforms,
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
    roadPaving,
    curbStone,
    bedrockTerrain,
    horizonHills,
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
    foliageOlive,
    foliageCypress,
    scrubBush,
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
