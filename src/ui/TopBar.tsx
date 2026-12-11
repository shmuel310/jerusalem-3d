import React, { useState } from 'react';
import {
  Castle,
  Check,
  Compass,
  Eye,
  Footprints,
  Grid,
  Languages,
  Layers,
  Map,
  MapPin,
  Scissors,
  Share2,
  Sun,
} from 'lucide-react';
import { CameraPresetId, EraFilter, useAppStore } from '../store/useAppStore';

const ERAS: Array<{ id: EraFilter; en: string; zh: string }> = [
  { id: 'all', en: 'All Sites', zh: '全部地點' },
  { id: 'holyland', en: 'Holyland Model', zh: '聖地模型' },
  { id: 'early', en: 'Early Life', zh: '童年少年' },
  { id: 'ministry', en: 'Ministry & Feasts', zh: '公開傳道' },
  { id: 'passion', en: 'Passion Week', zh: '受難週' },
  { id: 'lastday', en: 'Last Day (7 Stages)', zh: '最後一日（七站）' },
];

const PRESETS: Array<{ id: CameraPresetId; en: string; zh: string }> = [
  { id: 'overview', en: 'City Overview', zh: '全城俯瞰' },
  { id: 'temple-aerial', en: 'Temple Mount', zh: '聖殿山' },
  { id: 'southern-steps', en: 'Southern Steps', zh: '南側台階' },
  { id: 'western-wall-arches', en: 'Western Wall Arches', zh: '西牆拱門與大橋' },
  { id: 'mount-of-olives', en: 'Mount of Olives', zh: '橄欖山遠眺' },
  { id: 'herods-palace', en: "Herod's Palace & Towers", zh: '希律王宮與三塔' },
  { id: 'upper-city', en: 'Upper City & Agora', zh: '上城與劇場廣場' },
  { id: 'city-of-david', en: 'City of David & Ophel', zh: '大衛城與俄斐勒' },
  { id: 'antonia-bethesda', en: 'Antonia & Bethesda', zh: '安東尼亞堡與畢士大' },
  { id: 'golgotha', en: 'Golgotha', zh: '各各他' },
];

