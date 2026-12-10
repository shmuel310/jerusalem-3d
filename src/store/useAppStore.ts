import { create } from 'zustand';

export type Language = 'en' | 'zh-Hant';
export type EraFilter = 'all' | 'holyland' | 'early' | 'ministry' | 'passion' | 'lastday';
export type CameraMode = 'orbit' | 'walk';
export type CameraPresetId =
  | 'overview'
  | 'temple-aerial'
  | 'southern-steps'
  | 'western-wall-arches'
  | 'mount-of-olives'
  | 'herods-palace'
  | 'upper-city'
  | 'city-of-david'
  | 'antonia-bethesda'
  | 'golgotha';

export type WalkSpotId =
  | 'southern-steps'
  | 'temple-court'
  | 'western-street'
  | 'pool-of-siloam'
  | 'gethsemane'
  | 'herods-palace';

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
}

export interface WalkSpawn {
  position: [number, number, number];
  yaw: number;
  pitch?: number;
}

export const WALK_SPOTS: Record<WalkSpotId, WalkSpawn & { en: string; zh: string }> = {
  'southern-steps': {
    position: [12, -26, 286],
    yaw: 0.06,
    pitch: 0.14,
    en: 'Southern Steps',
    zh: '南側台階',
  },
  'temple-court': {
    position: [118, 3.85, 0],
    yaw: Math.PI * 0.5,
    pitch: 0.08,
    en: 'Temple Court',
    zh: '聖殿院廣場',
  },
  'western-street': {
    position: [-107, -14, 145],
    yaw: Math.PI,
    pitch: 0.08,
    en: 'Western Wall Street',
    zh: '西牆大街市集',
  },
  'pool-of-siloam': {
    position: [-52, -98, 792],
    yaw: 0.4,
    pitch: 0.05,
    en: 'Pool of Siloam',
    zh: '西羅亞池',
  },
  gethsemane: {
    position: [390, -18, 28],
    yaw: Math.PI * 0.52,
    pitch: 0.06,
    en: 'Gethsemane',
    zh: '客西馬尼園',
  },
  'herods-palace': {
    position: [-415, 24, 175],
    yaw: 0.55,
    pitch: 0.08,
    en: "Herod's Palace",
    zh: '希律王宮',
  },
};

export const CAMERA_PRESETS: Record<CameraPresetId, CameraTarget> = {
  overview: { position: [720, 460, 740], target: [-120, 15, 60] },
  'temple-aerial': { position: [340, 210, 240], target: [0, 25, 0] },
  'southern-steps': { position: [24, 8, 315], target: [12, 4, 240] },
  'western-wall-arches': { position: [-260, 95, 290], target: [-90, 8, 150] },
  'mount-of-olives': { position: [620, 110, 40], target: [0, 25, 0] },
  'herods-palace': { position: [-690, 165, 290], target: [-465, 32, 110] },
  'upper-city': { position: [-620, 210, 520], target: [-360, 22, 260] },
  'city-of-david': { position: [360, 160, 780], target: [20, -45, 520] },
  'antonia-bethesda': { position: [210, 185, -490], target: [-20, 15, -300] },
  golgotha: { position: [-540, 120, -340], target: [-395, 22, -165] },
};

interface AppState {
  lang: Language;
  era: EraFilter;
  cameraMode: CameraMode;
  activeWalkSpot: WalkSpotId;
  walkSpawnRequest: WalkSpawn | null;
  activeStage: number; // 0..6 for the 7-stage Last Day route
  isPlaying: boolean;
  showViaDolorosa: boolean;
  showCutaway: boolean;
  showRoofs: boolean;
  showSquare500: boolean;
  showModernOverlay: boolean;
  showHolyland66: boolean;
  showLabels: boolean;
  showDistricts: boolean;
  hour: number; // 0..24 local Jerusalem solar hour
  selectedLandmarkId: string | null;
  cameraRequest: CameraTarget | null;

  setLang: (lang: Language) => void;
  setEra: (era: EraFilter) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  teleportWalk: (spot: WalkSpotId) => void;
  clearWalkSpawnRequest: () => void;
  setActiveStage: (stage: number, syncHour?: number, camera?: CameraTarget) => void;
  setIsPlaying: (playing: boolean) => void;
  toggleViaDolorosa: () => void;
  toggleCutaway: () => void;
  toggleRoofs: () => void;
  toggleSquare500: () => void;
  toggleModernOverlay: () => void;
  toggleHolyland66: () => void;
  toggleLabels: () => void;
  toggleDistricts: () => void;
  setHour: (hour: number) => void;
  selectLandmark: (id: string | null, camera?: CameraTarget) => void;
  flyToPreset: (preset: CameraPresetId) => void;
  clearCameraRequest: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  lang: 'en',
  era: 'lastday',
  cameraMode: 'orbit',
  activeWalkSpot: 'southern-steps',
  walkSpawnRequest: null,
  activeStage: 0,
  isPlaying: false,
  showViaDolorosa: false,
  showCutaway: false,
  showRoofs: true,
  showSquare500: false,
  showModernOverlay: false,
  showHolyland66: false,
  showLabels: true,
  showDistricts: true,
  hour: 16.0, // Golden-hour warm Jerusalem sunlight
  selectedLandmarkId: 'herods-temple',
  cameraRequest: null,

  setLang: (lang) => set({ lang }),
  setEra: (era) => set({ era }),
  setCameraMode: (cameraMode) =>
    set((s) => ({
      cameraMode,
      walkSpawnRequest:
        cameraMode === 'walk' ? WALK_SPOTS[s.activeWalkSpot] : null,
    })),
  toggleCameraMode: () =>
    set((s) => {
      const next: CameraMode = s.cameraMode === 'orbit' ? 'walk' : 'orbit';
      return {
        cameraMode: next,
        walkSpawnRequest: next === 'walk' ? WALK_SPOTS[s.activeWalkSpot] : null,
      };
    }),
  teleportWalk: (spot) =>
    set({
      cameraMode: 'walk',
      activeWalkSpot: spot,
      walkSpawnRequest: WALK_SPOTS[spot],
    }),
  clearWalkSpawnRequest: () => set({ walkSpawnRequest: null }),
  setActiveStage: (activeStage, syncHour, camera) =>
    set((s) => ({
      activeStage,
      era: 'lastday',
      cameraMode: 'orbit',
      hour: syncHour !== undefined ? syncHour : s.hour,
      cameraRequest: camera ?? s.cameraRequest,
    })),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  toggleViaDolorosa: () => set((s) => ({ showViaDolorosa: !s.showViaDolorosa })),
  toggleCutaway: () => set((s) => ({ showCutaway: !s.showCutaway })),
  toggleRoofs: () => set((s) => ({ showRoofs: !s.showRoofs })),
  toggleSquare500: () => set((s) => ({ showSquare500: !s.showSquare500 })),
  toggleModernOverlay: () => set((s) => ({ showModernOverlay: !s.showModernOverlay })),
  toggleHolyland66: () => set((s) => ({ showHolyland66: !s.showHolyland66 })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleDistricts: () => set((s) => ({ showDistricts: !s.showDistricts })),
  setHour: (hour) => set({ hour }),
  selectLandmark: (selectedLandmarkId, camera) =>
    set((s) => ({
      selectedLandmarkId,
      cameraMode: 'orbit',
      cameraRequest: camera ?? s.cameraRequest,
    })),
  flyToPreset: (preset) =>
    set({
      cameraMode: 'orbit',
      cameraRequest: CAMERA_PRESETS[preset],
    }),
  clearCameraRequest: () => set({ cameraRequest: null }),
}));
