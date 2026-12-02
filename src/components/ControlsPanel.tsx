import React from 'react';
import { Sliders, RefreshCw, FlipHorizontal, CheckSquare, Square } from 'lucide-react';
import { VisionSettings, VisionTaskId } from '../types/vision';
import { VISION_TASKS } from '../services/taskDefinitions';

interface ControlsPanelProps {
  taskId: VisionTaskId;
  settings: VisionSettings;
  onUpdateSettings: (newSettings: Partial<VisionSettings>) => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  taskId,
  settings,
  onUpdateSettings
}) => {
  const currentTask = VISION_TASKS.find((t) => t.id === taskId);

  const resetDefaults = () => {
    onUpdateSettings({
      minConfidence: currentTask?.defaultConfidence ?? 0.5,
      maxDetections: currentTask?.maxResults ?? 5,
      showLandmarks: true,
      showConnectors: true,
      showBoundingBoxes: true,
      showLabels: true,
      showScores: true,
      showAngles: true
    });
  };

  return (
    <div
      style={{
        borderRadius: '20px',
        backdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="p-4 sm:p-5 shadow-xl space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[#a855f7]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Pipeline Parameters
          </h3>
        </div>
        <button
          onClick={resetDefaults}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/5 transition"
          title="Reset to defaults"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Confidence threshold slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-300 font-medium">Confidence Threshold</span>
          <span className="text-[#c084fc] font-bold">
            {Math.round(settings.minConfidence * 100)}%
          </span>
        </div>
        <input
          type="range"
          min="0.1"
          max="0.95"
          step="0.05"
          value={settings.minConfidence}
          onChange={(e) => onUpdateSettings({ minConfidence: parseFloat(e.target.value) })}
          className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-500 font-medium">
          <span>More Detections (10%)</span>
          <span>High Precision (95%)</span>
        </div>
      </div>

      {/* Max Detections Slider */}
      {(taskId as string) !== 'holistic_landmarker' && (taskId as string) !== 'image_classifier' && (
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium">Max Detection Targets</span>
            <span className="text-[#c084fc] font-bold">{settings.maxDetections}</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={settings.maxDetections}
            onChange={(e) => onUpdateSettings({ maxDetections: parseInt(e.target.value) })}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      )}

      {/* Visual Overlay Toggles */}
      <div className="pt-2 border-t border-white/10 space-y-2.5">
        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-2">
          Active Visual Overlays
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {/* Landmarks */}
          <button
            onClick={() => onUpdateSettings({ showLandmarks: !settings.showLandmarks })}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
              settings.showLandmarks
                ? 'bg-[#7b39fc]/15 border-[#7b39fc]/50 text-white'
                : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-400'
            }`}
          >
            {settings.showLandmarks ? (
              <CheckSquare className="w-4 h-4 text-[#a855f7]" />
            ) : (
              <Square className="w-4 h-4 text-slate-600" />
            )}
            <span className="font-medium text-xs">Landmarks</span>
          </button>

          {/* Connectors / Skeleton */}
          <button
            onClick={() => onUpdateSettings({ showConnectors: !settings.showConnectors })}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
              settings.showConnectors
                ? 'bg-[#7b39fc]/15 border-[#7b39fc]/50 text-white'
                : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-400'
            }`}
          >
            {settings.showConnectors ? (
              <CheckSquare className="w-4 h-4 text-[#a855f7]" />
            ) : (
              <Square className="w-4 h-4 text-slate-600" />
            )}
            <span className="font-medium text-xs">Connectors</span>
          </button>

          {/* Bounding Boxes */}
          <button
            onClick={() => onUpdateSettings({ showBoundingBoxes: !settings.showBoundingBoxes })}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
              settings.showBoundingBoxes
                ? 'bg-[#7b39fc]/15 border-[#7b39fc]/50 text-white'
                : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-400'
            }`}
          >
            {settings.showBoundingBoxes ? (
              <CheckSquare className="w-4 h-4 text-[#a855f7]" />
            ) : (
              <Square className="w-4 h-4 text-slate-600" />
            )}
            <span className="font-medium text-xs">Bounding Boxes</span>
          </button>

          {/* Labels & Scores */}
          <button
            onClick={() => onUpdateSettings({ showLabels: !settings.showLabels })}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
              settings.showLabels
                ? 'bg-[#7b39fc]/15 border-[#7b39fc]/50 text-white'
                : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-400'
            }`}
          >
            {settings.showLabels ? (
              <CheckSquare className="w-4 h-4 text-[#a855f7]" />
            ) : (
              <Square className="w-4 h-4 text-slate-600" />
            )}
            <span className="font-medium text-xs">Labels &amp; Tags</span>
          </button>

          {/* Joint Angles (for Pose) */}
          {taskId === 'pose_landmarker' && (
            <button
              onClick={() => onUpdateSettings({ showAngles: !settings.showAngles })}
              className={`col-span-2 flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all ${
                settings.showAngles
                  ? 'bg-[#7b39fc]/15 border-[#7b39fc]/50 text-white'
                  : 'bg-white/[0.02] border-white/5 text-slate-500 hover:text-slate-400'
              }`}
            >
              {settings.showAngles ? (
                <CheckSquare className="w-4 h-4 text-[#a855f7]" />
              ) : (
                <Square className="w-4 h-4 text-slate-600" />
              )}
              <span className="font-medium text-xs">Joint Angle Kinematics (° degrees)</span>
            </button>
          )}

          {/* Mirror Camera */}
          <button
            onClick={() => onUpdateSettings({ mirrorCamera: !settings.mirrorCamera })}
            className={`col-span-2 flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all ${
              settings.mirrorCamera
                ? 'bg-[#2b2344] border-white/15 text-white'
                : 'bg-white/[0.02] border-white/5 text-slate-400 hover:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <FlipHorizontal className="w-4 h-4 text-[#a855f7]" />
              <span className="font-medium text-xs">Mirror Webcam Stream</span>
            </div>
            <span className="text-[11px] font-bold text-[#c084fc]">
              {settings.mirrorCamera ? 'ACTIVE' : 'OFF'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
