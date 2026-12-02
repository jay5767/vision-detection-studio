import React, { useEffect, useRef } from 'react';
import { Layers, ThumbsUp, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { VisionTaskId } from '../types/vision';

interface ClassificationsPanelProps {
  taskId: VisionTaskId;
  categories: any[];
  gestures?: any[];
}

export const ClassificationsPanel: React.FC<ClassificationsPanelProps> = ({
  taskId,
  categories,
  gestures
}) => {
  const lastTriggeredGesture = useRef<string>('');
  const lastTriggerTime = useRef<number>(0);

  useEffect(() => {
    if (taskId !== 'gesture_recognizer' || !gestures || gestures.length === 0) return;

    const topGesture = gestures[0]?.[0];
    if (!topGesture) return;

    const name = topGesture.categoryName;
    const score = topGesture.score || 0;
    const now = Date.now();

    if (score > 0.8 && (name === 'Thumb_Up' || name === 'Victory')) {
      if (lastTriggeredGesture.current !== name || now - lastTriggerTime.current > 4000) {
        lastTriggeredGesture.current = name;
        lastTriggerTime.current = now;
        try {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 }
          });
        } catch {
          // ignore
        }
      }
    }
  }, [taskId, gestures]);

  const items = React.useMemo(() => {
    if (taskId === 'gesture_recognizer') {
      const topGesture = gestures?.[0]?.[0];
      if (!topGesture || topGesture.categoryName === 'None') return [];
      return [
        {
          label: topGesture.categoryName.replace(/_/g, ' '),
          score: topGesture.score || 0,
          isGesture: true
        }
      ];
    }

    if ((taskId as string) === 'image_classifier') {
      if (!categories || categories.length === 0) return [];
      const list = categories[0]?.categories || [];
      return list.slice(0, 5).map((cat: any) => ({
        label: cat.displayName || cat.categoryName,
        score: cat.score || 0,
        isGesture: false
      }));
    }

    return [];
  }, [taskId, categories, gestures]);

  if (items.length === 0) {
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
        {taskId === 'gesture_recognizer' ? (
          <>
            <ThumbsUp className="w-6 h-6 text-[#7b39fc] animate-pulse" />
            <p className="font-semibold text-slate-300">Show hand gesture in camera</p>
            <p className="text-[11px] text-slate-500">👍 Thumbs Up, ✌️ Victory, ✊ Fist, 🖐️ Open Palm</p>
          </>
        ) : (
          <>
            <Layers className="w-6 h-6 text-[#7b39fc] animate-pulse" />
            <p className="font-semibold text-slate-300">Scanning environment...</p>
            <p className="text-[11px] text-slate-500">Point camera at an object or scene</p>
          </>
        )}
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
          {taskId === 'gesture_recognizer' ? (
            <ThumbsUp className="w-4 h-4 text-[#a855f7]" />
          ) : (
            <Layers className="w-4 h-4 text-[#a855f7]" />
          )}
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            {taskId === 'gesture_recognizer' ? 'Recognized Gestures' : 'Top Classifications'}
          </h3>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7b39fc]/15 text-[#c084fc] border border-[#7b39fc]/30 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Live Inference
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item: { label: string; score: number; isGesture: boolean }, idx: number) => {
          const pct = Math.round(item.score * 100);
          const isTop = idx === 0;

          return (
            <div
              key={idx}
              className={`p-3 rounded-xl border transition-all duration-200 ${
                isTop
                  ? 'bg-gradient-to-r from-[#7b39fc]/20 to-[#2b2344]/40 border-[#7b39fc]/40 shadow-sm'
                  : 'bg-white/[0.03] border-white/5'
              }`}
            >
              <div className="flex justify-between items-center text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                      isTop
                        ? 'bg-[#7b39fc] text-white shadow-sm'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <span className={isTop ? 'text-white font-bold text-sm capitalize' : 'text-slate-300 capitalize'}>
                    {item.label}
                  </span>
                </div>
                <span className={isTop ? 'text-[#c084fc] font-bold text-sm' : 'text-slate-400'}>
                  {pct}%
                </span>
              </div>
              <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    isTop
                      ? 'bg-gradient-to-r from-[#7b39fc] via-[#a855f7] to-[#e879f9]'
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
