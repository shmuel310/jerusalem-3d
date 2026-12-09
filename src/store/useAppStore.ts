import { create } from 'zustand';

export type Language = 'en' | 'zh-Hant';
export type EraFilter = 'all' | 'early' | 'ministry' | 'passion' | 'lastday';
export type CameraPresetId =
  | 'overview'
  | 'temple-aerial'
  | 'southern-steps'
  | 'mount-of-olives'
  | 'herods-palace'
  | 'golgotha';

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraTarget> = {
  overview: { position: [720, 460, 740], target: [-120, 15, 60] },
  'temple-aerial': { position: [340, 210, 240], target: [0, 25, 0] },
  'southern-steps': { position: [-20, 18, 345], target: [0, 22, 165] },
  'mount-of-olives': { position: [620, 110, 40], target: [0, 25, 0] },
  'herods-palace': { position: [-690, 165, 290], target: [-465, 32, 110] },
  golgotha: { position: [-540, 120, -340], target: [-395, 22, -165] },
};

interface AppState {
  lang: Language;
  era: EraFilter;
  activeStage: number; // 0..6 for the 7-stage Last Day route
  isPlaying: boolean;
  showViaDolorosa: boolean;
  showCutaway: boolean;
  showRoofs: boolean;
  showSquare500: boolean;
  showModernOverlay: boolean;
  showLabels: boolean;
  hour: number; // 0..24 local Jerusalem solar hour
  selectedLandmarkId: string | null;
  cameraRequest: CameraTarget | null;

  setLang: (lang: Language) => void;
  setEra: (era: EraFilter) => void;
  setActiveStage: (stage: number, syncHour?: number, camera?: CameraTarget) => void;
  setIsPlaying: (playing: boolean) => void;
  toggleViaDolorosa: () => void;
  toggleCutaway: () => void;
  toggleRoofs: () => void;
  toggleSquare500: () => void;
  toggleModernOverlay: () => void;
  toggleLabels: () => void;
  setHour: (hour: number) => void;
  selectLandmark: (id: string | null, camera?: CameraTarget) => void;
  flyToPreset: (preset: CameraPresetId) => void;
  clearCameraRequest: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  lang: 'en',
  era: 'lastday',
  activeStage: 0,
  isPlaying: false,
  showViaDolorosa: false,
  showCutaway: false,
  showRoofs: true,
  showSquare500: false,
  showModernOverlay: false,
  showLabels: true,
  hour: 15.5,
  selectedLandmarkId: 'herods-temple',
  cameraRequest: null,

  setLang: (lang) => set({ lang }),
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
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  setHour: (hour) => set({ hour }),
  selectLandmark: (selectedLandmarkId, camera) =>
    set((s) => ({
      selectedLandmarkId,
      cameraRequest: camera ?? s.cameraRequest,
    })),
  flyToPreset: (preset) => set({ cameraRequest: CAMERA_PRESETS[preset] }),
  clearCameraRequest: () => set({ cameraRequest: null }),
}));
