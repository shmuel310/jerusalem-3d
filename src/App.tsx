import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { JerusalemScene } from './scene/JerusalemScene';
import { TopBar } from './ui/TopBar';
import { TimelinePlayer } from './ui/TimelinePlayer';
import { StoryDrawer } from './ui/StoryDrawer';
import { WalkStudyCard } from './ui/WalkStudyCard';
import { SolarGisHud } from './ui/SolarGisHud';
import { RenderStyle, useAppStore, WalkLens } from './store/useAppStore';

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
    toggleContours,
    toggleHorizonHills,
    setRenderStyle,
    setLang,
    setActiveStage,
    enterWalk,
    exitWalk,
  } = useAppStore();

  // Keyboard shortcuts (orbit mode only; disabled in walk mode to avoid WASD/D conflicts)
  // + URL query deep-linking (?walk=john&stop=3&lang=zh-Hant or ?lang=zh-Hant&stage=5&holyland66=1)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam === 'zh-Hant' || langParam === 'en') {
      setLang(langParam);
    }
    const styleParam = params.get('style');
    if (styleParam === 'photoreal' || styleParam === 'clay' || styleParam === 'gis') {
      setRenderStyle(styleParam);
    }

    const walkParam = params.get('walk');
    if (walkParam) {
      const stopParam = params.get('stop');
      const stopIdx = stopParam ? Math.max(0, parseInt(stopParam, 10) - 1) : 0;
      const lensParam = params.get('lens');
      const validLens: WalkLens | undefined =
        lensParam === 'passage' ||
        lensParam === 'of' ||
        lensParam === 'behind' ||
        lensParam === 'inFront'
          ? lensParam
          : undefined;
      enterWalk(walkParam, Number.isNaN(stopIdx) ? 0 : stopIdx, validLens);
    } else {
      const stageParam = params.get('stage');
      if (stageParam) {
        const idx = Math.max(0, Math.min(6, parseInt(stageParam, 10) - 1));
        if (!Number.isNaN(idx)) setActiveStage(idx);
      }
      if (params.get('holyland66') === '1') {
        toggleHolyland66();
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const state = useAppStore.getState();
      if (state.mode === 'walk') {
        if (e.key === 'Escape') {
          exitWalk();
        }
        return;
      }

      const k = e.key.toLowerCase();
      if (k === 'x') toggleCutaway();
      if (k === 'r') toggleRoofs();
      if (k === 'q') toggleSquare500();
      if (k === 'h') toggleHolyland66();
      if (k === 'm') toggleModernOverlay();
      if (k === 'd') toggleDistricts();
      if (k === 'l') toggleLabels();
      if (k === 'c') toggleContours();
      if (k === 'b') toggleHorizonHills();
      if (k === 'v') {
        const order: RenderStyle[] = ['photoreal', 'clay', 'gis'];
        const next = order[(order.indexOf(state.renderStyle) + 1) % order.length];
        setRenderStyle(next);
      }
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
    toggleContours,
    toggleHorizonHills,
    setRenderStyle,
    setLang,
    setActiveStage,
    enterWalk,
    exitWalk,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#181511]">
      <SceneErrorBoundary>
        <JerusalemScene />
      </SceneErrorBoundary>
      <TopBar />
      <SolarGisHud />
      <TimelinePlayer />
      <StoryDrawer />
      <WalkStudyCard />
    </main>
  );
};

export default App;
