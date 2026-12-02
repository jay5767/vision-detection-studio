import React, { useState, useEffect, useRef } from 'react';
import {
  Wrench,
  Calculator,
  Flame,
  Timer,
  TrendingUp,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Trash2,
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { AppViewId } from '../components/layout/Sidebar';
import { StopControlBar } from '../components/common/StopControlBar';

interface ToolsViewProps {
  onNavigate: (view: AppViewId, extraTab?: string) => void;
}

interface WorkoutLog {
  id: string;
  timestamp: number;
  type: string;
  title: string;
  durationMinutes: number;
  caloriesBurned: number;
  repsOrScore?: number;
  formScore?: number;
}

export const ToolsView: React.FC<ToolsViewProps> = ({ onNavigate }) => {
  const [activeTool, setActiveTool] = useState<'bmi' | 'calorie' | 'timer' | 'tracker'>('bmi');

  // ================= 1. BMI CALCULATOR =================
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [unitMode, setUnitMode] = useState<'metric' | 'imperial'>('metric');

  // Derived BMI
  const heightM = heightCm / 100;
  const bmiValue = parseFloat((weightKg / (heightM * heightM)).toFixed(1));

  let bmiCategory = 'Normal';
  let bmiColor = '#22c55e';
  let bmiAdvice = 'Your body mass is in the optimal healthy range. Continue balanced fitness and strength training.';

  if (bmiValue < 18.5) {
    bmiCategory = 'Underweight';
    bmiColor = '#38bdf8';
    bmiAdvice = 'Focus on nutrient-dense calorie surplus and progressive compound resistance exercises like Squats & Push-ups.';
  } else if (bmiValue >= 25 && bmiValue < 30) {
    bmiCategory = 'Overweight';
    bmiColor = '#f59e0b';
    bmiAdvice = 'Prioritize consistent HIIT interval sessions, daily 30-min brisk cardio, and a moderate caloric deficit.';
  } else if (bmiValue >= 30) {
    bmiCategory = 'Obese';
    bmiColor = '#ef4444';
    bmiAdvice = 'Combine low-impact yoga asanas (Tadasana, Bhujangasana) with structured caloric management and walking.';
  }

  // ================= 2. CALORIE & TDEE CALCULATOR =================
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activityLevel, setActivityLevel] = useState<number>(1.375); // Lightly active
  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain'>('maintain');

  // Mifflin-St Jeor formula
  const bmr = Math.round(
    gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161
  );
  const tdee = Math.round(bmr * activityLevel);

  let targetCalories = tdee;
  if (goal === 'lose') targetCalories = tdee - 500;
  if (goal === 'gain') targetCalories = tdee + 350;

  // Macros (40% carb, 30% protein, 30% fat)
  const proteinGrams = Math.round((targetCalories * 0.3) / 4);
  const carbGrams = Math.round((targetCalories * 0.4) / 4);
  const fatGrams = Math.round((targetCalories * 0.3) / 9);

  // ================= 3. WORKOUT INTERVAL TIMER (HIIT) =================
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [workSec, setWorkSec] = useState(20);
  const [restSec, setRestSec] = useState(10);
  const [totalRounds, setTotalRounds] = useState(8);

  const [currentRound, setCurrentRound] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [timeRemaining, setTimeRemaining] = useState(workSec);
  const [timerSoundEnabled, setTimerSoundEnabled] = useState(true);

  const timerIntervalRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = (freq = 600, duration = 0.15) => {
    if (!timerSoundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioClass) audioCtxRef.current = new AudioClass();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (timerState === 'running') {
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 4 && prev > 1) {
            playBeep(440, 0.1); // 3-2-1 countdown beep
          }
          if (prev <= 1) {
            // Phase switch or finish
            playBeep(880, 0.35); // Loud whistle
            if (phase === 'work') {
              setPhase('rest');
              return restSec;
            } else {
              if (currentRound >= totalRounds) {
                // Completed all rounds!
                setTimerState('stopped');
                return 0;
              } else {
                setCurrentRound((r) => r + 1);
                setPhase('work');
                return workSec;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerState, phase, currentRound, workSec, restSec, totalRounds]);

  const startTimer = () => {
    if (timerState === 'idle' || timerState === 'stopped') {
      setCurrentRound(1);
      setPhase('work');
      setTimeRemaining(workSec);
    }
    setTimerState('running');
  };

  const pauseTimer = () => setTimerState('paused');
  const resumeTimer = () => setTimerState('running');
  const stopTimer = () => {
    setTimerState('stopped');
    setTimeRemaining(workSec);
    setCurrentRound(1);
    setPhase('work');
  };
  const resetTimer = () => {
    stopTimer();
    setTimerState('idle');
  };

  // Preset setter
  const applyPreset = (w: number, r: number, rounds: number) => {
    stopTimer();
    setWorkSec(w);
    setRestSec(r);
    setTotalRounds(rounds);
    setTimeRemaining(w);
    setTimerState('idle');
  };

  // ================= 4. PROGRESS TRACKER =================
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);

  useEffect(() => {
    loadWorkoutLogs();
  }, []);

  const loadWorkoutLogs = () => {
    try {
      const data = localStorage.getItem('omnivision_workout_history');
      if (data) {
        setWorkoutLogs(JSON.parse(data));
      } else {
        // Sample default entries
        const defaults: WorkoutLog[] = [
          {
            id: '1',
            timestamp: Date.now() - 86400000 * 2,
            type: 'fitness',
            title: 'Squats AI Coach (20 reps)',
            durationMinutes: 12,
            caloriesBurned: 45,
            repsOrScore: 20,
            formScore: 95
          },
          {
            id: '2',
            timestamp: Date.now() - 86400000,
            type: 'yoga',
            title: '15-Minute Daily Yoga Routine',
            durationMinutes: 15,
            caloriesBurned: 60
          }
        ];
        localStorage.setItem('omnivision_workout_history', JSON.stringify(defaults));
        setWorkoutLogs(defaults);
      }
    } catch {
      // ignore
    }
  };

  const clearLogs = () => {
    localStorage.removeItem('omnivision_workout_history');
    setWorkoutLogs([]);
  };

  // Aggregated Stats
  const totalMinutes = workoutLogs.reduce((acc, log) => acc + (log.durationMinutes || 0), 0);
  const totalCalories = workoutLogs.reduce((acc, log) => acc + (log.caloriesBurned || 0), 0);
  const totalWorkouts = workoutLogs.length;

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white">
      {/* 1. Header & Navigation Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
            <Wrench className="w-3.5 h-3.5" />
            <span>Health &amp; Performance Utilities</span>
          </div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
            Fitness Calculators &amp; Tracker
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Precision body metrics, energy expenditure algorithms, custom interval timers, and local session analytics.
          </p>
        </div>

        {/* Sub-tool switcher */}
        <div className="flex items-center p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 overflow-x-auto">
          {[
            { id: 'bmi', label: 'BMI Calc', icon: Calculator },
            { id: 'calorie', label: 'TDEE & Calories', icon: Flame },
            { id: 'timer', label: 'HIIT Timer', icon: Timer },
            { id: 'tracker', label: 'Progress Tracker', icon: TrendingUp }
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. SUB-TOOL 1: BMI CALCULATOR */}
      {activeTool === 'bmi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inputs */}
          <div className="lg:col-span-2 p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#a855f7]" />
                <span>Body Mass Index (BMI)</span>
              </h2>
              <span className="text-xs text-slate-400">WHO Standard Formula</span>
            </div>

            {/* Height Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">Height</span>
                <span className="text-purple-300 font-mono text-sm">{heightCm} cm</span>
              </div>
              <input
                type="range"
                min="120"
                max="220"
                value={heightCm}
                onChange={(e) => setHeightCm(parseInt(e.target.value))}
                className="w-full accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Weight Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">Weight</span>
                <span className="text-purple-300 font-mono text-sm">{weightKg} kg</span>
              </div>
              <input
                type="range"
                min="35"
                max="160"
                value={weightKg}
                onChange={(e) => setWeightKg(parseInt(e.target.value))}
                className="w-full accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Visual Color Scale */}
            <div className="pt-4 space-y-2">
              <span className="text-xs text-slate-400 font-bold block">BMI Spectrum:</span>
              <div className="h-3 w-full rounded-full overflow-hidden flex">
                <div style={{ width: '25%' }} className="bg-sky-400" title="Underweight (<18.5)" />
                <div style={{ width: '35%' }} className="bg-emerald-400" title="Normal (18.5 - 24.9)" />
                <div style={{ width: '25%' }} className="bg-amber-400" title="Overweight (25 - 29.9)" />
                <div style={{ width: '15%' }} className="bg-red-500" title="Obese (≥30)" />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
                <span>&lt; 18.5 Underweight</span>
                <span>18.5 - 24.9 Normal</span>
                <span>25 - 29.9 Overweight</span>
                <span>≥ 30 Obese</span>
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-2">
                Calculated BMI
              </span>
              <div className="text-5xl font-black text-white font-mono tracking-tight">
                {bmiValue}
              </div>
              <div
                style={{ color: bmiColor }}
                className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/5 border border-white/10 mt-3"
              >
                Category: {bmiCategory}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
              <span className="text-[11px] text-[#c084fc] font-bold block uppercase">
                Coach Recommendation
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {bmiAdvice}
              </p>
            </div>

            <button
              onClick={() => onNavigate('fitness')}
              className="btn-purple w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-[#7b39fc]/20"
            >
              <span>Explore Fitness Workouts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3. SUB-TOOL 2: CALORIE & TDEE CALCULATOR */}
      {activeTool === 'calorie' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <span>Daily Energy &amp; TDEE Calculator</span>
              </h2>
              <span className="text-xs text-slate-400">Mifflin-St Jeor Formula</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 block mb-1.5 font-bold">Gender</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['male', 'female'] as const).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`py-2 rounded-xl text-xs font-bold capitalize transition border ${
                        gender === g
                          ? 'bg-[#7b39fc] border-[#7b39fc] text-white'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1.5 font-bold">Age: {age} yrs</label>
                <input
                  type="range"
                  min="14"
                  max="80"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value))}
                  className="w-full accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer mt-2"
                />
              </div>
            </div>

            {/* Activity Level */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5 font-bold">Activity Level</label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(parseFloat(e.target.value))}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#7b39fc]"
              >
                <option value={1.2}>Sedentary (Little or no exercise)</option>
                <option value={1.375}>Lightly Active (Exercise 1-3 days/week)</option>
                <option value={1.55}>Moderately Active (Exercise 3-5 days/week)</option>
                <option value={1.725}>Very Active (Intense exercise 6-7 days/week)</option>
                <option value={1.9}>Extremely Active (Athletic physical training)</option>
              </select>
            </div>

            {/* Target Goal */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5 font-bold">Primary Target Goal</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'lose', label: 'Fat Loss (-500 kcal)' },
                  { id: 'maintain', label: 'Maintenance' },
                  { id: 'gain', label: 'Muscle Gain (+350 kcal)' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setGoal(item.id as any)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition border ${
                      goal === item.id
                        ? 'bg-[#7b39fc] border-[#7b39fc] text-white shadow-md shadow-[#7b39fc]/20'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Box */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Target Daily Calories
              </span>
              <div className="text-5xl font-black text-amber-400 font-mono tracking-tight">
                {targetCalories} <span className="text-sm font-bold text-slate-300">kcal/day</span>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Basal Metabolic Rate (BMR): <strong className="text-white font-mono">{bmr} kcal</strong> • Maintenance (TDEE): <strong className="text-white font-mono">{tdee} kcal</strong>
              </p>
            </div>

            {/* Macro Breakdown */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
              <span className="text-xs text-slate-300 font-bold block uppercase tracking-wider">
                Recommended Daily Macros
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white/5">
                  <span className="text-[10px] text-purple-300 block font-bold">Protein (30%)</span>
                  <strong className="text-sm font-mono text-white">{proteinGrams}g</strong>
                </div>
                <div className="p-2 rounded-xl bg-white/5">
                  <span className="text-[10px] text-sky-300 block font-bold">Carbs (40%)</span>
                  <strong className="text-sm font-mono text-white">{carbGrams}g</strong>
                </div>
                <div className="p-2 rounded-xl bg-white/5">
                  <span className="text-[10px] text-amber-300 block font-bold">Fats (30%)</span>
                  <strong className="text-sm font-mono text-white">{fatGrams}g</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SUB-TOOL 3: WORKOUT INTERVAL TIMER (HIIT) */}
      {activeTool === 'timer' && (
        <div className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Timer className="w-5 h-5 text-[#a855f7]" />
                <span>HIIT &amp; Tabata Circuit Timer</span>
              </h2>
              <p className="text-xs text-slate-400">High-intensity interval countdown with Web Audio beeps</p>
            </div>

            <button
              onClick={() => setTimerSoundEnabled(!timerSoundEnabled)}
              className="p-2 rounded-xl bg-white/5 text-slate-300 hover:text-white"
            >
              {timerSoundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => applyPreset(20, 10, 8)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5"
            >
              Tabata (20s / 10s • 8 Rds)
            </button>
            <button
              onClick={() => applyPreset(30, 30, 5)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5"
            >
              HIIT Standard (30s / 30s • 5 Rds)
            </button>
            <button
              onClick={() => applyPreset(45, 15, 6)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/5"
            >
              Metabolic Burn (45s / 15s • 6 Rds)
            </button>
          </div>

          {/* Big Visual Timer Ring Display */}
          <div className="p-8 rounded-3xl bg-black/60 border border-white/10 text-center space-y-3 relative overflow-hidden">
            <span className={`px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase ${
              phase === 'work'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}>
              {phase === 'work' ? '🔥 WORK INTERVAL' : '💨 REST & BREATHE'}
            </span>

            <div className="text-7xl font-black font-mono text-white tracking-tight py-2">
              {timeRemaining}
              <span className="text-lg font-bold text-slate-400 block font-sans mt-1">SECONDS</span>
            </div>

            <div className="text-xs font-bold text-slate-400 font-mono">
              ROUND <strong className="text-white text-sm">{currentRound}</strong> / {totalRounds}
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mt-3">
              <div
                style={{
                  width: `${(timeRemaining / (phase === 'work' ? workSec : restSec)) * 100}%`
                }}
                className={`h-full transition-all duration-1000 ${phase === 'work' ? 'bg-emerald-400' : 'bg-amber-400'}`}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            {timerState !== 'running' ? (
              <button
                onClick={startTimer}
                className="btn-purple px-8 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xl shadow-[#7b39fc]/30"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{timerState === 'paused' ? 'Resume Workout' : 'Start Timer'}</span>
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="px-8 py-3 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-2"
              >
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause Timer</span>
              </button>
            )}

            <button
              onClick={resetTimer}
              className="px-5 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. SUB-TOOL 4: PROGRESS TRACKER */}
      {activeTool === 'tracker' && (
        <div className="space-y-6">
          {/* Top Aggregate Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Total Workout Minutes
              </span>
              <p className="text-3xl font-black text-white font-mono">{totalMinutes} mins</p>
            </div>

            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Estimated Calories
              </span>
              <p className="text-3xl font-black text-amber-400 font-mono">{totalCalories} kcal</p>
            </div>

            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Completed Sessions
              </span>
              <p className="text-3xl font-black text-purple-300 font-mono">{totalWorkouts} sessions</p>
            </div>
          </div>

          {/* Activity History Logs */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Local Activity History</h3>
                <p className="text-xs text-slate-400">Stored safely in your browser localStorage</p>
              </div>

              {workoutLogs.length > 0 && (
                <button
                  onClick={clearLogs}
                  className="px-3 py-1.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-900/50 flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>

            {workoutLogs.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">
                No workouts logged yet. Complete a Fitness rep session or 15-min Yoga routine to record activity!
              </p>
            ) : (
              <div className="space-y-2">
                {workoutLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm font-bold text-white">{log.title}</strong>
                        <span className="px-2 py-0.5 rounded-md bg-[#7b39fc]/15 text-[#c084fc] text-[10px] font-bold uppercase">
                          {log.type}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(log.timestamp).toLocaleDateString()} at{' '}
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span className="text-slate-300">{log.durationMinutes} mins</span>
                      <span className="text-amber-400 font-bold">{log.caloriesBurned} kcal</span>
                      {log.formScore && (
                        <span className="text-emerald-400 font-bold">{log.formScore}% accuracy</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
