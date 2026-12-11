import { create } from 'zustand';
import { SolarSeason } from '../core/constants';
import { findWalkById, getPublishedWalks } from '../data/walks';

export type Language = 'en' | 'zh-Hant';
export type EraFilter = 'all' | 'holyland' | 'early' | 'ministry' | 'passion' | 'lastday';
export type AppMode = 'orbit' | 'walk';
export type WalkLens = 'passage' | 'of' | 'behind' | 'inFront';
export type DisplayQuality = 'high' | 'light';
export type RenderStyle = 'photoreal' | 'clay' | 'gis';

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

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
}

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
  mode: AppMode;
  quality: DisplayQuality;
  renderStyle: RenderStyle;
  season: SolarSeason;
  showContours: boolean;
  showHorizonHills: boolean;
  soundEnabled: boolean;
  era: EraFilter;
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

  // Walkable Commentary state
  activeWalkId: string;
  activeStopIndex: number;
  walkLens: WalkLens;
  isWalking: boolean;
  walkSpeed: number; // meters per second (adjustable)
  walkProgress: number; // 0..1 along current pathToNext segment
  savedOrbitCamera: CameraTarget | null;

  setLang: (lang: Language) => void;
  setQuality: (quality: DisplayQuality) => void;
  toggleQuality: () => void;
  setRenderStyle: (style: RenderStyle) => void;
  setSeason: (season: SolarSeason) => void;
  toggleContours: () => void;
  toggleHorizonHills: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setEra: (era: EraFilter) => void;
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

  // Walkable Commentary actions
  enterWalk: (walkId?: string, stopIndex?: number, lens?: WalkLens) => void;
  exitWalk: () => void;
  setWalkStop: (stopIndex: number) => void;
  setWalkLens: (lens: WalkLens) => void;
  setIsWalking: (walking: boolean) => void;
  setWalkSpeed: (speed: number) => void;
  setWalkProgress: (progress: number) => void;
  skipToNextStop: () => void;
  saveOrbitCamera: (cam: CameraTarget) => void;
}

const defaultWalkId = getPublishedWalks()[0]?.id ?? 'john';

export const useAppStore = create<AppState>((set, get) => ({
  lang: 'en',
  mode: 'orbit',
  quality: 'high',
  renderStyle: 'photoreal',
  season: 'spring',
  showContours: false,
  showHorizonHills: true,
  soundEnabled: false, // Off by default; user must opt in
  era: 'lastday',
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

  activeWalkId: defaultWalkId,
  activeStopIndex: 0,
  walkLens: 'passage',
  isWalking: false,
  walkSpeed: 24, // steady eye-level pace (~24 m/s covers a 600 m Jerusalem walk in ~25s)
  walkProgress: 0,
  savedOrbitCamera: null,

  setLang: (lang) => set({ lang }),
  setQuality: (quality) => set({ quality }),
  toggleQuality: () => set((s) => ({ quality: s.quality === 'high' ? 'light' : 'high' })),
  setRenderStyle: (renderStyle) =>
    set((s) => ({
      renderStyle,
      showContours: renderStyle === 'gis' ? true : s.showContours,
    })),
  setSeason: (season) => set({ season }),
  toggleContours: () => set((s) => ({ showContours: !s.showContours })),
  toggleHorizonHills: () => set((s) => ({ showHorizonHills: !s.showHorizonHills })),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setEra: (era) => set({ era }),
  setActiveStage: (activeStage, syncHour, camera) =>
    set((s) => ({
      activeStage,
      era: 'lastday',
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
      cameraRequest: camera ?? s.cameraRequest,
    })),
  flyToPreset: (preset) => set({ cameraRequest: CAMERA_PRESETS[preset] }),
  clearCameraRequest: () => set({ cameraRequest: null }),

  enterWalk: (walkId, stopIndex, lens) => {
    const prevWalkId = get().activeWalkId;
    const resolvedWalk = findWalkById(walkId ?? prevWalkId) ?? getPublishedWalks()[0];
    if (!resolvedWalk) return;
    const maxIdx = Math.max(0, resolvedWalk.stops.length - 1);
    const defaultIdx = resolvedWalk.id !== prevWalkId ? 0 : get().activeStopIndex;
    const clampedIdx =
      stopIndex !== undefined
        ? Math.max(0, Math.min(maxIdx, stopIndex))
        : Math.max(0, Math.min(maxIdx, defaultIdx));
    const targetStop = resolvedWalk.stops[clampedIdx];
    set((s) => ({
      mode: 'walk',
      isPlaying: false,
      activeWalkId: resolvedWalk.id,
      activeStopIndex: clampedIdx,
      walkLens: lens ?? 'passage',
      isWalking: false,
      walkProgress: 0,
      hour: targetStop?.lighting?.hour ?? s.hour,
      selectedLandmarkId: targetStop?.landmarkId ?? null,
    }));
  },

  exitWalk: () => {
    const saved = get().savedOrbitCamera ?? CAMERA_PRESETS.overview;
    set({
      mode: 'orbit',
      isWalking: false,
      walkProgress: 0,
      cameraRequest: saved,
    });
  },

  setWalkStop: (stopIndex) => {
    const walk = findWalkById(get().activeWalkId);
    if (!walk) return;
    const clamped = Math.max(0, Math.min(walk.stops.length - 1, stopIndex));
    const targetStop = walk.stops[clamped];
    set((s) => ({
      activeStopIndex: clamped,
      walkLens: 'passage',
      isWalking: false,
      walkProgress: 0,
      hour: targetStop?.lighting?.hour ?? s.hour,
      selectedLandmarkId: targetStop?.landmarkId ?? null,
    }));
  },

  setWalkLens: (walkLens) => set({ walkLens }),
  setIsWalking: (isWalking) => set({ isWalking }),
  setWalkSpeed: (walkSpeed) => set({ walkSpeed: Math.max(8, Math.min(60, walkSpeed)) }),
  setWalkProgress: (walkProgress) => set({ walkProgress }),

  skipToNextStop: () => {
    const { activeWalkId, activeStopIndex } = get();
    const walk = findWalkById(activeWalkId);
    if (!walk) return;
    if (activeStopIndex < walk.stops.length - 1) {
      const nextIdx = activeStopIndex + 1;
      const targetStop = walk.stops[nextIdx];
      set((s) => ({
        activeStopIndex: nextIdx,
        walkLens: 'passage',
        isWalking: false,
        walkProgress: 0,
        hour: targetStop?.lighting?.hour ?? s.hour,
        selectedLandmarkId: targetStop?.landmarkId ?? null,
      }));
    }
  },

  saveOrbitCamera: (savedOrbitCamera) => set({ savedOrbitCamera }),
}));
