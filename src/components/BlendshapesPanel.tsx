import React, { useMemo } from 'react';
import { Smile, Sparkles } from 'lucide-react';

interface BlendshapesPanelProps {
  blendshapes: any[];
}

export const BlendshapesPanel: React.FC<BlendshapesPanelProps> = ({ blendshapes }) => {
  const highlightedKeys = useMemo(() => [
    'eyeBlinkLeft',
    'eyeBlinkRight',
    'mouthSmileLeft',
    'mouthSmileRight',
    'jawOpen',
    'browDownLeft',
    'browDownRight',
    'browInnerUp',
    'mouthPucker',
    'eyeSquintLeft',
    'eyeSquintRight',
    'mouthFrownLeft',
    'mouthFrownRight'
  ], []);

  const displayBlendshapes = useMemo(() => {
    if (!blendshapes || blendshapes.length === 0) return [];

    const categories = blendshapes[0]?.categories || [];
    const map = new Map<string, number>();
    categories.forEach((cat: any) => {
      map.set(cat.categoryName, cat.score);
    });

    return highlightedKeys.map((key) => {
      const score = map.get(key) || 0;
      const label = key
        .replace(/^(mouth|eye|brow)/, '')
        .replace(/([A-Z])/g, ' $1')
        .trim();
      return {
        key,
        label,
        score: Math.min(1, Math.max(0, score))
      };
    });
  }, [blendshapes, highlightedKeys]);

  if (!blendshapes || blendshapes.length === 0) {
    return (
      <div
        style={{
          borderRadius: '20px',
          backdropFilter: 'blur(12px)',
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1.5px solid rgba(255, 255, 255, 0.1)',
          fontFamily: "'Manrope', sans-serif"
        }}
        className="p-5 text-slate-400 text-xs text-center flex flex-col items-center justify-center gap-2 h-44 shadow-xl"
      >
        <Smile className="w-6 h-6 text-[#7b39fc] animate-pulse" />
        <p className="font-semibold text-slate-300">No facial blendshapes detected</p>
        <p className="text-[11px] text-slate-500">Position your face in front of the camera</p>
      </div>
    );
  }

  return (
    <div
      style={{
        borderRadius: '20px',
        backdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="p-4 sm:p-5 shadow-xl"
    >
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Smile className="w-4 h-4 text-[#a855f7]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Facial Blendshapes (FACS)
          </h3>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7b39fc]/15 text-[#c084fc] border border-[#7b39fc]/30 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> 52 Blendshapes Active
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
        {displayBlendshapes.map(({ key, label, score }) => {
          const pct = Math.round(score * 100);
          const isHigh = pct > 40;
          return (
            <div
              key={key}
              className={`p-2.5 rounded-xl border transition-all duration-200 ${
                isHigh
                  ? 'bg-[#7b39fc]/15 border-[#7b39fc]/40 shadow-sm'
                  : 'bg-white/[0.03] border-white/5'
              }`}
            >
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className={isHigh ? 'text-purple-200 font-semibold' : 'text-slate-400 font-medium'}>
                  {label}
                </span>
                <span className={isHigh ? 'text-white font-bold' : 'text-slate-500'}>
                  {pct}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-black/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    isHigh
                      ? 'bg-gradient-to-r from-[#7b39fc] to-[#c084fc]'
                      : 'bg-slate-700'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
