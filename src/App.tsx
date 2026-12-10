import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { JerusalemScene } from './scene/JerusalemScene';
import { TopBar } from './ui/TopBar';
import { TimelinePlayer } from './ui/TimelinePlayer';
import { StoryDrawer } from './ui/StoryDrawer';
import { WalkHud } from './ui/WalkHud';
import { useAppStore } from './store/useAppStore';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Scene Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#181511] p-6 text-center text-limestone-100">
          <div className="max-w-md rounded-2xl border border-gold-400/40 bg-limestone-900/90 p-6 shadow-xl">
            <h2 className="mb-2 font-serif text-lg font-bold text-gold-400">
              WebGL Context Unavailable / 無法初始化 3D 繪圖環境
            </h2>
            <p className="text-xs leading-relaxed text-limestone-200">
              {this.state.message || 'Please enable hardware acceleration / WebGL2 in your browser.'}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const {
    toggleCutaway,
    toggleRoofs,
    toggleSquare500,
    toggleModernOverlay,
    toggleHolyland66,
    toggleLabels,
    toggleDistricts,
    setLang,
    setActiveStage,
    toggleCameraMode,
  } = useAppStore();

  // Keyboard shortcuts (X, R, Q, H, M, D, L) + URL query deep-linking (?lang=zh-Hant&stage=5&holyland66=1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam === 'zh-Hant' || langParam === 'en') {
      setLang(langParam);
    }
    const stageParam = params.get('stage');
    if (stageParam) {
      const idx = Math.max(0, Math.min(6, parseInt(stageParam, 10) - 1));
      if (!Number.isNaN(idx)) setActiveStage(idx);
    }
    if (params.get('holyland66') === '1') {
      toggleHolyland66();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if (k === 'x') toggleCutaway();
      if (k === 'r') toggleRoofs();
      if (k === 'q') toggleSquare500();
      if (k === 'h') toggleHolyland66();
      if (k === 'm') toggleModernOverlay();
      if (k === 'd' && useAppStore.getState().cameraMode !== 'walk') toggleDistricts();
      if (k === 'l') toggleLabels();
      if (k === 'v') toggleCameraMode();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    toggleCutaway,
    toggleRoofs,
    toggleSquare500,
    toggleModernOverlay,
    toggleHolyland66,
    toggleLabels,
    toggleDistricts,
    setLang,
    setActiveStage,
    toggleCameraMode,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#181511]">
      <SceneErrorBoundary>
        <JerusalemScene />
      </SceneErrorBoundary>
      <TopBar />
      <TimelinePlayer />
      <StoryDrawer />
      <WalkHud />
    </main>
  );
};

export default App;
