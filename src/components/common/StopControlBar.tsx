import React from 'react';
import { Play, Pause, Square, RotateCcw, Activity } from 'lucide-react';

export type EngineRunState = 'idle' | 'running' | 'paused' | 'stopped';

interface StopControlBarProps {
  state: EngineRunState;
  onStart: () => void;
  onPauseResume?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onStop: () => void;
  onReset?: () => void;
  fps?: number;
  latencyMs?: number;
  label?: string;
}

export const StopControlBar: React.FC<StopControlBarProps> = ({
  state,
  onStart,
  onPauseResume,
  onPause,
  onResume,
  onStop,
  onReset,
  fps = 0,
  latencyMs = 0,
  label = 'AI Pipeline Engine'
}) => {
  const handlePauseResume = () => {
    if (onPauseResume) {
      onPauseResume();
    } else if (state === 'paused') {
      onResume?.();
    } else {
      onPause?.();
    }
  };
  return (
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1.5px solid rgba(255, 255, 255, 0.12)',
        backdropFilter: 'blur(16px)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-2xl shadow-xl"
    >
      {/* State & Metrics Indicator */}
      <div className="flex items-center gap-3 px-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              state === 'running'
                ? 'bg-emerald-400 animate-pulse'
                : state === 'paused'
                ? 'bg-amber-400'
                : 'bg-slate-600'
            }`}
          />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            {state === 'running' ? 'Active' : state === 'paused' ? 'Paused' : state === 'stopped' ? 'Stopped' : 'Ready'}
          </span>
        </div>

        {state === 'running' && (
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-300">
            <span className="text-white/20">|</span>
            <span className="flex items-center gap-1">
              <Activity className="w-3 h-3 text-[#c084fc]" />
              <span className="text-white font-bold">{fps}</span> FPS
            </span>
            <span className="text-white/20">|</span>
            <span>
              <span className="text-[#c084fc] font-bold">{latencyMs}</span> ms
            </span>
          </div>
        )}
      </div>

      {/* Button controls (Start, Pause/Resume, Stop, Reset) */}
      <div className="flex items-center gap-2">
        {state === 'idle' || state === 'stopped' ? (
          <button
            onClick={onStart}
            style={{ backgroundColor: '#7b39fc' }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-lg hover:brightness-110 active:scale-95 transition"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Start</span>
          </button>
        ) : (
          <>
            <button
              onClick={handlePauseResume}
              style={{ backgroundColor: state === 'paused' ? '#7b39fc' : '#2b2344' }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white border border-white/10 hover:brightness-110 active:scale-95 transition"
            >
              {state === 'paused' ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              onClick={onStop}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600/30 text-rose-300 border border-rose-500/40 hover:bg-rose-600/40 active:scale-95 transition"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          </>
        )}

        {onReset && (
          <button
            onClick={onReset}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-white/5 transition"
            title="Reset"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
