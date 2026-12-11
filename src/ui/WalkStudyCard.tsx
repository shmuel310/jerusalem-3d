import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  Footprints,
  GraduationCap,
  HelpCircle,
  Landmark,
  LogOut,
  Pause,
  Play,
  Scale,
  Share2,
  SkipForward,
  Sparkles,
  Sun,
  UserRound,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PrecisionLevel } from '../data/landmarks';
import { findWalkById, getPublishedWalks } from '../data/walks';
import { useAppStore, WalkLens } from '../store/useAppStore';

const PRECISION_BADGES: Record<
  PrecisionLevel,
  { en: string; zh: string; className: string }
> = {
  named: {
    en: 'Named in Scripture',
    zh: '經文直指地點',
    className: 'border-emerald-400/50 bg-emerald-950/90 text-emerald-200',
  },
  architectural: {
    en: 'Architectural Consensus',
    zh: '考古建築共識',
    className: 'border-amber-400/50 bg-amber-950/90 text-amber-200',
  },
  'court-level': {
    en: 'Court-Level Area',
    zh: '院落範圍推斷',
    className: 'border-sky-400/50 bg-sky-950/90 text-sky-200',
  },
  disputed: {
    en: 'Disputed / Scholarly Debate',
    zh: '學界爭議／考證並陳',
    className: 'border-purple-400/50 bg-purple-950/90 text-purple-200',
  },
};

const LENSES: Array<{
  id: WalkLens;
  en: string;
  zh: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'passage', en: 'Passage', zh: '經文', icon: BookOpen },
  { id: 'of', en: 'Of the text', zh: '文本之內', icon: Sparkles },
  { id: 'behind', en: 'Behind', zh: '文本之後', icon: Landmark },
  { id: 'inFront', en: 'In front', zh: '文本之前', icon: Eye },
];

const SPEED_OPTIONS = [
  { label: '0.5×', value: 12 },
  { label: '1×', value: 24 },
  { label: '1.5×', value: 36 },
  { label: '2×', value: 48 },
];

