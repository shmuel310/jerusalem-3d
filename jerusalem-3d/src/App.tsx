import React, { useEffect } from 'react';
import { JerusalemScene } from './scene/JerusalemScene';
import { TopBar } from './ui/TopBar';
import { TimelinePlayer } from './ui/TimelinePlayer';
import { StoryDrawer } from './ui/StoryDrawer';
import { useAppStore } from './store/useAppStore';

export const App: React.FC = () => {
  const {
    toggleCutaway,
    toggleRoofs,
    toggleSquare500,
    toggleModernOverlay,
    toggleLabels,
    setLang,
    setActiveStage,
  } = useAppStore();

  // Keyboard shortcuts (X, R, Q, M, L) + URL query deep-linking (?lang=zh-Hant&stage=5)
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

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      if (k === 'x') toggleCutaway();
      if (k === 'r') toggleRoofs();
      if (k === 'q') toggleSquare500();
      if (k === 'm') toggleModernOverlay();
      if (k === 'l') toggleLabels();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    toggleCutaway,
    toggleRoofs,
    toggleSquare500,
    toggleModernOverlay,
    toggleLabels,
    setLang,
    setActiveStage,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#181511]">
      <JerusalemScene />
      <TopBar />
      <TimelinePlayer />
      <StoryDrawer />
    </main>
  );
};

export default App;
