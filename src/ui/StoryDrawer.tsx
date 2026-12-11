import React from 'react';
import { BookOpen, Info, MapPin, Ruler, X } from 'lucide-react';
import { DISTRICT_LABELS, LANDMARKS, PrecisionLevel } from '../data/landmarks';
import { useAppStore } from '../store/useAppStore';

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
    en: 'Scholarly Debate',
    zh: '學界存疑／傳統比較',
    className: 'border-purple-400/40 bg-purple-500/15 text-purple-200',
  },
};

export const StoryDrawer: React.FC = () => {
  const { lang, mode, selectedLandmarkId, selectLandmark } = useAppStore();
  const isZh = lang === 'zh-Hant';
  const landmark = LANDMARKS.find((l) => l.id === selectedLandmarkId);

  if (mode === 'walk' || !landmark) return null;

  const badge = PRECISION_BADGES[landmark.precision];
  const districtLabel = DISTRICT_LABELS[landmark.district][lang];

  return (
    <aside className="pointer-events-auto fixed bottom-4 right-4 top-20 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-limestone-300/20 bg-limestone-900/90 shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-2 border-b border-limestone-300/15 p-3.5">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.className}`}
            >
              {isZh ? badge.zh : badge.en}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-limestone-300/25 bg-limestone-700/40 px-2 py-0.5 text-[10px] font-medium text-limestone-200">
              <MapPin className="h-2.5 w-2.5 text-gold-400" />
              {districtLabel}
            </span>
          </div>
          <h2 className="font-serif text-base font-bold leading-snug text-limestone-50">
            {landmark.name[lang]}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => selectLandmark(null)}
          className="rounded-lg p-1 text-limestone-300 hover:bg-limestone-700/50 hover:text-white"
          aria-label="Close panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto p-3.5 text-xs leading-relaxed text-limestone-100">
        {landmark.plateImage && (
          <figure className="overflow-hidden rounded-xl border border-limestone-300/20 bg-black/40">
            <img
              src={landmark.plateImage}
              alt={landmark.name[lang]}
              className="h-36 w-full object-cover"
              loading="lazy"
            />
            <figcaption className="px-2.5 py-1.5 text-[10px] text-limestone-300">
              {isZh
                ? '博物館建築復原參考圖（依聖地模型、Ritmeyer & Notley 考證）'
                : 'Museum architectural reference plate (Holyland Model, Ritmeyer & Notley)'}
            </figcaption>
          </figure>
        )}

        <p className="text-limestone-100/95">{landmark.summary[lang]}</p>

        <div className="rounded-xl border border-gold-400/20 bg-gold-400/5 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-gold-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{isZh ? '聖經與古史出處' : 'Scripture & Historical Sources'}</span>
          </div>
          <p className="text-limestone-100">{landmark.scripture[lang]}</p>
        </div>

        <div className="rounded-xl border border-limestone-300/15 bg-limestone-700/20 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-limestone-200">
            <Ruler className="h-3.5 w-3.5 text-gold-400" />
            <span>{isZh ? '建築尺度與地形' : 'Dimensions & Archaeology'}</span>
          </div>
          <p className="text-limestone-200/90">{landmark.dimensions[lang]}</p>
        </div>

        <div className="rounded-xl border border-limestone-300/15 bg-limestone-700/20 p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-limestone-200">
            <Info className="h-3.5 w-3.5 text-gold-400" />
            <span>{isZh ? '學術考證備註' : 'Scholarly Note'}</span>
          </div>
          <p className="text-limestone-200/90">{landmark.scholarlyNote[lang]}</p>
        </div>
      </div>

      <footer className="border-t border-limestone-300/15 px-3.5 py-2 text-[10px] text-limestone-300/80">
        {isZh
          ? '資料依據：以色列博物館聖地模型；Ritmeyer；Notley；約瑟夫；《米示拿·尺寸篇》'
          : 'Sources: Israel Museum Holyland Model (Avi-Yonah); Ritmeyer; Notley; Josephus; Mishnah Middot'}
      </footer>
    </aside>
  );
};
