import React from 'react';
import { Cpu, Zap, Activity, ExternalLink } from 'lucide-react';
import { VisionSettings, VisionTaskId } from '../types/vision';
import { VISION_TASKS } from '../services/taskDefinitions';

interface NavbarProps {
  activeTaskId: VisionTaskId;
  settings: VisionSettings;
  onUpdateSettings: (newSettings: Partial<VisionSettings>) => void;
  isRunning: boolean;
  fps: number;
  latencyMs: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTaskId,
  settings,
  onUpdateSettings,
  isRunning,
  fps,
  latencyMs
}) => {
  const currentTask = VISION_TASKS.find((t) => t.id === activeTaskId);

  return (
    <header
      style={{
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="sticky top-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7b39fc] to-[#a855f7] p-[1px] shadow-lg shadow-[#7b39fc]/20">
            <div className="w-full h-full bg-black rounded-[11px] flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#c084fc]" />
            </div>
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-black animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2
                style={{ fontFamily: "'Inter', sans-serif" }}
                className="text-base font-bold text-white tracking-tight"
              >
                OmniVision<span className="text-[#a855f7]">.Engine</span>
              </h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#7b39fc]/15 text-[#c084fc] border border-[#7b39fc]/30">
                MediaPipe v0.10
              </span>
            </div>
          </div>
        </div>

        {/* Real-time stats bar matching Hero status pill */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
          className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-medium"
        >
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400">FPS:</span>
            <span className="font-bold text-white">{isRunning ? Math.round(fps) : 0}</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-400">Latency:</span>
            <span className="font-bold text-[#c084fc]">{isRunning ? `${Math.round(latencyMs)}ms` : '--'}</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#7b39fc]" />
            <span className="text-white font-medium">{currentTask?.badge}</span>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Hardware Delegate Switch (GPU vs CPU) */}
          <button
            onClick={() =>
              onUpdateSettings({ delegate: settings.delegate === 'GPU' ? 'CPU' : 'GPU' })
            }
            title={`Active acceleration: ${settings.delegate}. Click to toggle.`}
            style={{
              backgroundColor: settings.delegate === 'GPU' ? '#2b2344' : 'rgba(255, 255, 255, 0.05)',
              borderColor: settings.delegate === 'GPU' ? '#7b39fc' : 'rgba(255, 255, 255, 0.12)'
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold text-white hover:brightness-110 transition shadow-sm"
          >
            {settings.delegate === 'GPU' ? (
              <>
                <Zap className="w-3.5 h-3.5 text-[#c084fc]" />
                <span>GPU WebGL</span>
              </>
            ) : (
              <>
                <Cpu className="w-3.5 h-3.5 text-amber-400" />
                <span>CPU WASM</span>
              </>
            )}
          </button>

          {/* Docs link */}
          <a
            href="https://developers.google.com/edge/mediapipe/solutions/vision"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <span>Docs</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </header>
  );
};
