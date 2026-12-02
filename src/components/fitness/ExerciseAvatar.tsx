import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, FastForward, Info, ShieldCheck, Flame } from 'lucide-react';
import { ExerciseType } from '../../types/fitness';
import { EXERCISE_DEFINITIONS } from '../../utils/fitnessEngine';

interface ExerciseAvatarProps {
  exercise: ExerciseType;
  userCurrentAngle?: number;
}

export const ExerciseAvatar: React.FC<ExerciseAvatarProps> = ({
  exercise,
  userCurrentAngle
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1.0);
  const [showMuscles, setShowMuscles] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0); // 0 to 1 cycle
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());

  const info = EXERCISE_DEFINITIONS[exercise];

  // Animation cycle loop
  useEffect(() => {
    let currentPhase = 0;
    const periodMs = 2800 / speed;

    const loop = (now: number) => {
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      if (isPlaying) {
        currentPhase = (currentPhase + delta / periodMs) % 1;
        setPhase(currentPhase);
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, speed]);

  // Smooth sinusoidal progress (0 at start, 1 at peak exertion, 0 at return)
  // sin curve from 0 to pi gives 0 -> 1 -> 0
  const progress = Math.sin(phase * Math.PI);

  // Compute angles & coordinates for the animated avatar based on exercise
  const renderAvatarContent = () => {
    const primaryPurple = '#7b39fc';
    const accentViolet = '#c084fc';
    const muscleGlow = showMuscles ? 'rgba(123, 57, 252, 0.6)' : 'none';

    if (exercise === 'squats') {
      // Standing (progress = 0): hip at y=170, knee at y=230, ankle at y=300
      // Deep Squat (progress = 1): hip drops to y=235, knee bends to x=185, y=240, thigh horizontal
      const hipY = 170 + progress * 65;
      const kneeX = 150 + progress * 25;
      const kneeY = 230 + progress * 10;
      const torsoAngle = progress * 12; // slight forward torso lean for balance

      return (
        <svg viewBox="0 0 320 360" className="w-full h-full max-h-[340px]">
          <defs>
            <filter id="glow-p" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#7b39fc" floodOpacity="0.6"/>
            </filter>
          </defs>

          {/* Floor grid line */}
          <line x1="40" y1="315" x2="280" y2="315" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4"/>
          <text x="160" y="335" fill="#64748b" fontSize="10" fontFamily="'Manrope', sans-serif" textAnchor="middle">
            Floor Baseline • Parallel Thigh Depth
          </text>

          {/* Head + Athletic Headband */}
          <g transform={`rotate(${torsoAngle}, 150, ${hipY - 90})`}>
            <circle cx="150" cy={hipY - 85} r="20" fill="#f8fafc" />
            {/* Headband */}
            <rect x="130" y={hipY - 93} width="40" height="7" rx="3.5" fill={primaryPurple} />
            {/* Face profile */}
            <circle cx="162" cy={hipY - 85} r="2.5" fill="#0f172a" />
            <path d={`M 160 ${hipY - 78} Q 164 ${hipY - 75} 158 ${hipY - 73}`} stroke="#0f172a" strokeWidth="1.5" fill="none"/>
          </g>

          {/* Torso */}
          <line
            x1="150"
            y1={hipY - 65}
            x2="150"
            y2={hipY}
            stroke="#ffffff"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Athletic Tank Top Overlay */}
          <line
            x1="150"
            y1={hipY - 65}
            x2="150"
            y2={hipY - 15}
            stroke={primaryPurple}
            strokeWidth="15"
            strokeLinecap="round"
          />

          {/* Left / Right Arm (Counter-balance reach forward) */}
          <g>
            {/* Shoulder to Hand */}
            <path
              d={`M 150 ${hipY - 55} Q ${175 + progress * 20} ${hipY - 45} ${200 + progress * 15} ${hipY - 50}`}
              stroke="#ffffff"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={202 + progress * 15} cy={hipY - 50} r="5" fill="#f8fafc"/>
          </g>

          {/* Left Leg (Background) */}
          <path
            d={`M 148 ${hipY} L ${kneeX - 15} ${kneeY} L 125 310`}
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Shoe */}
          <rect x="110" y="306" width="30" height="9" rx="4" fill="#334155" />

          {/* Right Leg (Foreground with Muscle Glow) */}
          <path
            d={`M 150 ${hipY} L ${kneeX} ${kneeY} L 155 310`}
            stroke={showMuscles ? accentViolet : '#ffffff'}
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            filter={showMuscles ? 'url(#glow-p)' : undefined}
          />
          {/* Shoe */}
          <rect x="140" y="306" width="32" height="9" rx="4.5" fill={primaryPurple} />

          {/* Target Knee Angle Arc Indicator */}
          <g transform={`translate(${kneeX}, ${kneeY})`}>
            <circle cx="0" cy="0" r="16" fill="rgba(123, 57, 252, 0.2)" stroke={primaryPurple} strokeWidth="1.5" strokeDasharray="3"/>
            <text x="22" y="4" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="'Manrope', sans-serif">
              {Math.round(170 - progress * 80)}°
            </text>
          </g>
        </svg>
      );
    }

    if (exercise === 'pushups') {
      // Horizontal pushup
      // Top (progress = 0): chest at y=170, bottom (progress = 1): chest lowers to y=235
      const chestY = 170 + progress * 65;
      const headX = 230;
      const shoulderX = 200;
      const elbowX = 185 - progress * 15;
      const elbowY = chestY + (1 - progress) * 35;
      const wristX = 195;
      const wristY = 270;
      const feetX = 65;
      const feetY = 270;

      return (
        <svg viewBox="0 0 320 360" className="w-full h-full max-h-[340px]">
          <defs>
            <filter id="glow-p2" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#7b39fc" floodOpacity="0.6"/>
            </filter>
          </defs>

          {/* Floor baseline */}
          <line x1="30" y1="275" x2="290" y2="275" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4"/>
          <text x="160" y="300" fill="#64748b" fontSize="10" fontFamily="'Manrope', sans-serif" textAnchor="middle">
            Floor Baseline • Straight Plank Posture
          </text>

          {/* Head */}
          <circle cx={headX} cy={chestY - 15} r="18" fill="#f8fafc" />
          <rect x={headX - 16} y={chestY - 25} width="32" height="6" rx="3" fill={primaryPurple} />

          {/* Torso & Legs Rigid Plank Line */}
          <path
            d={`M ${headX - 15} ${chestY} L ${shoulderX} ${chestY} L 140 ${chestY + (270 - chestY) * 0.45} L ${feetX} ${feetY}`}
            stroke={primaryPurple}
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Arms (Pushing mechanism) */}
          <path
            d={`M ${shoulderX} ${chestY} L ${elbowX} ${elbowY} L ${wristX} ${wristY}`}
            stroke={showMuscles ? accentViolet : '#ffffff'}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            filter={showMuscles ? 'url(#glow-p2)' : undefined}
          />
          {/* Hand Palm */}
          <rect x={wristX - 5} y={wristY} width="16" height="5" rx="2.5" fill="#f8fafc"/>
          {/* Shoes */}
          <rect x={feetX - 12} y={feetY - 5} width="18" height="10" rx="4" fill="#334155" />

          {/* Target Elbow Angle Arc Indicator */}
          <g transform={`translate(${elbowX}, ${elbowY})`}>
            <circle cx="0" cy="0" r="14" fill="rgba(123, 57, 252, 0.25)" stroke={primaryPurple} strokeWidth="1.5"/>
            <text x="18" y="-4" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="'Manrope', sans-serif">
              {Math.round(160 - progress * 70)}°
            </text>
          </g>
        </svg>
      );
    }

    if (exercise === 'bicep_curls') {
      // Standing upright with dumbbell
      // Progress = 0 (arms down), Progress = 1 (arms curled up to shoulder)
      const elbowX = 145;
      const elbowY = 185;
      const wristX = 145 + Math.sin((0.2 + progress * 0.9) * Math.PI) * 55;
      const wristY = elbowY + Math.cos((0.2 + progress * 0.9) * Math.PI) * 55;

      return (
        <svg viewBox="0 0 320 360" className="w-full h-full max-h-[340px]">
          <defs>
            <filter id="glow-p3" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#7b39fc" floodOpacity="0.7"/>
            </filter>
          </defs>

          {/* Floor baseline */}
          <line x1="50" y1="315" x2="270" y2="315" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="4"/>

          {/* Head */}
          <circle cx="160" cy="70" r="20" fill="#f8fafc" />
          <rect x="140" y="62" width="40" height="7" rx="3.5" fill={primaryPurple} />

          {/* Torso */}
          <line x1="160" y1="92" x2="160" y2="185" stroke={primaryPurple} strokeWidth="16" strokeLinecap="round" />

          {/* Legs */}
          <line x1="150" y1="185" x2="140" y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />
          <line x1="170" y1="185" x2="180" y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />
          <rect x="125" y="306" width="30" height="9" rx="4" fill="#334155" />
          <rect x="170" y="306" width="30" height="9" rx="4" fill={primaryPurple} />

          {/* Upper Arm (Pinned to ribcage) */}
          <line x1="160" y1="105" x2={elbowX} y2={elbowY} stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />

          {/* Forearm (Curling up and down) */}
          <line
            x1={elbowX}
            y1={elbowY}
            x2={wristX}
            y2={wristY}
            stroke={showMuscles ? accentViolet : '#ffffff'}
            strokeWidth="9"
            strokeLinecap="round"
            filter={showMuscles ? 'url(#glow-p3)' : undefined}
          />

          {/* Dumbbell / Weight */}
          <g transform={`translate(${wristX}, ${wristY})`}>
            <circle cx="-12" cy="0" r="8" fill="#334155" stroke={primaryPurple} strokeWidth="2"/>
            <rect x="-12" y="-3" width="24" height="6" fill="#94a3b8"/>
            <circle cx="12" cy="0" r="8" fill="#334155" stroke={primaryPurple} strokeWidth="2"/>
            <circle cx="0" cy="0" r="5" fill="#f8fafc"/>
          </g>

          {/* Muscle Flex Indicator Badge */}
          {progress > 0.6 && (
            <g transform="translate(110, 130)" className="animate-bounce">
              <rect width="44" height="20" rx="6" fill="rgba(123, 57, 252, 0.9)" />
              <text x="22" y="14" fill="#ffffff" fontSize="9" fontWeight="800" textAnchor="middle">
                FLEX!
              </text>
            </g>
          )}
        </svg>
      );
    }

    if (exercise === 'jumping_jacks') {
      // Arms sweep from 30° to 150°, legs open and close
      const armAngle = 30 + progress * 130;
      const legSpread = progress * 40;

      return (
        <svg viewBox="0 0 320 360" className="w-full h-full max-h-[340px]">
          {/* Head */}
          <circle cx="160" cy="70" r="20" fill="#f8fafc" />
          <rect x="140" y="62" width="40" height="7" rx="3.5" fill={primaryPurple} />

          {/* Torso */}
          <line x1="160" y1="92" x2="160" y2="185" stroke={primaryPurple} strokeWidth="16" strokeLinecap="round" />

          {/* Legs (Spreading outward and inward) */}
          <line x1="160" y1="185" x2={160 - 20 - legSpread} y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />
          <line x1="160" y1="185" x2={160 + 20 + legSpread} y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />

          {/* Shoes */}
          <rect x={145 - legSpread} y="306" width="28" height="9" rx="4" fill="#334155" />
          <rect x={165 + legSpread} y="306" width="28" height="9" rx="4" fill={primaryPurple} />

          {/* Arms (Swinging Overhead) */}
          {/* Left Arm */}
          <path
            d={`M 160 105 L ${160 - Math.cos((armAngle * Math.PI) / 180) * 75} ${
              105 - Math.sin((armAngle * Math.PI) / 180) * 75
            }`}
            stroke={accentViolet}
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Right Arm */}
          <path
            d={`M 160 105 L ${160 + Math.cos((armAngle * Math.PI) / 180) * 75} ${
              105 - Math.sin((armAngle * Math.PI) / 180) * 75
            }`}
            stroke={accentViolet}
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Clap Stars at Peak */}
          {progress > 0.85 && (
            <g transform="translate(160, 20)">
              <circle cx="0" cy="0" r="8" fill="#fbbf24" opacity="0.8"/>
              <text x="0" y="4" fill="#000000" fontSize="10" fontWeight="900" textAnchor="middle">✦</text>
            </g>
          )}
        </svg>
      );
    }

    // Default / Shoulder Press
    const elbowOffset = (1 - progress) * 35;
    const handHeight = 120 - progress * 70;

    return (
      <svg viewBox="0 0 320 360" className="w-full h-full max-h-[340px]">
        {/* Head */}
        <circle cx="160" cy="70" r="20" fill="#f8fafc" />
        <rect x="140" y="62" width="40" height="7" rx="3.5" fill={primaryPurple} />

        {/* Torso */}
        <line x1="160" y1="92" x2="160" y2="185" stroke={primaryPurple} strokeWidth="16" strokeLinecap="round" />

        {/* Legs */}
        <line x1="150" y1="185" x2="140" y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />
        <line x1="170" y1="185" x2="180" y2="310" stroke="#ffffff" strokeWidth="11" strokeLinecap="round" />

        {/* Left Arm pressing overhead */}
        <path
          d={`M 160 105 L ${110 - elbowOffset * 0.4} ${130 + elbowOffset} L 115 ${handHeight}`}
          stroke={accentViolet}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Right Arm pressing overhead */}
        <path
          d={`M 160 105 L ${210 + elbowOffset * 0.4} ${130 + elbowOffset} L 205 ${handHeight}`}
          stroke={accentViolet}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Dumbbells */}
        <g transform={`translate(115, ${handHeight})`}>
          <rect x="-14" y="-4" width="28" height="8" rx="2" fill="#334155" stroke={primaryPurple} strokeWidth="1.5"/>
        </g>
        <g transform={`translate(205, ${handHeight})`}>
          <rect x="-14" y="-4" width="28" height="8" rx="2" fill="#334155" stroke={primaryPurple} strokeWidth="1.5"/>
        </g>
      </svg>
    );
  };

  return (
    <div
      style={{
        borderRadius: '24px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="p-5 flex flex-col justify-between relative overflow-hidden"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7b39fc] animate-pulse" />
          <h3 className="text-sm font-bold text-white tracking-wide">
            Interactive Form Coach
          </h3>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#7b39fc]/20 text-[#c084fc] border border-[#7b39fc]/30">
            {info.difficulty}
          </span>
        </div>

        {/* Muscle Glow Toggle */}
        <button
          onClick={() => setShowMuscles(!showMuscles)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
            showMuscles
              ? 'bg-[#7b39fc]/20 border-[#7b39fc]/50 text-[#c084fc]'
              : 'bg-white/5 border-white/10 text-slate-400'
          }`}
          title="Toggle Target Muscles Glow"
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Muscles</span>
        </button>
      </div>

      {/* Main Avatar Viewport */}
      <div className="relative my-2 flex items-center justify-center min-h-[300px]">
        {/* Ambient Radial Spotlight */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-56 h-56 rounded-full bg-[#7b39fc]/10 filter blur-[45px]" />
        </div>

        {renderAvatarContent()}
      </div>

      {/* Bottom Animation Controls & Form Cue Callout */}
      <div className="z-10 space-y-3 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between">
          {/* Form Cue */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Info className="w-4 h-4 text-[#a855f7] shrink-0" />
            <span className="font-medium truncate max-w-[220px] sm:max-w-[280px]">
              {info.howToSteps[2]}
            </span>
          </div>

          {/* Speed & Playback controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSpeed(speed === 1.0 ? 0.65 : speed === 0.65 ? 1.3 : 1.0)}
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-bold text-slate-300 border border-white/10 transition"
              title="Animation Speed"
            >
              {speed}x Speed
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 rounded-lg bg-[#7b39fc] hover:brightness-110 text-white transition shadow-sm"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Muscle Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">Targeted:</span>
          {info.primaryMuscles.map((muscle, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[10px] font-semibold text-slate-200 border border-white/5"
            >
              {muscle}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