export const WalkStudyCard: React.FC = () => {
  const {
    lang,
    mode,
    activeWalkId,
    activeStopIndex,
    walkLens,
    isWalking,
    walkSpeed,
    walkProgress,
    soundEnabled,
    enterWalk,
    setWalkStop,
    setWalkLens,
    setIsWalking,
    setWalkSpeed,
    skipToNextStop,
    toggleSound,
    exitWalk,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [showFurtherReading, setShowFurtherReading] = useState(false);
  // Session-only set of stop keys where the pre-passage expectation prompt was dismissed/completed (no scoring, no storage)
  const [dismissedPrompts, setDismissedPrompts] = useState<Record<string, boolean>>({});
  const [revealedViewpoint, setRevealedViewpoint] = useState<Record<string, boolean>>({});

  const publishedWalks = getPublishedWalks();
  const walk = findWalkById(activeWalkId);
  const stop = walk?.stops[activeStopIndex];
  const stopKey = walk && stop ? `${walk.id}:${stop.id}` : '';

  useEffect(() => {
    setShowFurtherReading(false);
  }, [stopKey]);

  if (mode !== 'walk' || !walk || !stop) return null;

  const isZh = lang === 'zh-Hant';
  const hasNext = activeStopIndex < walk.stops.length - 1;
  const hasPrev = activeStopIndex > 0;
  const badge = PRECISION_BADGES[stop.precision];
  const isContemplative = walkLens === 'inFront';
  const showExpectationGate =
    walkLens === 'passage' && Boolean(stop.expectationPrompt) && !dismissedPrompts[stopKey];
  const isViewpointOpen = Boolean(revealedViewpoint[stopKey]);

  const dismissPrompt = () => {
    setDismissedPrompts((prev) => ({ ...prev, [stopKey]: true }));
  };

  const toggleViewpoint = () => {
    setRevealedViewpoint((prev) => ({ ...prev, [stopKey]: !prev[stopKey] }));
  };

  const copyDeepLink = () => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('walk', walk.id);
    url.searchParams.set('stop', String(activeStopIndex + 1));
    url.searchParams.set('lang', lang);
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  // In-front-of-the-text contemplative layout: high-contrast floating card at bottom, clear 3D view
  if (isContemplative) {
    return (
      <section className="pointer-events-auto fixed inset-x-3 bottom-4 z-30 mx-auto max-w-xl rounded-2xl border border-gold-400/50 bg-[#14110d]/95 p-4 text-limestone-50 shadow-2xl backdrop-blur-xl transition-all">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-gold-400" />
            <span className="font-serif text-xs font-semibold tracking-wide text-gold-300">
              {isZh ? '文本之前 · 靜觀默想' : 'In Front of the Text · Contemplation'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWalkLens('passage')}
              className="rounded-lg border border-limestone-300/35 bg-limestone-800 px-2.5 py-1 text-[11px] font-medium text-limestone-50 hover:border-gold-400/70 hover:bg-limestone-700"
            >
              {isZh ? '返回研經卡' : 'Back to Study Card'}
            </button>
            <button
              type="button"
              onClick={exitWalk}
              className="rounded-lg p-1 text-limestone-200 hover:bg-limestone-800 hover:text-white"
              title={isZh ? '離開步行模式' : 'Exit Walk'}
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {stop.inFront.map((q, idx) => (
            <p
              key={idx}
              className="font-serif text-[14px] leading-relaxed text-limestone-50"
            >
              {q[lang]}
            </p>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-limestone-300/20 pt-2.5 text-[11px] text-limestone-200">
          <span>
            {isZh
              ? '拖曳畫面可環顧四周 · 面板與標籤已淡出'
              : 'Drag scene to look around · Panels & labels faded'}
          </span>
          {hasNext && (
            <button
              type="button"
              onClick={() => {
                setWalkLens('passage');
                setIsWalking(true);
              }}
              className="flex items-center gap-1 rounded-lg bg-gold-400 px-3 py-1 font-semibold text-limestone-950 hover:bg-gold-300"
            >
              <Footprints className="h-3.5 w-3.5" />
              <span>{isZh ? '繼續前行' : 'Continue Walk'}</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <aside
      className={`pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden rounded-t-2xl border-t border-gold-400/40 bg-[#16120d]/95 text-limestone-50 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-xl transition-all md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[26rem] md:rounded-2xl md:border ${
        sheetCollapsed ? 'max-h-[4.75rem]' : 'max-h-[54vh] md:max-h-none'
      }`}
    >
      {/* Walk Switcher Bar + Stop Header */}
      <div className="border-b border-limestone-300/20 bg-[#1d1711] px-3.5 py-2.5">
        {publishedWalks.length > 1 && (
          <div className="mb-2 flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1">
              {publishedWalks.map((w) => {
                const active = w.id === walk.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => enterWalk(w.id, 0)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-gold-400 text-limestone-950 shadow'
                        : 'border border-limestone-300/25 bg-limestone-900 text-limestone-200 hover:border-gold-400/50 hover:text-white'
                    }`}
                  >
                    {w.id === 'john'
                      ? isZh
                        ? '約翰福音 (4)'
                        : 'John (4)'
                      : w.id === 'acts'
                        ? isZh
                          ? '使徒行傳 (6)'
                          : 'Acts (6)'
                        : w.title[lang]}
                  </button>
                );
              })}
            </div>

            {stop.lighting && (
              <span
                className="inline-flex items-center gap-1 rounded-md border border-gold-400/25 bg-limestone-950 px-1.5 py-0.5 text-[10px] text-gold-300"
                title={isZh ? '本站點預設光線時辰' : 'Stop lighting time'}
              >
                <Sun className="h-3 w-3 text-gold-400" />
                <span className="max-w-[9.5rem] truncate">{stop.lighting.label[lang]}</span>
              </span>
            )}
          </div>
        )}

        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-300">
              <Footprints className="h-3 w-3" />
              {activeStopIndex + 1} / {walk.stops.length}
            </span>
            <span
              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
            >
              {isZh ? badge.zh : badge.en}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleSound}
              title={
                soundEnabled
                  ? isZh
                    ? '關閉環境音效'
                    : 'Mute ambient sound'
                  : isZh
                    ? '開啟柔和環境音效（預設關閉）'
                    : 'Enable subtle ambient sound (off by default)'
              }
              className={`rounded-lg p-1 transition ${
                soundEnabled
                  ? 'bg-gold-400/25 text-gold-300'
                  : 'text-limestone-200 hover:bg-limestone-800 hover:text-white'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={copyDeepLink}
              title={isZh ? '複製此站點分享連結' : 'Copy stop deep link'}
              className="rounded-lg p-1 text-limestone-200 hover:bg-limestone-800 hover:text-white"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSheetCollapsed((v) => !v)}
              className="rounded-lg p-1 text-limestone-200 hover:bg-limestone-800 hover:text-white md:hidden"
              aria-label="Toggle study sheet"
            >
              {sheetCollapsed ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={exitWalk}
              title={isZh ? '返回鳥瞰視角' : 'Return to aerial orbit view'}
              className="flex items-center gap-1 rounded-lg border border-limestone-300/30 bg-limestone-900 px-2 py-1 text-[11px] font-medium text-limestone-100 hover:border-gold-400/70 hover:text-white"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline">{isZh ? '離開步行' : 'Aerial'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-[15px] font-bold leading-snug text-white">
            {stop.title[lang]}
          </h2>
          <span className="shrink-0 text-[11px] font-semibold text-gold-300">
            {stop.passageRef[lang]}
          </span>
        </div>
      </div>

      {/* Walk Playback & Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-limestone-300/20 bg-[#120e0a] px-3.5 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWalkStop(activeStopIndex - 1)}
            disabled={!hasPrev}
            className="rounded-lg bg-limestone-800 p-1.5 text-limestone-50 hover:bg-limestone-700 disabled:opacity-35"
            aria-label="Previous stop"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {hasNext ? (
            <button
              type="button"
              onClick={() => setIsWalking(!isWalking)}
              className="flex items-center gap-1.5 rounded-lg bg-gold-400 px-3 py-1 text-xs font-bold text-limestone-950 shadow hover:bg-gold-300"
            >
              {isWalking ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>
                {isWalking
                  ? isZh
                    ? '暫停環顧'
                    : 'Pause'
                  : walkProgress > 0
                    ? isZh
                      ? '繼續步行'
                      : 'Continue'
                    : isZh
                      ? '步行前往下站'
                      : 'Walk Next'}
              </span>
            </button>
          ) : (
            <span className="rounded-lg border border-gold-400/40 bg-gold-400/15 px-2.5 py-1 text-[11px] font-semibold text-gold-300">
              {isZh ? '終點站' : 'Final Stop'}
            </span>
          )}

          {hasNext && (
            <button
              type="button"
              onClick={skipToNextStop}
              title={isZh ? '直接跳至下一站' : 'Skip to next stop'}
              className="flex items-center gap-1 rounded-lg border border-limestone-300/30 bg-limestone-900 px-2 py-1 text-[11px] font-medium text-limestone-100 hover:border-gold-400/60 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>{isZh ? '跳至下站' : 'Skip'}</span>
            </button>
          )}
        </div>

        {/* Adjustable Walking Speed */}
        <div className="flex items-center gap-0.5 rounded-lg border border-limestone-300/20 bg-limestone-900 p-0.5">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setWalkSpeed(opt.value)}
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                walkSpeed === opt.value
                  ? 'bg-gold-400 font-bold text-limestone-950'
                  : 'text-limestone-200 hover:text-white'
              }`}
              title={isZh ? '步行速度' : 'Walking speed'}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Progress bar while walking between stops */}
      {(isWalking || walkProgress > 0) && hasNext && (
        <div className="h-1.5 w-full bg-limestone-900">
          <div
            className="h-full bg-gold-400 transition-all duration-150"
            style={{ width: `${Math.round(walkProgress * 100)}%` }}
          />
        </div>
      )}

      {/* Three Worlds Lens Tabs */}
      <div className="grid grid-cols-4 gap-1 border-b border-limestone-300/20 bg-[#1a1510] px-3 py-2">
        {LENSES.map((lens) => {
          const Icon = lens.icon;
          const active = walkLens === lens.id;
          return (
            <button
              key={lens.id}
              type="button"
              onClick={() => setWalkLens(lens.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-1.5 text-[10px] font-semibold transition ${
                active
                  ? 'bg-gold-400 text-limestone-950 shadow'
                  : 'bg-limestone-800 text-limestone-100 hover:bg-limestone-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{isZh ? lens.zh : lens.en}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Lens Body — high-contrast typography */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-[#16120d] px-3.5 py-3 text-[13px] leading-relaxed text-limestone-50">
        {/* PASSAGE LENS (Arrival Default, preceded by optional Phase 3 Expectation Prompt) */}
        {walkLens === 'passage' && (
          <>
            {showExpectationGate && stop.expectationPrompt ? (
              <div className="space-y-3 rounded-xl border border-gold-400/45 bg-[#231d15] p-3.5 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold-300">
                    <HelpCircle className="h-3.5 w-3.5 text-gold-400" />
                    {isZh ? '讀經前先停步觀察' : 'Before You Read · Pause & Look'}
                  </span>
                  <button
                    type="button"
                    onClick={dismissPrompt}
                    className="rounded-md border border-limestone-300/30 px-2 py-0.5 text-[11px] font-medium text-limestone-200 hover:border-gold-400 hover:text-white"
                  >
                    {isZh ? '略過' : 'Skip'}
                  </button>
                </div>

                <p className="font-serif text-[14px] leading-relaxed text-white">
                  {stop.expectationPrompt[lang]}
                </p>

                <p className="text-[11px] text-limestone-300">
                  {isZh
                    ? '先拖曳 3D 畫面環顧眼前空間，不計分、不存檔，準備好再打開經文。'
                    : 'Look around the 3D space first—no score or saved answer—then open the passage.'}
                </p>

                <button
                  type="button"
                  onClick={dismissPrompt}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold-400 px-3 py-2 text-xs font-bold text-limestone-950 shadow hover:bg-gold-300"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{isZh ? '打開經文' : 'Read the Passage'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-2 rounded-xl border border-gold-400/35 bg-[#221c14] p-3.5">
                  {stop.verses.map((v) => (
                    <p key={v.verse} className="leading-relaxed text-limestone-50">
                      <sup className="mr-1 font-mono text-[10px] font-bold text-gold-300">
                        {v.verse}
                      </sup>
                      <span>{v[lang]}</span>
                    </p>
                  ))}
                </div>
                <p className="text-[11px] text-limestone-300">{walk.scriptureNotice[lang]}</p>

                {/* Phase 3 Viewpoint — explicitly separated & labeled as imaginative reconstruction */}
                {stop.viewpoint && (
                  <div className="rounded-xl border border-amber-400/35 bg-[#241c13]">
                    <button
                      type="button"
                      onClick={toggleViewpoint}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <UserRound className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="text-xs font-semibold text-amber-200">
                          {isZh ? '現場想像視角：' : 'Viewpoint: '}
                          {stop.viewpoint.role[lang]}
                        </span>
                      </div>
                      {isViewpointOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 text-amber-300" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </button>
                    {isViewpointOpen && (
                      <div className="space-y-2 border-t border-amber-400/25 px-3 py-2.5">
                        <span className="inline-block rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          {isZh
                            ? '想像視角重建——與「文本之後」歷史考證分列'
                            : 'Imaginative Reconstruction — Separate from Historical Notes'}
                        </span>
                        <p className="font-serif text-[12.5px] leading-relaxed text-limestone-100">
                          {stop.viewpoint.reflection[lang]}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-1.5 rounded-lg border border-limestone-300/20 bg-[#201a13] px-2.5 py-2 text-[11px] text-limestone-200">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                  <span>
                    {isZh
                      ? '可隨時拖曳畫面環顧四周，或切換上方三個研經透鏡。'
                      : 'Drag the 3D scene to look around at eye level, or switch lenses above.'}
                  </span>
                </div>
              </>
            )}
          </>
        )}

        {/* OF THE TEXT LENS (Passage highlighted + Key Terms + Literary Structure) */}
        {walkLens === 'of' && (
          <>
            <div className="space-y-1.5 rounded-xl border border-limestone-300/25 bg-[#1f1912] p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gold-300">
                {isZh ? '經文重點標示' : 'Highlighted Passage'}
              </div>
              {stop.verses.map((v) => (
                <p
                  key={v.verse}
                  className={`rounded px-2 py-1 leading-relaxed ${
                    v.highlight
                      ? 'bg-gold-400/20 text-white ring-1 ring-gold-400/45'
                      : 'text-limestone-200'
                  }`}
                >
                  <sup className="mr-1 font-mono text-[10px] font-bold text-gold-300">
                    {v.verse}
                  </sup>
                  <span>{v[lang]}</span>
                </p>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-gold-300">
                {isZh ? '希臘文關鍵詞' : 'Key Greek Terms'}
              </div>
              <div className="grid gap-1.5">
                {stop.keyTerms.map((kt) => (
                  <div
                    key={kt.term}
                    className="rounded-lg border border-limestone-300/25 bg-[#221c14] px-2.5 py-2"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif text-[13px] font-bold text-gold-300">
                        {kt.term}
                      </span>
                      <span className="font-mono text-[11px] text-limestone-300">
                        ({kt.translit})
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-limestone-100">{kt.gloss[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-limestone-300/25 bg-[#221c14] p-3">
              <div className="mb-1 text-xs font-bold text-gold-300">
                {isZh ? '文學結構與經文脈絡' : 'Literary Structure & Narrative Context'}
              </div>
              <p className="leading-relaxed text-limestone-50">{stop.of[lang]}</p>
            </div>
          </>
        )}

        {/* BEHIND THE TEXT LENS (History, Place, Two Claims, Precision Badge, Citations & Further Reading) */}
        {walkLens === 'behind' && (
          <>
            <div className="rounded-xl border border-limestone-300/25 bg-[#221c14] p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gold-300">
                  {isZh ? '歷史、考古與地理背景' : 'History, Archaeology & Place'}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
                >
                  {isZh ? badge.zh : badge.en}
                </span>
              </div>
              <p className="leading-relaxed text-limestone-50">{stop.behind[lang]}</p>
            </div>

            {/* Phase 3 Two Claims: City Claim vs. Text Answer */}
            {stop.twoClaims && (
              <div className="space-y-2 rounded-xl border border-gold-400/35 bg-[#201911] p-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gold-300">
                  <Scale className="h-3.5 w-3.5 text-gold-400" />
                  <span>
                    {isZh ? '空間宣稱 vs. 文本回應' : 'Two Claims · Space vs. Scripture'}
                  </span>
                </div>
                <div className="rounded-lg border border-limestone-300/20 bg-[#17130d] p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    {isZh ? '建築與城市所宣告的' : 'What the City & Architecture Claim'}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-limestone-100">
                    {stop.twoClaims.cityClaim[lang]}
                  </p>
                </div>
                <div className="rounded-lg border border-gold-400/30 bg-[#1c170f] p-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {isZh ? '經文在此處的回應' : 'How the Text Answers'}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white">
                    {stop.twoClaims.textAnswer[lang]}
                  </p>
                </div>
                <div className="text-[11px] text-limestone-300">
                  <span className="font-semibold text-limestone-200">
                    {isZh ? '考證確信度：' : 'Confidence: '}
                  </span>
                  {stop.twoClaims.confidence[lang]}
                </div>
              </div>
            )}

            {stop.modelDiscrepancyNote && (
              <div className="rounded-xl border border-purple-400/45 bg-purple-950/75 p-3 text-xs leading-relaxed text-purple-100">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-purple-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{isZh ? '模型與學界討論備註' : 'Model & Scholarship Note'}</span>
                </div>
                <p>{stop.modelDiscrepancyNote[lang]}</p>
              </div>
            )}

            {/* Primary Citations from Gemini Notebooks & Sefaria */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gold-300">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  {isZh
                    ? '學術與拉比文獻引用（NotebookLM · Sefaria）'
                    : 'Academic & Rabbinic Citations (NotebookLM · Sefaria)'}
                </span>
              </div>
              {stop.sources.map((src, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-limestone-300/25 bg-[#1f1912] p-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-white">
                      {src.author ? `${src.author}, ` : ''}
                      <em className="font-serif">{src.work}</em>
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-mono text-gold-300">{src.pages}</span>
                    {src.notebook && (
                      <span className="rounded bg-limestone-800 px-1.5 py-0.5 text-limestone-100">
                        {src.notebook}
                      </span>
                    )}
                  </div>
                  {src.note && (
                    <p className="mt-1 text-[11px] leading-relaxed text-limestone-200">
                      {src.note[lang]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Further Academic Reading */}
            {stop.furtherReading.length > 0 && (
              <div className="rounded-xl border border-limestone-300/25 bg-[#1f1912]">
                <button
                  type="button"
                  onClick={() => setShowFurtherReading((v) => !v)}
                  className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-limestone-100 hover:text-gold-300"
                >
                  <span>
                    {isZh
                      ? `進階學術延伸閱讀 (${stop.furtherReading.length})`
                      : `Further Academic Reading (${stop.furtherReading.length})`}
                  </span>
                  {showFurtherReading ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {showFurtherReading && (
                  <div className="space-y-1.5 border-t border-limestone-300/20 px-3 py-2.5 text-[11px] text-limestone-100">
                    {stop.furtherReading.map((ref, idx) => (
                      <div key={idx} className="leading-relaxed">
                        <span className="font-semibold text-white">
                          {ref.author ? `${ref.author}, ` : ''}
                        </span>
                        <span className="italic">{ref.work}</span>,{' '}
                        <span className="font-mono text-gold-300">{ref.pages}</span>
                        {ref.notebook && (
                          <span className="ml-1 text-limestone-300">[{ref.notebook}]</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Dynamic Stop Stepper Footer (adapts cleanly to 4-stop John or 6-stop Acts) */}
      <footer
        className={`grid gap-1 border-t border-limestone-300/20 bg-[#120e0a] px-3 py-2 ${
          walk.stops.length <= 4 ? 'grid-cols-4' : 'grid-cols-3'
        }`}
      >
        {walk.stops.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setWalkStop(idx)}
            className={`truncate rounded-md px-1.5 py-1 text-center text-[10px] font-semibold transition ${
              idx === activeStopIndex
                ? 'bg-gold-400 text-limestone-950 shadow'
                : 'bg-limestone-800 text-limestone-100 hover:bg-limestone-700 hover:text-white'
            }`}
            title={st.title[lang]}
          >
            {idx + 1}. {st.shortLabel ? st.shortLabel[lang] : st.title[lang]}
          </button>
        ))}
      </footer>
    </aside>
  );
};
