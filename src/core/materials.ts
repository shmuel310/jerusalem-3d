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
  plinthWood: THREE.MeshStandardMaterial;
  quarryStone: THREE.MeshStandardMaterial;
  sanctuaryInterior: THREE.MeshStandardMaterial;
}

function createAshlarCanvasTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#d9ccb2';
  ctx.fillRect(0, 0, 512, 512);

  // Herodian drafted-margin ashlar with diminishing courses (bottom larger -> top smaller)
  const courseHeights = [64, 58, 54, 50, 48, 44, 42, 40, 38, 38, 36];
  let y = 512;
  courseHeights.forEach((h, rowIdx) => {
    y -= h;
    const cols = 4 + (rowIdx % 2);
    const w = 512 / cols;
    const offset = (rowIdx % 2) * (w * 0.5);

    for (let c = -1; c <= cols; c++) {
      const x = c * w + offset;
      const hash = Math.sin(rowIdx * 127.1 + c * 311.7) * 43758.5453;
      const tone = (hash - Math.floor(hash) - 0.5) * 16;
      const r = Math.min(240, Math.max(185, 220 + tone));
      const g = Math.min(228, Math.max(172, 206 + tone * 0.9));
      const b = Math.min(204, Math.max(145, 178 + tone * 0.8));

      // Drafted border
      ctx.fillStyle = `rgb(${r - 12}, ${g - 12}, ${b - 10})`;
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      // Raised flat boss
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x + 6, y + 5, w - 12, h - 10);
      // Mortar joint
      ctx.strokeStyle = 'rgba(90, 76, 56, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPavingCanvasTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#e6dcc8';
  ctx.fillRect(0, 0, 512, 512);

  const step = 32;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const v = (hash - Math.floor(hash) - 0.5) * 12;
      ctx.fillStyle = `rgb(${232 + v}, ${222 + v}, ${201 + v})`;
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the museum-grade Holyland Model material palette.
 * Strictly avoids red terracotta roof tiles on the Royal Stoa (Ritmeyer p. 69; Notley p. 89).
 */
export function createMuseumMaterials(clippingPlanes: THREE.Plane[] = []): MuseumMaterialSet {
  const ashlarMap = createAshlarCanvasTexture();
  const pavingMap = createPavingCanvasTexture();

  return {
    ashlarWall: new THREE.MeshStandardMaterial({
      color: '#dfd2b8',
      map: ashlarMap,
      roughness: 0.86,
      metalness: 0.02,
    }),
    dressedLimestone: new THREE.MeshStandardMaterial({
      color: '#e6dbc5',
      roughness: 0.8,
      metalness: 0.03,
      clippingPlanes,
    }),
    marbleWhite: new THREE.MeshStandardMaterial({
      color: '#f5f0e5',
      roughness: 0.42,
      metalness: 0.05,
      clippingPlanes,
    }),
    gildedGold: new THREE.MeshStandardMaterial({
      color: '#d8b24c',
      roughness: 0.26,
      metalness: 0.88,
      clippingPlanes,
    }),
    corinthianBronze: new THREE.MeshStandardMaterial({
      color: '#9c7848',
      roughness: 0.35,
      metalness: 0.78,
      clippingPlanes,
    }),
    // Flat / copper-lead metal roof for Royal Stoa (NO terracotta tiles before AD 70)
    metalRoof: new THREE.MeshStandardMaterial({
      color: '#7f8782',
      roughness: 0.55,
      metalness: 0.48,
    }),
    plasterHouse: new THREE.MeshStandardMaterial({
      color: '#e3d8c3',
      roughness: 0.9,
      metalness: 0.01,
    }),
    esplanadePaving: new THREE.MeshStandardMaterial({
      color: '#e8dfd0',
      map: pavingMap,
      roughness: 0.84,
      metalness: 0.02,
    }),
    bedrockTerrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.95,
      metalness: 0.0,
    }),
    waterPool: new THREE.MeshStandardMaterial({
      color: '#4e7c85',
      roughness: 0.18,
      metalness: 0.2,
    }),
    foliageOlive: new THREE.MeshStandardMaterial({
      color: '#637152',
      roughness: 0.92,
      metalness: 0.0,
    }),
    plinthWood: new THREE.MeshStandardMaterial({
      color: '#2b241d',
      roughness: 0.68,
      metalness: 0.08,
    }),
    quarryStone: new THREE.MeshStandardMaterial({
      color: '#d6ccb8',
      roughness: 0.93,
      metalness: 0.0,
    }),
    sanctuaryInterior: new THREE.MeshStandardMaterial({
      color: '#c8a86b',
      roughness: 0.55,
      metalness: 0.35,
      side: THREE.DoubleSide,
      clippingPlanes,
    }),
  };
}
