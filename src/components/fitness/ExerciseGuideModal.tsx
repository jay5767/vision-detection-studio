import React from 'react';
import { X, CheckCircle2, AlertTriangle, BookOpen, Flame, Dumbbell } from 'lucide-react';
import { ExerciseType } from '../../types/fitness';
import { EXERCISE_DEFINITIONS } from '../../utils/fitnessEngine';

interface ExerciseGuideModalProps {
  exercise: ExerciseType;
  isOpen: boolean;
  onClose: () => void;
}

export const ExerciseGuideModal: React.FC<ExerciseGuideModalProps> = ({
  exercise,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const info = EXERCISE_DEFINITIONS[exercise];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div
        style={{
          borderRadius: '24px',
          backdropFilter: 'blur(16px)',
          background: 'rgba(18, 14, 30, 0.95)',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          fontFamily: "'Manrope', sans-serif"
        }}
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-6 text-white"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7b39fc] flex items-center justify-center text-white shadow-md">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  style={{ fontFamily: "'Inter', sans-serif" }}
                  className="text-lg font-bold text-white tracking-tight"
                >
                  {info.name} Masterclass
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#7b39fc]/20 text-[#c084fc] border border-[#7b39fc]/30">
                  {info.badge}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Proper biomechanics, safety checkpoints, and form cues
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview */}
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c084fc]">
            <BookOpen className="w-4 h-4" /> Movement Overview
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            {info.description}
          </p>
          <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
            <span className="text-slate-400 font-semibold">Muscles:</span>
            {info.primaryMuscles.map((m, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-[#7b39fc]/15 text-purple-200 border border-[#7b39fc]/30">
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            How To Perform with Perfect Technique
          </h3>
          <div className="space-y-2">
            {info.howToSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-slate-200"
              >
                <span className="w-5 h-5 rounded-md bg-[#7b39fc] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed font-medium">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Common Mistakes to Avoid */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Common Pitfalls &amp; Mistakes to Avoid
          </h3>
          <div className="space-y-2">
            {info.commonMistakes.map((mistake, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-200"
              >
                <span className="text-amber-400 font-bold">•</span>
                <span className="leading-relaxed font-medium">{mistake}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full btn-purple py-3 rounded-xl text-xs font-bold shadow-lg"
          >
            I'm Ready — Start Exercise
          </button>
        </div>
      </div>
    </div>
  );
};
