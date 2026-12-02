import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Flame,
  Clock,
  Target,
  Sparkles,
  HelpCircle,
  Award,
  Zap,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { ExerciseType, RepAnalysis } from '../../types/fitness';
import { EXERCISE_DEFINITIONS } from '../../utils/fitnessEngine';
import { ExerciseAvatar } from './ExerciseAvatar';
import { FitnessCanvas } from './FitnessCanvas';
import { AudioMotivationManager } from './AudioMotivationManager';
import { ExerciseGuideModal } from './ExerciseGuideModal';

export const FitnessSection: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<ExerciseType>('squats');
  const [targetGoal, setTargetGoal] = useState<number>(10);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);

  // Live Rep analysis state from camera
  const [analysis, setAnalysis] = useState<RepAnalysis>({
    currentAngle: 180,
    targetAngle: 90,
    progressPercent: 0,
    state: 'up',
    reps: 0,
    feedback: 'Step into frame and begin movement',
    formScore: 100,
    isInGoodForm: true
  });

  // Workout timer
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const exerciseInfo = EXERCISE_DEFINITIONS[selectedExercise];
  const totalCalories = (
    selectedExercise === 'plank'
      ? analysis.reps * 3 * exerciseInfo.caloriesPerRep
      : analysis.reps * exerciseInfo.caloriesPerRep
  ).toFixed(1);
  const goalProgress = Math.min(100, Math.round((analysis.reps / targetGoal) * 100));

  return (
    <section
      id="fitness-section"
      style={{
        backgroundColor: '#000000',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="relative w-full py-16 px-4 sm:px-6 lg:px-8 border-t border-white/10 overflow-hidden"
    >
      {/* Ambient Blurred Purple Glow Background */}
      <div
        className="pointer-events-none"
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          top: '120px',
          width: '900px',
          height: '420px',
          borderRadius: '9999px',
          backgroundColor: '#7b39fc',
          opacity: 0.08,
          filter: 'blur(90px)',
          WebkitFilter: 'blur(90px)',
          zIndex: 0
        }}
      />

      <div className="relative max-w-7xl mx-auto space-y-8" style={{ zIndex: 1 }}>
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7b39fc] animate-ping" />
              <span
                style={{ fontFamily: "'Cabin', sans-serif" }}
                className="text-xs uppercase tracking-wider text-[#c084fc] font-bold"
              >
                AI Biomechanics &amp; Gym Coach
              </span>
            </div>
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                fontSize: '36px',
                letterSpacing: '-1.5px',
                lineHeight: 1.2
              }}
              className="text-white"
            >
              Fitness Section <span className="text-[#a855f7] italic font-serif">Gym Mode</span>
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl font-medium">
              Real-time MediaPipe skeletal kinematics tracks your repetitions, analyzes posture angles,
              and motivates you with speech cheers and custom MP3 audio.
            </p>
          </div>

          {/* Guide / How to do Exercise Button */}
          <button
            onClick={() => setIsGuideOpen(true)}
            style={{
              fontFamily: "'Cabin', sans-serif",
              backgroundColor: '#2b2344'
            }}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold text-white border border-white/10 hover:border-[#7b39fc] hover:bg-[#372d57] transition-all shadow-md self-start md:self-auto"
          >
            <HelpCircle className="w-4 h-4 text-[#c084fc]" />
            <span>How To Do {exerciseInfo.name}</span>
          </button>
        </div>

        {/* Real-Time Workout Metric Stats Ribbon (4 Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Rep Counter */}
          <div
            style={{
              borderRadius: '20px',
              backdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)'
            }}
            className="p-4 sm:p-5 flex items-center justify-between shadow-xl"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                COMPLETED REPS
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">
                  {analysis.reps}
                </span>
                <span className="text-xs text-[#c084fc] font-bold">/ {targetGoal} Target</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc]">
              <Award className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Calories Burned */}
          <div
            style={{
              borderRadius: '20px',
              backdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)'
            }}
            className="p-4 sm:p-5 flex items-center justify-between shadow-xl"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                ESTIMATED ENERGY
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">
                  {totalCalories}
                </span>
                <span className="text-xs text-amber-400 font-bold">kcal burned</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Form Accuracy Score */}
          <div
            style={{
              borderRadius: '20px',
              backdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)'
            }}
            className="p-4 sm:p-5 flex items-center justify-between shadow-xl"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                FORM ACCURACY
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-white">
                  {analysis.formScore}%
                </span>
                <span className="text-xs text-emerald-400 font-bold">Aligned</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          {/* Card 4: Workout Elapsed Timer */}
          <div
            style={{
              borderRadius: '20px',
              backdropFilter: 'blur(10px)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1.5px solid rgba(255, 255, 255, 0.1)'
            }}
            className="p-4 sm:p-5 flex items-center justify-between shadow-xl"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                WORKOUT TIME
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono">
                  {formatTime(elapsedSeconds)}
                </span>
                <span className="text-xs text-purple-300 font-semibold">Active</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#7b39fc]/20 border border-[#7b39fc]/40 flex items-center justify-center text-[#c084fc]">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Exercise Selection Carousel / Tabs */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Select Workout Exercise
            </span>
            {/* Target Goal Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Goal:</span>
              {[5, 10, 15, 20].map((goal) => (
                <button
                  key={goal}
                  onClick={() => setTargetGoal(goal)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    targetGoal === goal
                      ? 'bg-[#7b39fc] text-white shadow-sm'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {goal} Reps
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(Object.keys(EXERCISE_DEFINITIONS) as ExerciseType[]).map((type) => {
              const def = EXERCISE_DEFINITIONS[type];
              const isSelected = selectedExercise === type;
              return (
                <button
                  key={type}
                  onClick={() => setSelectedExercise(type)}
                  style={{
                    background: isSelected
                      ? 'linear-gradient(180deg, rgba(123, 57, 252, 0.22) 0%, rgba(43, 35, 68, 0.4) 100%)'
                      : 'rgba(255, 255, 255, 0.03)',
                    borderColor: isSelected ? '#7b39fc' : 'rgba(255, 255, 255, 0.08)',
                    boxShadow: isSelected ? '0px 8px 24px rgba(123, 57, 252, 0.28)' : 'none'
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all duration-300 transform hover:-translate-y-1 ${
                    isSelected ? 'scale-[1.02]' : 'hover:border-[#7b39fc]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-purple-200">
                      {def.badge}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-[#7b39fc] shadow-sm animate-pulse" />
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white mb-0.5">{def.name}</h4>
                  <span className="text-[11px] text-slate-400 font-medium block truncate">
                    {def.difficulty}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Feedback Banner */}
        <div
          style={{
            borderRadius: '16px',
            background: 'linear-gradient(90deg, rgba(123, 57, 252, 0.15) 0%, rgba(43, 35, 68, 0.3) 100%)',
            border: '1.5px solid rgba(123, 57, 252, 0.35)'
          }}
          className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#7b39fc] flex items-center justify-center text-white shrink-0 shadow-sm">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-purple-300 font-bold">Live AI Coach Voice</div>
              <div className="text-sm font-bold text-white">{analysis.feedback}</div>
            </div>
          </div>

          {/* Range of Motion Progress Ring / Bar */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="text-xs text-slate-300 font-semibold whitespace-nowrap">
              Motion: {analysis.progressPercent}%
            </div>
            <div className="w-36 h-2.5 bg-black/50 rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full transition-all duration-75 bg-gradient-to-r from-[#7b39fc] to-[#a855f7]"
                style={{ width: `${analysis.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dual Viewport Grid: Animated Boy Coach (Left) vs Live Vision Camera (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 Cols): Animated Avatar Demonstrator */}
          <div className="lg:col-span-5 space-y-4">
            <ExerciseAvatar
              exercise={selectedExercise}
              userCurrentAngle={analysis.currentAngle}
            />

            {/* Quick Tutorial Form Checkpoints */}
            <div
              style={{
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1.5px solid rgba(255, 255, 255, 0.08)'
              }}
              className="p-4 text-xs space-y-2.5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center justify-between">
                <span>Form Checkpoints</span>
                <span className="text-[#c084fc] text-[11px] font-semibold">Real-Time Sync</span>
              </div>
              <div className="space-y-1.5 text-slate-300">
                {exerciseInfo.howToSteps.slice(0, 3).map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols): Live Camera Pose Kinematics Viewport & Audio Manager */}
          <div className="lg:col-span-7 space-y-5">
            <FitnessCanvas
              exercise={selectedExercise}
              targetGoal={targetGoal}
              onAnalysisUpdate={setAnalysis}
              voiceEnabled={voiceEnabled}
            />

            {/* Audio Motivation Manager (Custom MP3 Uploads & Voice Coach) */}
            <AudioMotivationManager
              voiceEnabled={voiceEnabled}
              onToggleVoice={setVoiceEnabled}
            />
          </div>
        </div>
      </div>

      {/* Exercise How-To Modal */}
      <ExerciseGuideModal
        exercise={selectedExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </section>
  );
};
