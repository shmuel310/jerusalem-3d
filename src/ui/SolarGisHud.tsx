import React, { useMemo } from 'react';
import { Compass, Mountain, Sun } from 'lucide-react';
import {
  getJerusalemSolarTelemetry,
  ORIGIN_ELEVATION_M,
  SOLAR_SEASON_DECLINATION,
  SolarSeason,
} from '../core/constants';
import { RenderStyle, useAppStore } from '../store/useAppStore';

const SEASONS: SolarSeason[] = ['spring', 'summer', 'autumn', 'winter'];
const STYLES: Array<{ id: RenderStyle; en: string; zh: string }> = [
  { id: 'photoreal', en: 'ArchViz', zh: '寫實' },
  { id: 'clay', en: 'Clay', zh: '白模' },
  { id: 'gis', en: 'GIS Topo', zh: '等高線' },
];

/**
 * Compact Concept Studio 3D-style Architectural GIS & Solar Telemetry Pill.
 * Displays live Jerusalem WGS-84 georeference, real astronomical solar altitude/azimuth,
 * seasonal declination selector, render style switcher, 10m contour toggle, and horizon toggle.
 */
export const SolarGisHud: React.FC = () => {
  const {
    lang,
    mode,
    walkLens,
    hour,
    season,
    setSeason,
    renderStyle,
    setRenderStyle,
    showContours,
    toggleContours,
    showHorizonHills,
    toggleHorizonHills,
  } = useAppStore();

  const isZh = lang === 'zh-Hant';
  const telemetry = useMemo(() => getJerusalemSolarTelemetry(hour, 950, season), [hour, season]);

  if (mode === 'walk' && walkLens === 'inFront') return null;

  const altStr = `${telemetry.altitudeDeg >= 0 ? '+' : ''}${telemetry.altitudeDeg.toFixed(1)}°`;
  const azStr = `${Math.round(telemetry.azimuthDeg)}° ${telemetry.compass}`;

  return (
    <aside className="pointer-events-auto fixed bottom-3 left-3 z-20 hidden flex-col gap-1.5 rounded-xl border border-limestone-300/20 bg-[#17130e]/88 px-3 py-2 text-[11px] text-limestone-200 shadow-xl backdrop-blur-md md:flex">
      {/* Row 1: Georeference & Live Astronomical Sun Telemetry */}
      <div className="flex items-center gap-3 font-mono text-[10.5px] text-limestone-200/90">
        <span className="flex items-center gap-1 text-gold-300">
          <Compass className="h-3 w-3" />
          31.778°N, 35.235°E · {ORIGIN_ELEVATION_M.toFixed(0)}m ASL
        </span>
        <span className="text-limestone-400/50">|</span>
        <span className="flex items-center gap-1">
          <Sun className="h-3 w-3 text-amber-400" />
          <span>
            {isZh ? '仰角' : 'Alt'} {altStr} · {isZh ? '方位' : 'Az'} {azStr}
          </span>
        </span>
      </div>

      {/* Row 2: Render Style Switcher, Season Selector, 10m Contours & Horizon Toggle */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex items-center rounded-lg border border-limestone-300/20 bg-limestone-950/70 p-0.5">
          {STYLES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setRenderStyle(st.id)}
              title={isZh ? '切換渲染模式 (V)' : 'Switch Render Style (V)'}
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-medium transition ${
                renderStyle === st.id
                  ? 'bg-gold-400 text-limestone-950 shadow-sm'
                  : 'text-limestone-300 hover:text-limestone-100'
              }`}
            >
              {isZh ? st.zh : st.en}
            </button>
          ))}
        </div>

        <select
          aria-label="Jerusalem Solar Season"
          value={season}
          onChange={(e) => setSeason(e.target.value as SolarSeason)}
          className="rounded-md border border-limestone-300/20 bg-limestone-900/90 px-1.5 py-0.5 text-[10.5px] text-limestone-200 outline-none focus:border-gold-400"
        >
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              {isZh ? SOLAR_SEASON_DECLINATION[s].labelZh : SOLAR_SEASON_DECLINATION[s].labelEn}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={toggleContours}
          title={isZh ? '10公尺地形等高線 (C)' : '10m Topographic Contours (C)'}
          className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
            showContours || renderStyle === 'gis'
              ? 'border-gold-400/70 bg-gold-400/20 text-gold-300'
              : 'border-limestone-300/20 bg-limestone-900/70 text-limestone-300 hover:text-limestone-100'
          }`}
        >
          {isZh ? '10m 等高線' : '10m Contours'}
        </button>

        <button
          type="button"
          onClick={toggleHorizonHills}
          title={isZh ? '切換猶大群山地平線 / 博物館底座 (B)' : 'Toggle Judean Hills Horizon / Museum Plinth (B)'}
          className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
            showHorizonHills
              ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
              : 'border-limestone-300/20 bg-limestone-900/70 text-limestone-300 hover:text-limestone-100'
          }`}
        >
          <Mountain className="h-3 w-3" />
          <span>
            {showHorizonHills
              ? isZh
                ? '群山地平線'
                : 'Horizon'
              : isZh
                ? '博物館底座'
                : 'Plinth'}
          </span>
        </button>
      </div>
    </aside>
  );
};
