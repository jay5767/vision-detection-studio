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
  ArrowRight,
  Ruler,
  ArrowLeftRight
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
  durationSeconds?: number;
  caloriesBurned: number;
  repsOrScore?: number;
  formScore?: number;
}

type UnitCategory = 'length' | 'weight' | 'volume' | 'temperature' | 'speed' | 'energy';

interface UnitDef {
  id: string;
  label: string;
  short: string;
  factorToBase: number; // multiplicative to base unit (m, kg, L, m/s, kcal)
}

const UNIT_CATEGORIES: Record<
  UnitCategory,
  { label: string; baseName: string; units: UnitDef[] }
> = {
  length: {
    label: 'Length & Height',
    baseName: 'meter',
    units: [
      { id: 'mm', label: 'Millimeters', short: 'mm', factorToBase: 0.001 },
      { id: 'cm', label: 'Centimeters', short: 'cm', factorToBase: 0.01 },
      { id: 'm', label: 'Meters', short: 'm', factorToBase: 1 },
      { id: 'km', label: 'Kilometers', short: 'km', factorToBase: 1000 },
      { id: 'in', label: 'Inches', short: 'in', factorToBase: 0.0254 },
      { id: 'ft', label: 'Feet', short: 'ft', factorToBase: 0.3048 },
      { id: 'yd', label: 'Yards', short: 'yd', factorToBase: 0.9144 },
      { id: 'mi', label: 'Miles', short: 'mi', factorToBase: 1609.344 }
    ]
  },
  weight: {
    label: 'Weight & Mass',
    baseName: 'kg',
    units: [
      { id: 'mg', label: 'Milligrams', short: 'mg', factorToBase: 0.000001 },
      { id: 'g', label: 'Grams', short: 'g', factorToBase: 0.001 },
      { id: 'kg', label: 'Kilograms', short: 'kg', factorToBase: 1 },
      { id: 't', label: 'Metric Tonnes', short: 't', factorToBase: 1000 },
      { id: 'oz', label: 'Ounces', short: 'oz', factorToBase: 0.0283495231 },
      { id: 'lb', label: 'Pounds', short: 'lb', factorToBase: 0.45359237 },
      { id: 'st', label: 'Stone', short: 'st', factorToBase: 6.35029318 }
    ]
  },
  volume: {
    label: 'Volume & Hydration',
    baseName: 'liter',
    units: [
      { id: 'ml', label: 'Milliliters', short: 'ml', factorToBase: 0.001 },
      { id: 'l', label: 'Liters', short: 'L', factorToBase: 1 },
      { id: 'tsp', label: 'Teaspoons (US)', short: 'tsp', factorToBase: 0.00492892 },
      { id: 'tbsp', label: 'Tablespoons (US)', short: 'tbsp', factorToBase: 0.0147868 },
      { id: 'floz', label: 'Fluid Ounces (US)', short: 'fl oz', factorToBase: 0.0295735 },
      { id: 'cup', label: 'Cups (US)', short: 'cup', factorToBase: 0.236588 },
      { id: 'pt', label: 'Pints (US)', short: 'pt', factorToBase: 0.473176 },
      { id: 'gal', label: 'Gallons (US)', short: 'gal', factorToBase: 3.78541 }
    ]
  },
  temperature: {
    label: 'Temperature',
    baseName: 'celsius',
    units: [
      { id: 'c', label: 'Celsius', short: '°C', factorToBase: 1 },
      { id: 'f', label: 'Fahrenheit', short: '°F', factorToBase: 1 },
      { id: 'k', label: 'Kelvin', short: 'K', factorToBase: 1 }
    ]
  },
  speed: {
    label: 'Speed & Cardio Pace',
    baseName: 'm/s',
    units: [
      { id: 'mps', label: 'Meters / sec', short: 'm/s', factorToBase: 1 },
      { id: 'kmh', label: 'Kilometers / hour', short: 'km/h', factorToBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hour', short: 'mph', factorToBase: 0.44704 },
      { id: 'kn', label: 'Knots', short: 'kt', factorToBase: 0.514444 }
    ]
  },
  energy: {
    label: 'Food Energy & Work',
    baseName: 'kcal',
    units: [
      { id: 'kcal', label: 'Kilocalories', short: 'kcal', factorToBase: 1 },
      { id: 'kj', label: 'Kilojoules', short: 'kJ', factorToBase: 1 / 4.184 },
      { id: 'cal', label: 'Small Calories', short: 'cal', factorToBase: 0.001 },
      { id: 'wh', label: 'Watt-hours', short: 'Wh', factorToBase: 0.860421 }
    ]
  }
};

function convertUnitValue(cat: UnitCategory, val: number, fromId: string, toId: string): number {
  if (!Number.isFinite(val)) return 0;
  if (cat === 'temperature') {
    let celsius = val;
    if (fromId === 'f') celsius = (val - 32) * (5 / 9);
    else if (fromId === 'k') celsius = val - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const list = UNIT_CATEGORIES[cat].units;
  const fromDef = list.find((u) => u.id === fromId) || list[0];
  const toDef = list.find((u) => u.id === toId) || list[0];
  const baseVal = val * fromDef.factorToBase;
  return baseVal / toDef.factorToBase;
}

function formatConvertedNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 10000 || abs < 0.001) return n.toPrecision(5);
  return parseFloat(n.toFixed(4)).toString();
}