export const TopBar: React.FC = () => {
  const {
    lang,
    setLang,
    mode,
    walkLens,
    activeWalkId,
    activeStopIndex,
    enterWalk,
    exitWalk,
    era,
    setEra,
    activeStage,
    showCutaway,
    toggleCutaway,
    showRoofs,
    toggleRoofs,
    showSquare500,
    toggleSquare500,
    showModernOverlay,
    toggleModernOverlay,
    showHolyland66,
    toggleHolyland66,
    showLabels,
    toggleLabels,
    showDistricts,
    toggleDistricts,
    hour,
    setHour,
    flyToPreset,
  } = useAppStore();

  const [copied, setCopied] = useState(false);
  const isZh = lang === 'zh-Hant';
  const isWalk = mode === 'walk';
  const fadeForContemplation = isWalk && walkLens === 'inFront';

  const copyShareUrl = () => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('lang', lang);
    if (isWalk) {
      url.searchParams.set('walk', activeWalkId);
      url.searchParams.set('stop', String(activeStopIndex + 1));
    } else {
      url.searchParams.set('era', era);
      url.searchParams.set('stage', String(activeStage + 1));
      if (showCutaway) url.searchParams.set('cutaway', '1');
      if (showHolyland66) url.searchParams.set('holyland66', '1');
    }
    navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 transition-opacity duration-500 ${
        fadeForContemplation ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Title, Walkable Commentary Toggle & Era Tabs */}
      <div
        className={`flex flex-wrap items-center gap-2 rounded-xl border border-limestone-300/20 bg-limestone-900/85 px-3 py-2 shadow-xl backdrop-blur-md ${
          fadeForContemplation ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <div className="mr-1 border-r border-limestone-300/20 pr-3">
          <h1 className="font-serif text-sm font-bold tracking-wide text-gold-400">
            {showHolyland66
              ? isZh
                ? '耶路撒冷 · 主後 66 年聖地模型'
                : 'Jerusalem · AD 66 Holyland Model'
              : isZh
                ? '耶路撒冷 · 主後 30–33 年'
                : 'Jerusalem · AD 30–33'}
          </h1>
          <p className="text-[11px] text-limestone-200/80">
            {isWalk
              ? isZh
                ? '步行註釋 · 約翰福音四站'
                : 'Walkable Commentary · Gospel of John'
              : isZh
                ? '第二聖殿時期三維建築模型'
                : 'Second Temple Architectural Model'}
          </p>
        </div>

        {/* Walk Mode Primary Entry / Exit Toggle */}
        <button
          type="button"
          onClick={() => (isWalk ? exitWalk() : enterWalk('john'))}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            isWalk
              ? 'border-gold-400 bg-gold-400 text-limestone-900 shadow'
              : 'border-gold-400/50 bg-gold-400/15 text-gold-300 hover:bg-gold-400/25'
          }`}
        >
          <Footprints className="h-3.5 w-3.5" />
          <span>{isWalk ? (isZh ? '步行中（返回鳥瞰）' : 'Walk (Exit)') : isZh ? '步行註釋' : 'Walk'}</span>
        </button>

        {!isWalk && (
          <div className="flex flex-wrap gap-1">
            {ERAS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setEra(item.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  era === item.id
                    ? 'bg-gold-400 text-limestone-900 shadow'
                    : 'text-limestone-100/85 hover:bg-limestone-700/50'
                }`}
              >
                {isZh ? item.zh : item.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Camera Presets, Inspection Toggles, Sun Slider, Share & Bilingual Switch */}
      <div
        className={`flex flex-wrap items-center gap-1.5 rounded-xl border border-limestone-300/20 bg-limestone-900/85 px-2.5 py-2 shadow-xl backdrop-blur-md ${
          fadeForContemplation ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {!isWalk && (
          <>
            <div className="flex items-center gap-1 border-r border-limestone-300/20 pr-2">
              <Compass className="h-3.5 w-3.5 text-gold-400" />
              <select
                aria-label="Camera preset"
                onChange={(e) => flyToPreset(e.target.value as CameraPresetId)}
                defaultValue="overview"
                className="rounded bg-limestone-900/90 px-1.5 py-1 text-xs text-limestone-100 outline-none ring-1 ring-limestone-300/20 focus:ring-gold-400"
              >
                {PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isZh ? p.zh : p.en}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={toggleCutaway}
              title={isZh ? '聖殿主殿剖面 (X)' : 'Sanctuary Cutaway (X)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showCutaway ? 'bg-gold-400 text-limestone-900' : 'text-limestone-100 hover:bg-limestone-700/50'
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>{isZh ? '剖面' : 'Cutaway'}</span>
            </button>

            <button
              type="button"
              onClick={toggleRoofs}
              title={isZh ? '顯示/隱藏屋頂 (R)' : 'Toggle Roofs (R)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                !showRoofs ? 'bg-gold-400 text-limestone-900' : 'text-limestone-100 hover:bg-limestone-700/50'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isZh ? '屋頂' : 'Roofs'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSquare500}
              title={isZh ? '500 肘聖殿方陣 (Q)' : '500-Cubit Sacred Square (Q)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showSquare500 ? 'bg-gold-400 text-limestone-900' : 'text-limestone-100 hover:bg-limestone-700/50'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              <span>{isZh ? '500肘' : '500c'}</span>
            </button>

            <button
              type="button"
              onClick={toggleHolyland66}
              title={
                isZh
                  ? '主後 66 年聖地模型第三道城牆與普塞菲努斯塔 (H)'
                  : 'AD 66 Holyland Model Third Wall & Tower of Psephinus (H)'
              }
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showHolyland66 ? 'bg-amber-400 text-limestone-900' : 'text-limestone-100 hover:bg-limestone-700/50'
              }`}
            >
              <Castle className="h-3.5 w-3.5" />
              <span>{isZh ? '66年三牆' : 'AD 66'}</span>
            </button>

            <button
              type="button"
              onClick={toggleModernOverlay}
              title={isZh ? '現代舊城牆輪廓 (M)' : 'Modern Old City Overlay (M)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showModernOverlay ? 'bg-sky-400 text-limestone-900' : 'text-limestone-100 hover:bg-limestone-700/50'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              <span>{isZh ? '今昔' : 'Modern'}</span>
            </button>

            <button
              type="button"
              onClick={toggleDistricts}
              title={isZh ? '顯示/隱藏五大城區標籤 (D)' : 'Toggle District Labels (D)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showDistricts ? 'text-gold-400 hover:bg-limestone-700/50' : 'bg-limestone-700/70 text-limestone-300'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{isZh ? '城區' : 'Districts'}</span>
            </button>

            <button
              type="button"
              onClick={toggleLabels}
              title={isZh ? '顯示/隱藏地標標籤 (L)' : 'Toggle Labels (L)'}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
                showLabels ? 'text-limestone-100 hover:bg-limestone-700/50' : 'bg-limestone-700/70 text-limestone-300'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </>
        )}

        <div className="flex items-center gap-1.5 border-l border-limestone-300/20 pl-2">
          <Sun className="h-3.5 w-3.5 text-gold-400" />
          <input
            type="range"
            min={0}
            max={23.5}
            step={0.5}
            value={hour}
            onChange={(e) => setHour(parseFloat(e.target.value))}
            aria-label="Jerusalem Solar Hour"
            className="w-16 accent-gold-400"
          />
          <span className="w-9 text-right font-mono text-[11px] text-limestone-200">
            {String(Math.floor(hour)).padStart(2, '0')}:
            {hour % 1 >= 0.5 ? '30' : '00'}
          </span>
        </div>

        <button
          type="button"
          onClick={copyShareUrl}
          title={isZh ? '複製分享連結' : 'Copy Share Link'}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-limestone-200 hover:bg-limestone-700/50"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setLang(isZh ? 'en' : 'zh-Hant')}
          className="ml-0.5 flex items-center gap-1 rounded-lg border border-gold-400/50 bg-gold-400/15 px-2.5 py-1 text-xs font-semibold text-gold-400 hover:bg-gold-400/25"
        >
          <Languages className="h-3.5 w-3.5" />
          <span>{isZh ? 'EN' : '繁中'}</span>
        </button>
      </div>
    </header>
  );
};
