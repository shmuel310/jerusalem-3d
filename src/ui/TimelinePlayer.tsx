import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, GitCompare, Pause, Play } from 'lucide-react';
import { PASSION_STAGES } from '../data/routes';
import { useAppStore } from '../store/useAppStore';

export const TimelinePlayer: React.FC = () => {
  const {
    lang,
    mode,
    era,
    activeStage,
    isPlaying,
    showViaDolorosa,
    setActiveStage,
    setIsPlaying,
    toggleViaDolorosa,
    selectLandmark,
  } = useAppStore();

  const isZh = lang === 'zh-Hant';
  const current = PASSION_STAGES[activeStage] ?? PASSION_STAGES[0];

  useEffect(() => {
    if (!isPlaying || mode === 'walk') return;
    const timer = window.setInterval(() => {
      const next = (activeStage + 1) % PASSION_STAGES.length;
      const st = PASSION_STAGES[next];
      setActiveStage(next, st.hour, st.camera);
      selectLandmark(st.landmarkId, st.camera);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPlaying, mode, activeStage, setActiveStage, selectLandmark]);

  if (mode === 'walk' || (era !== 'lastday' && era !== 'all')) return null;

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(PASSION_STAGES.length - 1, idx));
    const st = PASSION_STAGES[clamped];
    setActiveStage(clamped, st.hour, st.camera);
    selectLandmark(st.landmarkId, st.camera);
  };

  return (
    <section className="pointer-events-auto fixed bottom-4 left-4 right-4 z-20 mx-auto max-w-3xl rounded-2xl border border-limestone-300/20 bg-limestone-900/90 p-3.5 shadow-2xl backdrop-blur-md lg:right-[23rem] lg:mx-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="mr-2 rounded bg-red-500/20 px-2 py-0.5 text-[11px] font-semibold text-red-300">
            {current.timeLabel[lang]}
          </span>
          <span className="font-serif text-sm font-bold text-limestone-50">
            {current.title[lang]}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleViaDolorosa}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
              showViaDolorosa
                ? 'border-purple-400 bg-purple-500/25 text-purple-200'
                : 'border-limestone-300/20 text-limestone-200 hover:border-purple-400/60'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>{isZh ? '對照傳統苦路' : 'Compare Via Dolorosa'}</span>
          </button>

          <button
            type="button"
            onClick={() => goTo(activeStage - 1)}
            disabled={activeStage === 0}
            className="rounded-lg bg-limestone-700/40 p-1.5 text-limestone-100 disabled:opacity-35 hover:bg-limestone-700/70"
            aria-label="Previous stage"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1 rounded-lg bg-gold-400 px-3 py-1 text-xs font-semibold text-limestone-900 hover:bg-gold-500"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? (isZh ? '暫停' : 'Pause') : isZh ? '導覽播放' : 'Play Tour'}</span>
          </button>

          <button
            type="button"
            onClick={() => goTo(activeStage + 1)}
            disabled={activeStage === PASSION_STAGES.length - 1}
            className="rounded-lg bg-limestone-700/40 p-1.5 text-limestone-100 disabled:opacity-35 hover:bg-limestone-700/70"
            aria-label="Next stage"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mb-2.5 text-xs leading-relaxed text-limestone-200">
        {current.detail[lang]}{' '}
        <span className="font-medium text-gold-400">({current.scripture[lang]})</span>
      </p>

      {/* 7-Stage Stepper */}
      <div className="grid grid-cols-7 gap-1">
        {PASSION_STAGES.map((st, idx) => (
          <button
            key={st.stage}
            type="button"
            onClick={() => goTo(idx)}
            className={`rounded-md py-1 text-center text-[11px] font-semibold transition ${
              idx === activeStage
                ? 'bg-red-500 text-white shadow'
                : idx < activeStage
                  ? 'bg-red-500/30 text-red-100 hover:bg-red-500/45'
                  : 'bg-limestone-700/35 text-limestone-300 hover:bg-limestone-700/60'
            }`}
          >
            {st.stage}
          </button>
        ))}
      </div>
    </section>
  );
};
