import React from 'react';
import { Footprints, Navigation, X } from 'lucide-react';
import { useAppStore, WALK_SPOTS, WalkSpotId } from '../store/useAppStore';

const SPOT_IDS: WalkSpotId[] = [
  'southern-steps',
  'temple-court',
  'western-street',
  'pool-of-siloam',
  'gethsemane',
  'herods-palace',
];

export const WalkHud: React.FC = () => {
  const { lang, cameraMode, activeWalkSpot, teleportWalk, setCameraMode } = useAppStore();
  if (cameraMode !== 'walk') return null;

  const isZh = lang === 'zh-Hant';

  return (
    <div className="pointer-events-auto fixed bottom-20 left-4 z-20 flex max-w-md flex-col gap-2 rounded-xl border border-gold-400/40 bg-limestone-900/90 p-3 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-400">
          <Footprints className="h-4 w-4" />
          <span>{isZh ? '街道漫步模式（人眼高度）' : 'Street-Level Walk Mode (Eye Level)'}</span>
        </div>
        <button
          type="button"
          onClick={() => setCameraMode('orbit')}
          className="flex items-center gap-1 rounded-md border border-limestone-300/25 px-2 py-0.5 text-[11px] text-limestone-200 hover:border-gold-400 hover:text-gold-400"
        >
          <X className="h-3 w-3" />
          <span>{isZh ? '返回俯瞰' : 'Exit Walk'}</span>
        </button>
      </div>

      <p className="text-[11px] text-limestone-200/85">
        {isZh
          ? 'WASD / 方向鍵移動 · Shift 加速 · 滑鼠拖曳環視 · Esc 退出'
          : 'WASD / Arrows to walk · Shift to jog · Drag mouse to look · Esc to exit'}
      </p>

      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {SPOT_IDS.map((id) => {
          const spot = WALK_SPOTS[id];
          const active = activeWalkSpot === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => teleportWalk(id)}
              className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                active
                  ? 'bg-gold-400 text-limestone-900 shadow'
                  : 'border border-limestone-300/20 bg-limestone-800/70 text-limestone-100 hover:border-gold-400/70'
              }`}
            >
              <Navigation className="h-2.5 w-2.5" />
              <span>{isZh ? spot.zh : spot.en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
