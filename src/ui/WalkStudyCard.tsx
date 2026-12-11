import React, { useState } from 'react';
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
  Landmark,
  LogOut,
  Pause,
  Play,
  Share2,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { PrecisionLevel } from '../data/landmarks';
import { findWalkById } from '../data/walks';
import { useAppStore, WalkLens } from '../store/useAppStore';

const PRECISION_BADGES: Record<
  PrecisionLevel,
  { en: string; zh: string; className: string }
> = {
  named: {
    en: 'Named in Scripture',
    zh: '經文直指地點',
    className: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  },
  architectural: {
    en: 'Architectural Consensus',
    zh: '考古建築共識',
    className: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  },
  'court-level': {
    en: 'Court-Level Area',
    zh: '院落範圍推斷',
    className: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  },
  disputed: {
    en: 'Disputed / Scholarly Debate',
    zh: '學界爭議／考證並陳',
    className: 'border-purple-400/40 bg-purple-500/15 text-purple-200',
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
    setWalkStop,
    setWalkLens,
    setIsWalking,
    setWalkSpeed,
    skipToNextStop,
    exitWalk,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [showFurtherReading, setShowFurtherReading] = useState(false);

  if (mode !== 'walk') return null;

  const walk = findWalkById(activeWalkId);
  const stop = walk?.stops[activeStopIndex];
  if (!walk || !stop) return null;

  const isZh = lang === 'zh-Hant';
  const hasNext = activeStopIndex < walk.stops.length - 1;
  const hasPrev = activeStopIndex > 0;
  const badge = PRECISION_BADGES[stop.precision];
  const isContemplative = walkLens === 'inFront';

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

  // In-front-of-the-text contemplative layout: minimal floating prompt at bottom, clear 3D view
  if (isContemplative) {
    return (
      <section className="pointer-events-auto fixed inset-x-3 bottom-4 z-30 mx-auto max-w-xl rounded-2xl border border-gold-400/35 bg-limestone-900/72 p-4 shadow-2xl backdrop-blur-md transition-all">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-gold-400" />
            <span className="font-serif text-xs font-semibold tracking-wide text-gold-400">
              {isZh ? '文本之前 · 靜觀默想' : 'In Front of the Text · Contemplation'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setWalkLens('passage')}
              className="rounded-lg border border-limestone-300/25 px-2.5 py-1 text-[11px] font-medium text-limestone-100 hover:border-gold-400/60 hover:bg-limestone-800/70"
            >
              {isZh ? '返回研經卡' : 'Back to Study Card'}
            </button>
            <button
              type="button"
              onClick={exitWalk}
              className="rounded-lg p-1 text-limestone-300 hover:bg-limestone-700/50 hover:text-white"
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
              className="font-serif text-sm leading-relaxed text-limestone-50/95"
            >
              {q[lang]}
            </p>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-limestone-300/15 pt-2.5 text-[11px] text-limestone-300">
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
              className="flex items-center gap-1 rounded-lg bg-gold-400 px-3 py-1 font-semibold text-limestone-900 hover:bg-gold-500"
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
      className={`pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden rounded-t-2xl border-t border-limestone-300/25 bg-limestone-900/92 shadow-2xl backdrop-blur-md transition-all md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[25rem] md:rounded-2xl md:border ${
        sheetCollapsed ? 'max-h-[4.5rem]' : 'max-h-[48vh] md:max-h-none'
      }`}
    >
      {/* Mobile drag/collapse handle + Stop Header */}
      <div className="border-b border-limestone-300/15 px-3.5 py-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-400">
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
              onClick={copyDeepLink}
              title={isZh ? '複製此站點分享連結' : 'Copy stop deep link'}
              className="rounded-lg p-1 text-limestone-300 hover:bg-limestone-700/50 hover:text-white"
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
              className="rounded-lg p-1 text-limestone-300 hover:bg-limestone-700/50 hover:text-white md:hidden"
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
              className="flex items-center gap-1 rounded-lg border border-limestone-300/20 px-2 py-1 text-[11px] font-medium text-limestone-200 hover:border-gold-400/60 hover:text-white"
            >
              <LogOut className="h-3 w-3" />
              <span className="hidden sm:inline">{isZh ? '離開步行' : 'Aerial View'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-base font-bold leading-snug text-limestone-50">
            {stop.title[lang]}
          </h2>
          <span className="shrink-0 text-[11px] font-medium text-gold-400">
            {stop.passageRef[lang]}
          </span>
        </div>
      </div>

      {/* Walk Playback & Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-limestone-300/15 bg-limestone-950/35 px-3.5 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setWalkStop(activeStopIndex - 1)}
            disabled={!hasPrev}
            className="rounded-lg bg-limestone-700/40 p-1.5 text-limestone-100 hover:bg-limestone-700/70 disabled:opacity-35"
            aria-label="Previous stop"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {hasNext ? (
            <button
              type="button"
              onClick={() => setIsWalking(!isWalking)}
              className="flex items-center gap-1.5 rounded-lg bg-gold-400 px-3 py-1 text-xs font-semibold text-limestone-900 shadow hover:bg-gold-500"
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
                      : 'Continue'}
              </span>
            </button>
          ) : (
            <span className="rounded-lg border border-gold-400/30 bg-gold-400/10 px-2.5 py-1 text-[11px] font-medium text-gold-300">
              {isZh ? '終點站' : 'Final Stop'}
            </span>
          )}

          {hasNext && (
            <button
              type="button"
              onClick={skipToNextStop}
              title={isZh ? '直接跳至下一站' : 'Skip to next stop'}
              className="flex items-center gap-1 rounded-lg border border-limestone-300/20 px-2 py-1 text-[11px] font-medium text-limestone-200 hover:border-gold-400/50 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>{isZh ? '跳至下站' : 'Skip'}</span>
            </button>
          )}
        </div>

        {/* Adjustable Walking Speed */}
        <div className="flex items-center gap-0.5 rounded-lg border border-limestone-300/15 bg-limestone-900/70 p-0.5">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setWalkSpeed(opt.value)}
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] transition ${
                walkSpeed === opt.value
                  ? 'bg-gold-400 font-bold text-limestone-900'
                  : 'text-limestone-300 hover:text-white'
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
        <div className="h-1 w-full bg-limestone-800">
          <div
            className="h-full bg-gold-400 transition-all duration-150"
            style={{ width: `${Math.round(walkProgress * 100)}%` }}
          />
        </div>
      )}

      {/* Three Worlds Lens Tabs */}
      <div className="grid grid-cols-4 gap-1 border-b border-limestone-300/15 px-3 py-2">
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
                  ? 'bg-gold-400 text-limestone-900 shadow'
                  : 'bg-limestone-800/60 text-limestone-200 hover:bg-limestone-700/60'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{isZh ? lens.zh : lens.en}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Lens Body */}
      <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3 text-xs leading-relaxed text-limestone-100">
        {/* PASSAGE LENS (Arrival Default) */}
        {walkLens === 'passage' && (
          <>
            <div className="space-y-2 rounded-xl border border-gold-400/20 bg-gold-400/5 p-3">
              {stop.verses.map((v) => (
                <p key={v.verse} className="leading-relaxed text-limestone-50">
                  <sup className="mr-1 font-mono text-[10px] font-bold text-gold-400">
                    {v.verse}
                  </sup>
                  <span>{v[lang]}</span>
                </p>
              ))}
            </div>
            <p className="text-[10px] text-limestone-300/80">{walk.scriptureNotice[lang]}</p>
            <div className="flex items-center gap-1.5 rounded-lg border border-limestone-300/15 bg-limestone-800/50 px-2.5 py-2 text-[11px] text-limestone-300">
              <Compass className="h-3.5 w-3.5 shrink-0 text-gold-400" />
              <span>
                {isZh
                  ? '可隨時拖曳畫面環顧四周，或切換上方三個研經透鏡。'
                  : 'Drag the 3D scene to look around at eye level, or open the three lenses above.'}
              </span>
            </div>
          </>
        )}

        {/* OF THE TEXT LENS (Passage highlighted + Key Terms + Literary Structure) */}
        {walkLens === 'of' && (
          <>
            <div className="space-y-1.5 rounded-xl border border-limestone-300/15 bg-limestone-950/40 p-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-gold-400">
                {isZh ? '經文重點標示' : 'Highlighted Passage'}
              </div>
              {stop.verses.map((v) => (
                <p
                  key={v.verse}
                  className={`rounded px-1.5 py-0.5 leading-relaxed ${
                    v.highlight
                      ? 'bg-gold-400/18 text-limestone-50 ring-1 ring-gold-400/30'
                      : 'text-limestone-300/75'
                  }`}
                >
                  <sup className="mr-1 font-mono text-[10px] font-bold text-gold-400">
                    {v.verse}
                  </sup>
                  <span>{v[lang]}</span>
                </p>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-gold-400">
                {isZh ? '希臘文關鍵詞' : 'Key Greek Terms'}
              </div>
              <div className="grid gap-1.5">
                {stop.keyTerms.map((kt) => (
                  <div
                    key={kt.term}
                    className="rounded-lg border border-limestone-300/15 bg-limestone-800/50 px-2.5 py-1.5"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif text-xs font-bold text-gold-300">{kt.term}</span>
                      <span className="font-mono text-[10px] text-limestone-300">
                        ({kt.translit})
                      </span>
                    </div>
                    <p className="text-[11px] text-limestone-200">{kt.gloss[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-limestone-300/15 bg-limestone-800/40 p-3">
              <div className="mb-1 text-[11px] font-semibold text-gold-400">
                {isZh ? '文學結構與約翰福音脈絡' : 'Structure & Links in John'}
              </div>
              <p className="leading-relaxed text-limestone-100">{stop.of[lang]}</p>
            </div>
          </>
        )}

        {/* BEHIND THE TEXT LENS (History, Place, Precision Badge, Citations & Further Reading) */}
        {walkLens === 'behind' && (
          <>
            <div className="rounded-xl border border-limestone-300/15 bg-limestone-800/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-gold-400">
                  {isZh ? '歷史、考古與地理背景' : 'History, Archaeology & Place'}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${badge.className}`}
                >
                  {isZh ? badge.zh : badge.en}
                </span>
              </div>
              <p className="leading-relaxed text-limestone-100">{stop.behind[lang]}</p>
            </div>

            {stop.modelDiscrepancyNote && (
              <div className="rounded-xl border border-purple-400/30 bg-purple-500/10 p-2.5 text-[11px] leading-relaxed text-purple-100">
                <div className="mb-1 flex items-center gap-1.5 font-semibold text-purple-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{isZh ? '模型與學界討論備註' : 'Model & Scholarship Note'}</span>
                </div>
                <p>{stop.modelDiscrepancyNote[lang]}</p>
              </div>
            )}

            {/* Primary Citations from Gemini Notebooks */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gold-400">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>
                  {isZh
                    ? '學術引用與出處（@Gemini Notebook）'
                    : 'Academic Citations (@Gemini Notebook)'}
                </span>
              </div>
              {stop.sources.map((src, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-limestone-300/15 bg-limestone-950/45 p-2.5 text-[11px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-limestone-50">
                      {src.author ? `${src.author}, ` : ''}
                      <em className="font-serif">{src.work}</em>
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="font-mono text-gold-300">{src.pages}</span>
                    {src.notebook && (
                      <span className="rounded bg-limestone-700/70 px-1.5 py-0.5 text-limestone-200">
                        {src.notebook}
                      </span>
                    )}
                  </div>
                  {src.note && (
                    <p className="mt-1 text-[10px] leading-relaxed text-limestone-300">
                      {src.note[lang]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Further Academic Reading */}
            {stop.furtherReading.length > 0 && (
              <div className="rounded-xl border border-limestone-300/15 bg-limestone-800/35">
                <button
                  type="button"
                  onClick={() => setShowFurtherReading((v) => !v)}
                  className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold text-limestone-200 hover:text-gold-400"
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
                  <div className="space-y-1.5 border-t border-limestone-300/15 px-3 py-2 text-[10px] text-limestone-200">
                    {stop.furtherReading.map((ref, idx) => (
                      <div key={idx} className="leading-relaxed">
                        <span className="font-semibold text-limestone-100">
                          {ref.author ? `${ref.author}, ` : ''}
                        </span>
                        <span className="italic">{ref.work}</span>,{' '}
                        <span className="font-mono text-gold-300">{ref.pages}</span>
                        {ref.notebook && (
                          <span className="ml-1 text-limestone-400">[{ref.notebook}]</span>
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

      {/* Stop Stepper Footer */}
      <footer className="grid grid-cols-4 gap-1 border-t border-limestone-300/15 bg-limestone-950/50 px-3 py-2">
        {walk.stops.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setWalkStop(idx)}
            className={`truncate rounded-md px-1.5 py-1 text-center text-[10px] font-semibold transition ${
              idx === activeStopIndex
                ? 'bg-gold-400 text-limestone-900 shadow'
                : 'bg-limestone-800/70 text-limestone-300 hover:bg-limestone-700/70 hover:text-white'
            }`}
            title={st.title[lang]}
          >
            {idx + 1}. {st.id === 'bethesda' ? (isZh ? '畢士大' : 'Bethesda') : st.id === 'tabernacles' ? (isZh ? '聖殿' : 'Temple') : st.id === 'siloam' ? (isZh ? '西羅亞' : 'Siloam') : isZh ? '所羅門廊' : 'Solomon'}
          </button>
        ))}
      </footer>
    </aside>
  );
};