interface BufferedNumberInputProps {
  value: number;
  min: number;
  max: number;
  precision?: number;
  onCommit: (val: number) => void;
  className?: string;
}

const BufferedNumberInput: React.FC<BufferedNumberInputProps> = ({
  value,
  min,
  max,
  precision = 1,
  onCommit,
  className = ''
}) => {
  const formatVal = (v: number) => {
    const rounded = parseFloat(v.toFixed(precision));
    return Number.isFinite(rounded) ? String(rounded) : '0';
  };

  const [draft, setDraft] = useState<string>(() => formatVal(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatVal(value));
    }
  }, [value, focused, precision]);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        if (!/^-?\d*\.?\d*$/.test(raw)) return;
        setDraft(raw);
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
          onCommit(parsed);
        }
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = parseFloat(draft);
        if (!Number.isFinite(parsed)) {
          setDraft(formatVal(value));
          return;
        }
        const clamped = Math.max(min, Math.min(max, parsed));
        onCommit(clamped);
        setDraft(formatVal(clamped));
      }}
      className={className}
    />
  );
};

export const ToolsView: React.FC<ToolsViewProps> = ({ onNavigate }) => {
  const [activeTool, setActiveTool] = useState<'bmi' | 'units' | 'calorie' | 'timer' | 'tracker'>('bmi');

  // ================= 1. MULTI-UNIT BMI CALCULATOR =================
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [waistCm, setWaistCm] = useState<number>(80);
  const [heightUnit, setHeightUnit] = useState<'cm' | 'm' | 'ftin' | 'in'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs' | 'st'>('kg');
  const [waistUnit, setWaistUnit] = useState<'cm' | 'in'>('cm');

  // Unit Converter state
  const [unitCategory, setUnitCategory] = useState<UnitCategory>('length');
  const [convInput, setConvInput] = useState<string>('175');
  const [convFromUnit, setConvFromUnit] = useState<string>('cm');
  const [convToUnit, setConvToUnit] = useState<string>('ft');

  const handleSelectUnitCategory = (cat: UnitCategory) => {
    setUnitCategory(cat);
    const units = UNIT_CATEGORIES[cat].units;
    setConvFromUnit(units[0].id);
    setConvToUnit(units[1]?.id || units[0].id);
    if (cat === 'length') {
      setConvInput('175');
      setConvFromUnit('cm');
      setConvToUnit('ft');
    } else if (cat === 'weight') {
      setConvInput('70');
      setConvFromUnit('kg');
      setConvToUnit('lb');
    } else if (cat === 'temperature') {
      setConvInput('37');
    } else {
      setConvInput('1');
    }
  };

  // Derived BMI & Multi-Unit conversions
  const safeHeightCm = Math.max(80, Math.min(250, Number.isFinite(heightCm) ? heightCm : 175));
  const safeWeightKg = Math.max(20, Math.min(250, Number.isFinite(weightKg) ? weightKg : 70));
  const heightM = safeHeightCm / 100;
  const totalInches = safeHeightCm / 2.54;
  let heightFeet = Math.floor((totalInches + 1e-6) / 12);
  let heightRemInches = Math.round((totalInches - heightFeet * 12) * 10) / 10;
  if (heightRemInches >= 12) {
    heightFeet += 1;
    heightRemInches = 0;
  }
  const weightLbs = parseFloat((safeWeightKg * 2.20462262).toFixed(1));
  const totalStone = safeWeightKg / 6.35029318;
  let weightStones = Math.floor(totalStone + 1e-6);
  let weightStoneLbs = Math.round((totalStone - weightStones) * 14 * 10) / 10;
  if (weightStoneLbs >= 14) {
    weightStones += 1;
    weightStoneLbs = 0;
  }

  const bmiValue = parseFloat((safeWeightKg / (heightM * heightM)).toFixed(1));
  const bmiPrime = parseFloat((bmiValue / 25).toFixed(2));
  const ponderalIndex = parseFloat((safeWeightKg / (heightM * heightM * heightM)).toFixed(1));
  const healthyMinKg = parseFloat((18.5 * heightM * heightM).toFixed(1));
  const healthyMaxKg = parseFloat((24.9 * heightM * heightM).toFixed(1));
  const waistToHeightRatio = parseFloat((waistCm / safeHeightCm).toFixed(2));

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
    const handleUpdate = () => loadWorkoutLogs();
    window.addEventListener('omnivision:workout-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('omnivision:workout-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const loadWorkoutLogs = () => {
    try {
      const data = localStorage.getItem('omnivision_workout_history');
      if (data) {
        const parsed = JSON.parse(data);
        setWorkoutLogs(Array.isArray(parsed) ? parsed : []);
      } else {
        setWorkoutLogs([]);
      }
    } catch {
      setWorkoutLogs([]);
    }
  };

  const clearLogs = () => {
    localStorage.setItem('omnivision_workout_history', '[]');
    setWorkoutLogs([]);
  };

  const deleteLog = (id: string) => {
    const next = workoutLogs.filter((l) => l.id !== id);
    localStorage.setItem('omnivision_workout_history', JSON.stringify(next));
    setWorkoutLogs(next);
  };

  const formatTrackerDuration = (seconds: number) => {
    const s = Math.max(0, Math.round(seconds));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    if (mins === 0) return `${rem}s`;
    if (rem === 0) return `${mins}m`;
    return `${mins}m ${rem}s`;
  };

  // Accurate aggregated stats
  const totalSeconds = workoutLogs.reduce(
    (acc, log) => acc + (log.durationSeconds ?? Math.round((log.durationMinutes || 0) * 60)),
    0
  );
  const totalDurationDisplay = formatTrackerDuration(totalSeconds);
  const totalCalories = parseFloat(
    workoutLogs.reduce((acc, log) => acc + (Number(log.caloriesBurned) || 0), 0).toFixed(1)
  );
  const totalWorkouts = workoutLogs.length;
  const totalRepsSum = workoutLogs.reduce((acc, log) => acc + (Number(log.repsOrScore) || 0), 0);
  const formLogs = workoutLogs.filter((l) => typeof l.formScore === 'number');
  const avgFormAccuracy =
    formLogs.length > 0
      ? Math.round(formLogs.reduce((acc, l) => acc + (l.formScore || 0), 0) / formLogs.length)
      : null;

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
            Fitness Calculators, Units &amp; Toolkit
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Multi-unit BMI &amp; body metrics (cm, m, ft/in, kg, lbs, stone), universal unit converter, TDEE planner, HIIT timer, and analytics.
          </p>
        </div>

        {/* Sub-tool switcher */}
        <div className="flex items-center p-1.5 rounded-2xl bg-white/[0.04] border border-white/10 overflow-x-auto">
          {[
            { id: 'bmi', label: 'BMI & Body Metrics', icon: Calculator },
            { id: 'units', label: 'Unit Converter', icon: Ruler },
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

      {/* 2. SUB-TOOL 1: MULTI-UNIT BMI & BODY METRICS */}
      {activeTool === 'bmi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inputs */}
          <div className="lg:col-span-2 p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#a855f7]" />
                <span>Multi-Unit BMI &amp; Body Composition</span>
              </h2>
              <span className="text-xs text-slate-400">Metric + US + UK Stone</span>
            </div>

            {/* HEIGHT INPUT WITH UNIT SWITCHER */}
            <div className="p-4 rounded-2xl bg-black/35 border border-white/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">Height</span>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {([
                    { id: 'cm', label: 'cm' },
                    { id: 'm', label: 'm' },
                    { id: 'ftin', label: 'ft + in' },
                    { id: 'in', label: 'inches' }
                  ] as const).map((u) => (
                    <button
                      key={u.id}
                      onClick={() => setHeightUnit(u.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        heightUnit === u.id ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {heightUnit === 'cm' && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={100}
                    max={230}
                    value={Math.round(safeHeightCm)}
                    onChange={(e) => setHeightCm(parseFloat(e.target.value) || 175)}
                    className="flex-1 accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                  />
                  <BufferedNumberInput
                    value={safeHeightCm}
                    min={80}
                    max={250}
                    precision={1}
                    onCommit={setHeightCm}
                    className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-purple-300 text-right focus:outline-none focus:border-[#7b39fc]"
                  />
                  <span className="text-xs font-mono text-slate-400">cm</span>
                </div>
              )}

              {heightUnit === 'm' && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={1.0}
                    max={2.3}
                    step={0.01}
                    value={parseFloat(heightM.toFixed(2))}
                    onChange={(e) => setHeightCm((parseFloat(e.target.value) || 1.75) * 100)}
                    className="flex-1 accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                  />
                  <BufferedNumberInput
                    value={heightM}
                    min={0.8}
                    max={2.5}
                    precision={2}
                    onCommit={(m) => setHeightCm(m * 100)}
                    className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-purple-300 text-right focus:outline-none focus:border-[#7b39fc]"
                  />
                  <span className="text-xs font-mono text-slate-400">m</span>
                </div>
              )}

              {heightUnit === 'ftin' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2">
                    <BufferedNumberInput
                      value={heightFeet}
                      min={2}
                      max={8}
                      precision={0}
                      onCommit={(f) => setHeightCm((Math.round(f) * 12 + heightRemInches) * 2.54)}
                      className="w-full bg-transparent text-sm font-mono font-bold text-purple-300 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">ft</span>
                  </div>
                  <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2">
                    <BufferedNumberInput
                      value={heightRemInches}
                      min={0}
                      max={11.9}
                      precision={1}
                      onCommit={(inc) => setHeightCm((heightFeet * 12 + inc) * 2.54)}
                      className="w-full bg-transparent text-sm font-mono font-bold text-purple-300 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">in</span>
                  </div>
                </div>
              )}

              {heightUnit === 'in' && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={40}
                    max={92}
                    step={0.5}
                    value={parseFloat(totalInches.toFixed(1))}
                    onChange={(e) => setHeightCm((parseFloat(e.target.value) || 69) * 2.54)}
                    className="flex-1 accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                  />
                  <BufferedNumberInput
                    value={totalInches}
                    min={32}
                    max={98}
                    precision={1}
                    onCommit={(inc) => setHeightCm(inc * 2.54)}
                    className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-purple-300 text-right focus:outline-none focus:border-[#7b39fc]"
                  />
                  <span className="text-xs font-mono text-slate-400">in</span>
                </div>
              )}

              <div className="text-[11px] font-mono text-slate-400 flex flex-wrap gap-3">
                <span>= {heightCm.toFixed(1)} cm</span>
                <span>• {heightM.toFixed(2)} m</span>
                <span>• {heightFeet}&apos; {heightRemInches}&quot;</span>
                <span>• {totalInches.toFixed(1)} in</span>
              </div>
            </div>

            {/* WEIGHT INPUT WITH UNIT SWITCHER */}
            <div className="p-4 rounded-2xl bg-black/35 border border-white/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">Weight</span>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {([
                    { id: 'kg', label: 'kg' },
                    { id: 'lbs', label: 'lbs' },
                    { id: 'st', label: 'st + lbs' }
                  ] as const).map((u) => (
                    <button
                      key={u.id}
                      onClick={() => setWeightUnit(u.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        weightUnit === u.id ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {weightUnit === 'kg' && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={30}
                    max={180}
                    value={Math.round(safeWeightKg)}
                    onChange={(e) => setWeightKg(parseFloat(e.target.value) || 70)}
                    className="flex-1 accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                  />
                  <BufferedNumberInput
                    value={safeWeightKg}
                    min={20}
                    max={250}
                    precision={1}
                    onCommit={setWeightKg}
                    className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-purple-300 text-right focus:outline-none focus:border-[#7b39fc]"
                  />
                  <span className="text-xs font-mono text-slate-400">kg</span>
                </div>
              )}

              {weightUnit === 'lbs' && (
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={66}
                    max={396}
                    value={Math.round(weightLbs)}
                    onChange={(e) => setWeightKg((parseFloat(e.target.value) || 154) / 2.20462262)}
                    className="flex-1 accent-[#7b39fc] bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                  />
                  <BufferedNumberInput
                    value={weightLbs}
                    min={45}
                    max={550}
                    precision={1}
                    onCommit={(lbs) => setWeightKg(lbs / 2.20462262)}
                    className="w-24 bg-black/60 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-purple-300 text-right focus:outline-none focus:border-[#7b39fc]"
                  />
                  <span className="text-xs font-mono text-slate-400">lbs</span>
                </div>
              )}

              {weightUnit === 'st' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2">
                    <BufferedNumberInput
                      value={weightStones}
                      min={3}
                      max={35}
                      precision={0}
                      onCommit={(st) => setWeightKg((Math.round(st) * 14 + weightStoneLbs) * 0.45359237)}
                      className="w-full bg-transparent text-sm font-mono font-bold text-purple-300 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">st</span>
                  </div>
                  <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2">
                    <BufferedNumberInput
                      value={weightStoneLbs}
                      min={0}
                      max={13.9}
                      precision={1}
                      onCommit={(lb) => setWeightKg((weightStones * 14 + lb) * 0.45359237)}
                      className="w-full bg-transparent text-sm font-mono font-bold text-purple-300 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400 font-mono">lbs</span>
                  </div>
                </div>
              )}

              <div className="text-[11px] font-mono text-slate-400 flex flex-wrap gap-3">
                <span>= {weightKg.toFixed(1)} kg</span>
                <span>• {weightLbs} lbs</span>
                <span>• {weightStones} st {weightStoneLbs} lb</span>
              </div>
            </div>

            {/* OPTIONAL WAIST MEASUREMENT FOR WHtR */}
            <div className="p-4 rounded-2xl bg-black/35 border border-white/5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">
                  Waist Circumference <span className="text-slate-400 font-normal">(Waist-to-Height Ratio)</span>
                </span>
                <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                  {(['cm', 'in'] as const).map((u) => (
                    <button
                      key={u}
                      onClick={() => setWaistUnit(u)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        waistUnit === u ? 'bg-[#7b39fc] text-white' : 'text-slate-400'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={50}
                  max={145}
                  value={Math.round(waistCm)}
                  onChange={(e) => setWaistCm(parseFloat(e.target.value) || 80)}
                  className="flex-1 accent-cyan-400 bg-white/10 h-2 rounded-lg appearance-none cursor-pointer"
                />
                <span className="w-28 text-right text-xs font-mono text-cyan-300 font-bold">
                  {waistUnit === 'cm' ? `${waistCm.toFixed(1)} cm` : `${(waistCm / 2.54).toFixed(1)} in`}
                </span>
              </div>
            </div>

            {/* Visual Color Scale */}
            <div className="pt-2 space-y-2">
              <span className="text-xs text-slate-400 font-bold block">WHO BMI Spectrum:</span>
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

            {/* Precision Multi-Metric Grid */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                <span className="text-[10px] text-slate-400 block font-bold">Healthy Weight</span>
                <strong className="text-white font-mono">
                  {healthyMinKg}–{healthyMaxKg} kg
                </strong>
                <span className="text-[10px] text-slate-400 block font-mono">
                  ({Math.round(healthyMinKg * 2.205)}–{Math.round(healthyMaxKg * 2.205)} lbs)
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                <span className="text-[10px] text-slate-400 block font-bold">Waist / Height</span>
                <strong className="text-cyan-300 font-mono">{waistToHeightRatio}</strong>
                <span className="text-[10px] text-slate-400 block">
                  {waistToHeightRatio < 0.43 ? 'Slim' : waistToHeightRatio < 0.53 ? 'Healthy' : 'Elevated'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                <span className="text-[10px] text-slate-400 block font-bold">BMI Prime</span>
                <strong className="text-purple-300 font-mono">{bmiPrime}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                <span className="text-[10px] text-slate-400 block font-bold">Ponderal Index</span>
                <strong className="text-emerald-300 font-mono">{ponderalIndex} kg/m³</strong>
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

      {/* 2b. SUB-TOOL: MEASUREMENT & UNIT CONVERTER */}
      {activeTool === 'units' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-[#a855f7]" />
                  <span>Universal Unit &amp; Measurement Converter</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Instant conversions across Length, Weight, Volume/Hydration, Temperature, Speed/Pace, and Calories
                </p>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {(Object.keys(UNIT_CATEGORIES) as UnitCategory[]).map((catKey) => (
                <button
                  key={catKey}
                  onClick={() => handleSelectUnitCategory(catKey)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    unitCategory === catKey
                      ? 'bg-[#7b39fc] border-[#c084fc] text-white shadow-md shadow-[#7b39fc]/25'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {UNIT_CATEGORIES[catKey].label}
                </button>
              ))}
            </div>

            {/* Direct From -> To Converter Row */}
            {(() => {
              const catInfo = UNIT_CATEGORIES[unitCategory];
              const parsedInput = parseFloat(convInput);
              const numericVal = Number.isFinite(parsedInput) ? parsedInput : 0;
              const converted = convertUnitValue(unitCategory, numericVal, convFromUnit, convToUnit);
              const fromDef = catInfo.units.find((u) => u.id === convFromUnit) || catInfo.units[0];
              const toDef = catInfo.units.find((u) => u.id === convToUnit) || catInfo.units[0];

              return (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-center p-4 rounded-2xl bg-black/45 border border-white/10">
                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-[11px] text-slate-400 font-bold block">Value &amp; From Unit</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={convInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (/^-?\d*\.?\d*$/.test(raw)) {
                              setConvInput(raw);
                            }
                          }}
                          className="w-1/2 bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-[#7b39fc]"
                        />
                        <select
                          value={convFromUnit}
                          onChange={(e) => setConvFromUnit(e.target.value)}
                          className="w-1/2 bg-black/70 border border-white/15 rounded-xl px-2.5 py-2 text-xs font-bold text-purple-200 focus:outline-none focus:border-[#7b39fc]"
                        >
                          {catInfo.units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label} ({u.short})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-center pt-4 md:pt-5">
                      <button
                        onClick={() => {
                          setConvFromUnit(convToUnit);
                          setConvToUnit(convFromUnit);
                        }}
                        className="p-2.5 rounded-xl bg-white/10 hover:bg-[#7b39fc] text-white transition"
                        title="Swap units"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <label className="text-[11px] text-slate-400 font-bold block">Converted Result</label>
                      <div className="flex gap-2">
                        <div className="w-1/2 bg-[#7b39fc]/15 border border-[#7b39fc]/40 rounded-xl px-3 py-2 text-sm font-mono font-black text-emerald-300 truncate">
                          {formatConvertedNumber(converted)}
                        </div>
                        <select
                          value={convToUnit}
                          onChange={(e) => setConvToUnit(e.target.value)}
                          className="w-1/2 bg-black/70 border border-white/15 rounded-xl px-2.5 py-2 text-xs font-bold text-cyan-200 focus:outline-none focus:border-[#7b39fc]"
                        >
                          {catInfo.units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label} ({u.short})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* All Equivalents Matrix */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                      <span>
                        {convInput || '0'} {fromDef.short} = {formatConvertedNumber(converted)} {toDef.short}
                      </span>
                      <span>All {catInfo.label} Equivalents</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {catInfo.units.map((u) => {
                        const val = convertUnitValue(unitCategory, numericVal, convFromUnit, u.id);
                        return (
                          <div
                            key={u.id}
                            onClick={() => setConvToUnit(u.id)}
                            className={`p-3.5 rounded-2xl border cursor-pointer transition ${
                              u.id === convToUnit
                                ? 'bg-[#7b39fc]/20 border-[#c084fc]'
                                : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                            }`}
                          >
                            <span className="text-[11px] text-slate-400 font-bold block">{u.label}</span>
                            <div className="text-lg font-black font-mono text-white mt-0.5 truncate">
                              {formatConvertedNumber(val)}{' '}
                              <span className="text-xs text-purple-300">{u.short}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })()}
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Total Active Time
              </span>
              <p className="text-3xl font-black text-white font-mono">{totalDurationDisplay}</p>
            </div>

            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Calories Burned
              </span>
              <p className="text-3xl font-black text-amber-400 font-mono">{totalCalories} kcal</p>
            </div>

            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Completed Sessions
              </span>
              <p className="text-3xl font-black text-purple-300 font-mono">{totalWorkouts}</p>
            </div>

            <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Total Reps {avgFormAccuracy !== null ? `• ${avgFormAccuracy}% Avg Form` : ''}
              </span>
              <p className="text-3xl font-black text-emerald-400 font-mono">{totalRepsSum}</p>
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
                      <span className="text-slate-300">
                        {formatTrackerDuration(log.durationSeconds ?? Math.round((log.durationMinutes || 0) * 60))}
                      </span>
                      <span className="text-amber-400 font-bold">{parseFloat((log.caloriesBurned || 0).toFixed(1))} kcal</span>
                      {typeof log.formScore === 'number' && (
                        <span className="text-emerald-400 font-bold">{log.formScore}% accuracy</span>
                      )}
                      <button
                        onClick={() => deleteLog(log.id)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition"
                        title="Remove log entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
