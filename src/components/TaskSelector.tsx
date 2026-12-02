import React from 'react';
import {
  ScanFace,
  Smile,
  ThumbsUp,
  Hand,
  Activity,
  Layers,
  Boxes,
  UserCheck,
  Check
} from 'lucide-react';
import { VisionTaskId } from '../types/vision';
import { VISION_TASKS } from '../services/taskDefinitions';

interface TaskSelectorProps {
  activeTaskId: VisionTaskId;
  onSelectTask: (taskId: VisionTaskId) => void;
  isLoading: boolean;
}

export const TaskSelector: React.FC<TaskSelectorProps> = ({
  activeTaskId,
  onSelectTask,
  isLoading
}) => {
  const getIcon = (taskId: VisionTaskId) => {
    const props = { className: 'w-5 h-5 text-white transition-transform duration-300 group-hover:scale-110' };
    switch (taskId as string) {
      case 'face_detector':
        return <ScanFace {...props} />;
      case 'face_landmarker':
        return <Smile {...props} />;
      case 'gesture_recognizer':
        return <ThumbsUp {...props} />;
      case 'hand_landmarker':
        return <Hand {...props} />;
      case 'holistic_landmarker':
        return <Activity {...props} />;
      case 'image_classifier':
        return <Layers {...props} />;
      case 'object_detector':
        return <Boxes {...props} />;
      case 'pose_landmarker':
        return <UserCheck {...props} />;
      default:
        return <Activity {...props} />;
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#7b39fc] animate-ping" />
          <span
            style={{ fontFamily: "'Manrope', sans-serif" }}
            className="text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Vision Perception Pipelines ({VISION_TASKS.length})
          </span>
          {isLoading && (
            <span
              style={{ fontFamily: "'Manrope', sans-serif" }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] bg-[#7b39fc]/15 text-[#c084fc] border border-[#7b39fc]/30 animate-pulse"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#7b39fc] animate-ping" />
              Initializing model...
            </span>
          )}
        </div>
      </div>

      {/* Grid of Task Cards matching Hero glass aesthetic */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {VISION_TASKS.map((task) => {
          const isActive = activeTaskId === task.id;
          return (
            <button
              key={task.id}
              onClick={() => onSelectTask(task.id)}
              disabled={isLoading && isActive}
              style={{
                fontFamily: "'Manrope', sans-serif",
                background: isActive
                  ? 'linear-gradient(180deg, rgba(123, 57, 252, 0.22) 0%, rgba(43, 35, 68, 0.4) 100%)'
                  : 'rgba(255, 255, 255, 0.03)',
                borderColor: isActive ? '#7b39fc' : 'rgba(255, 255, 255, 0.08)',
                boxShadow: isActive ? '0px 8px 24px rgba(123, 57, 252, 0.28)' : 'none'
              }}
              className={`group relative flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all duration-300 transform hover:-translate-y-1 hover:border-[#7b39fc]/60 ${
                isActive ? 'scale-[1.02]' : 'hover:bg-white/[0.05]'
              }`}
            >
              {/* Header: Icon + Selection Indicator */}
              <div className="w-full flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                  style={{
                    backgroundColor: isActive ? '#7b39fc' : 'rgba(255, 255, 255, 0.06)',
                    boxShadow: isActive ? '0 4px 14px rgba(123, 57, 252, 0.4)' : 'none'
                  }}
                >
                  {getIcon(task.id)}
                </div>

                {isActive ? (
                  <span className="w-4 h-4 rounded-full bg-[#7b39fc] flex items-center justify-center text-white shadow-sm">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white/20 group-hover:bg-[#7b39fc]/60 transition-colors" />
                )}
              </div>

              {/* Task Title */}
              <div className="w-full">
                <h3 className="text-xs font-bold text-white group-hover:text-purple-200 transition-colors truncate">
                  {task.name}
                </h3>
                <span
                  style={{ fontFamily: "'Manrope', sans-serif" }}
                  className="text-[11px] text-slate-400 font-medium block truncate mt-0.5"
                >
                  {task.badge}
                </span>
              </div>

              {/* Active Glow Accent Bar at bottom */}
              {isActive && (
                <div
                  className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#7b39fc] to-transparent shadow-sm"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
