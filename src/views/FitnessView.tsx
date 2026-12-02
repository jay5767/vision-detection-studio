import React, { useState, useEffect, useRef } from 'react';
import {
  Dumbbell,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Flame,
  Award,
  Clock,
  Volume2,
  Video,
  Filter,
  Search,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  X,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppViewId } from '../components/layout/Sidebar';
import { ExerciseType, ExerciseInfo, RepAnalysis } from '../types/fitness';
import { EXERCISE_DEFINITIONS, RepTracker, fitnessAudioCoach } from '../utils/fitnessEngine';
import { mediapipeService } from '../services/mediapipeService';
import { PrivacyBadge } from '../components/common/PrivacyBadge';
import { StopControlBar } from '../components/common/StopControlBar';
import { CameraSelector } from '../components/common/CameraSelector';
import { openPreferredCameraStream } from '../utils/cameraDevices';
import { ExerciseAvatar } from '../components/fitness/ExerciseAvatar';
import { AudioMotivationManager } from '../components/fitness/AudioMotivationManager';
import { drawPoseResults } from '../utils/drawingUtils';

interface FitnessViewProps {
  onNavigate: (view: AppViewId) => void;
  initialExercise?: ExerciseType;
}

const CATEGORIES = ['All', 'Legs', 'Chest', 'Arms', 'Core', 'Full Body', 'Cardio'];

const WORKOUT_SECTIONS: Array<{
  id: string;
  title: string;
  subtitle: string;
  categories: string[];
  accentColor: string;
}> = [
  {
    id: 'upper',
    title: 'Upper Body Strength',
    subtitle: 'Chest, shoulders, triceps & biceps hypertrophy',
    categories: ['Chest', 'Arms'],
    accentColor: '#c084fc'
  },
  {
    id: 'lower',
    title: 'Lower Body & Glutes',
    subtitle: 'Quads, hamstrings, hips & posterior chain power',
    categories: ['Legs'],
    accentColor: '#38bdf8'
  },
  {
    id: 'core',
    title: 'Core & Stability',
    subtitle: 'Abdominal wall endurance & spinal bracing',
    categories: ['Core'],
    accentColor: '#34d399'
  },
  {
    id: 'cardio',
    title: 'Full Body & Cardio Conditioning',
    subtitle: 'High-calorie metabolic bursts & agility',
    categories: ['Full Body', 'Cardio'],
    accentColor: '#f59e0b'
  }
];

export const FitnessView: React.FC<FitnessViewProps> = ({ onNavigate, initialExercise }) => {
  // Main Tab: 'library' | 'live-coach'
  const [activeTab, setActiveTab] = useState<'library' | 'live-coach'>('library');

  // Exercise Library state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedGuideExercise, setSelectedGuideExercise] = useState<ExerciseInfo | null>(null);

  // Live Coach state
  const [trackedExercise, setTrackedExercise] = useState<ExerciseType>(
    initialExercise && EXERCISE_DEFINITIONS[initialExercise] ? initialExercise : 'squats'
  );
  const [targetReps, setTargetReps] = useState<number>(10);
  const [isCustomTarget, setIsCustomTarget] = useState<boolean>(false);
  const [customTargetInput, setCustomTargetInput] = useState<string>('15');

  // Camera & Stream
  const [controlState, setControlState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [isModelLoading, setIsModelLoading] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(0);

  // Live session statistics
  const [repAnalysis, setRepAnalysis] = useState<RepAnalysis>({
    currentAngle: 180,
    targetAngle: 95,
    progressPercent: 0,
    state: 'up',
    reps: 0,
    feedback: 'Step in camera frame to begin',
    formScore: 100,
    isInGoodForm: true
  });
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);
  const [caloriesBurned, setCaloriesBurned] = useState<number>(0);
  const [voiceCoachEnabled, setVoiceCoachEnabled] = useState<boolean>(true);

  // Workout Summary Modal
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  // References (always keep mutable refs synced so RAF loop never reads stale React closures)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const poseDetectorRef = useRef<any>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const trackerRef = useRef<RepTracker>(new RepTracker(trackedExercise));
  const timerIntervalRef = useRef<any>(null);
  const lastTimeRef = useRef<number>(-1);
  const fpsCountRef = useRef<number>(0);
  const fpsLastMsRef = useRef<number>(performance.now());
  const lastTrackedRepsRef = useRef<number>(0);

  const controlStateRef = useRef(controlState);
  controlStateRef.current = controlState;
  const trackedExerciseRef = useRef(trackedExercise);
  trackedExerciseRef.current = trackedExercise;
  const targetRepsRef = useRef(targetReps);
  targetRepsRef.current = targetReps;
  const voiceCoachEnabledRef = useRef(voiceCoachEnabled);
  voiceCoachEnabledRef.current = voiceCoachEnabled;
  const sessionSecondsRef = useRef(sessionSeconds);
  sessionSecondsRef.current = sessionSeconds;
  const caloriesBurnedRef = useRef(caloriesBurned);
  caloriesBurnedRef.current = caloriesBurned;
  const formScoreRef = useRef(repAnalysis.formScore);
  formScoreRef.current = repAnalysis.formScore;
  const sessionSavedRef = useRef<boolean>(false);

  // Sync tracker on exercise change
  useEffect(() => {
    trackerRef.current.setExercise(trackedExercise);
    lastTrackedRepsRef.current = 0;
    sessionSavedRef.current = false;
    setSessionSeconds(0);
    setCaloriesBurned(0);
    setSavedSuccess(false);
    setRepAnalysis((prev) => ({
      ...prev,
      reps: 0,
      progressPercent: 0,
      targetAngle: EXERCISE_DEFINITIONS[trackedExercise]?.targetAngleThresholds?.targetAngle ?? 90,
      feedback: `Get ready for ${EXERCISE_DEFINITIONS[trackedExercise]?.name || 'exercise'}`
    }));
  }, [trackedExercise]);

  // Clean-up when switching views or global stop
  useEffect(() => {
    const handleGlobalStop = () => {
      stopSession(false);
      fitnessAudioCoach.stopAllAudio();
    };
    window.addEventListener('omnivision:stop-all-media', handleGlobalStop);
    return () => {
      window.removeEventListener('omnivision:stop-all-media', handleGlobalStop);
      stopSession(false);
      if (poseDetectorRef.current && typeof poseDetectorRef.current.close === 'function') {
        try {
          poseDetectorRef.current.close();
        } catch {}
        poseDetectorRef.current = null;
      }
    };
  }, []);

  // Session timer that strictly runs ONLY while running
  useEffect(() => {
    if (controlState === 'running') {
      timerIntervalRef.current = setInterval(() => {
        setSessionSeconds((s) => s + 1);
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
  }, [controlState]);

  // Start Camera & Live Coach
  const startSession = async () => {
    setCameraError(null);
    setIsModelLoading(true);
    lastTimeRef.current = -1;

    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await openPreferredCameraStream();

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise<void>((resolve) => {
          const v = videoRef.current!;
          if (v.readyState >= 2) {
            resolve();
            return;
          }
          const onLoaded = () => {
            v.removeEventListener('loadeddata', onLoaded);
            resolve();
          };
          v.addEventListener('loadeddata', onLoaded);
          setTimeout(resolve, 1200);
        });
        try {
          await videoRef.current.play();
        } catch (e) {
          console.warn('Pose video play:', e);
        }
      }

      // Load dedicated Pose Landmarker with GPU->CPU fallback
      if (!poseDetectorRef.current) {
        poseDetectorRef.current = await mediapipeService.createPoseLandmarkerForVideo('GPU');
      }

      trackerRef.current.setExercise(trackedExerciseRef.current);
      lastTrackedRepsRef.current = 0;
      sessionSavedRef.current = false;
      setSessionSeconds(0);
      setCaloriesBurned(0);
      setSavedSuccess(false);
      setShowSummaryModal(false);

      // IMPORTANT: update ref synchronously BEFORE launching RAF loop!
      controlStateRef.current = 'running';
      setControlState('running');
      setIsModelLoading(false);
      fpsLastMsRef.current = performance.now();
      fpsCountRef.current = 0;
      renderPoseLoop();
    } catch (err: any) {
      console.error('Pose camera failed:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in browser settings.'
          : err.name === 'NotFoundError'
          ? 'No webcam detected on this device. Connect a camera and retry.'
          : `Unable to start camera or Pose AI: ${err.message || 'Check camera permissions.'}`
      );
      controlStateRef.current = 'stopped';
      setControlState('stopped');
      setIsModelLoading(false);
    }
  };

  const pauseSession = () => {
    controlStateRef.current = 'paused';
    setControlState('paused');
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  };

  const resumeSession = () => {
    controlStateRef.current = 'running';
    setControlState('running');
    renderPoseLoop();
  };

  const stopSession = (showSummary = false) => {
    controlStateRef.current = 'stopped';
    setControlState('stopped');

    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    setFps(0);

    if (showSummary && lastTrackedRepsRef.current > 0) {
      setShowSummaryModal(true);
    }
  };

  const resetSession = () => {
    trackerRef.current.reset();
    lastTrackedRepsRef.current = 0;
    sessionSavedRef.current = false;
    setSessionSeconds(0);
    setCaloriesBurned(0);
    setSavedSuccess(false);
    setRepAnalysis((prev) => ({
      ...prev,
      reps: 0,
      progressPercent: 0,
      feedback: 'Ready to start!'
    }));
  };

  // Pose Detection Loop
  const renderPoseLoop = () => {
    if (controlStateRef.current !== 'running') return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      animFrameIdRef.current = requestAnimationFrame(renderPoseLoop);
      return;
    }

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animFrameIdRef.current = requestAnimationFrame(renderPoseLoop);
      return;
    }

    const now = performance.now();

    if (video.currentTime !== lastTimeRef.current) {
      lastTimeRef.current = video.currentTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const detector = poseDetectorRef.current;
        if (detector) {
          const result = mediapipeService.detectVideoFrame(detector, 'pose_landmarker', video, now);

          if (result && result.landmarks && result.landmarks.length > 0) {
            const rawLandmarks = result.landmarks[0];

            // Draw pose skeleton (canvas uses CSS scale-x-[-1] matching video, badges un-mirrored cleanly)
            drawPoseResults(ctx, [rawLandmarks], canvas.width, canvas.height, {
              minConfidence: 0.5,
              maxDetections: 1,
              delegate: mediapipeService.activeDelegate,
              mirrorCamera: true,
              showLandmarks: true,
              showConnectors: true,
              showBoundingBoxes: false,
              showLabels: false,
              showScores: false,
              showBlendshapes: false,
              showAngles: true
            });

            // Update Rep Counter engine
            const prevReps = lastTrackedRepsRef.current;
            const analysis = trackerRef.current.update(rawLandmarks);
            setRepAnalysis(analysis);
            formScoreRef.current = analysis.formScore;

            // Calculate calories accurately (Plank uses seconds held = 3s per interval rep)
            const activeEx = trackedExerciseRef.current;
            const calPerRep = EXERCISE_DEFINITIONS[activeEx]?.caloriesPerRep || 0.3;
            const totalCals =
              activeEx === 'plank'
                ? parseFloat((analysis.reps * 3 * calPerRep).toFixed(1))
                : parseFloat((analysis.reps * calPerRep).toFixed(1));
            setCaloriesBurned(totalCals);
            caloriesBurnedRef.current = totalCals;

            // If a rep was just completed!
            if (analysis.reps > prevReps) {
              lastTrackedRepsRef.current = analysis.reps;
              const goal = targetRepsRef.current;

              // Check if target reached (Set Finish -> Permanent Respect+ Mission Passed!)
              if (analysis.reps >= goal) {
                fitnessAudioCoach.playCelebrationFanfare();
                confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
                saveWorkoutToTracker(true, analysis.reps, totalCals, analysis.formScore);
                stopSession(true);
                return;
              }

              // Selected rep completion SFX on each rep
              fitnessAudioCoach.playRepDing();
              // Milestone motivation sound pack cue halfway or every 5 reps
              if (analysis.reps === Math.floor(goal / 2) || analysis.reps % 5 === 0) {
                fitnessAudioCoach.playMilestoneMotivation(analysis.reps);
              }
            }
          }
        }
      } catch (err) {
        console.warn('Pose loop error:', err);
      }

      fpsCountRef.current++;
      if (now - fpsLastMsRef.current >= 1000) {
        setFps(fpsCountRef.current);
        fpsCountRef.current = 0;
        fpsLastMsRef.current = now;
      }
    }

    animFrameIdRef.current = requestAnimationFrame(renderPoseLoop);
  };

  // Save Workout to localStorage (reads mutable refs to prevent stale closure counts & duplicates)
  const saveWorkoutToTracker = (
    autoClose: boolean = false,
    repsOverride?: number,
    calsOverride?: number,
    formOverride?: number
  ) => {
    if (sessionSavedRef.current) {
      setSavedSuccess(true);
      return;
    }
    try {
      const repsFinal = repsOverride ?? Math.max(repAnalysis.reps, lastTrackedRepsRef.current);
      if (repsFinal <= 0) return;

      const secsFinal = Math.max(1, sessionSecondsRef.current);
      const exId = trackedExerciseRef.current;
      const calRate = EXERCISE_DEFINITIONS[exId]?.caloriesPerRep || 0.3;
      const computedCals =
        exId === 'plank' ? repsFinal * 3 * calRate : repsFinal * calRate;
      const calsFinal = parseFloat((calsOverride ?? Math.max(caloriesBurnedRef.current, computedCals)).toFixed(1));
      const formFinal = formOverride ?? formScoreRef.current;

      const historyJson = localStorage.getItem('omnivision_workout_history');
      const history = historyJson ? JSON.parse(historyJson) : [];
      const newEntry = {
        id: Math.random().toString(36).substring(7),
        timestamp: Date.now(),
        type: 'fitness',
        title: `${EXERCISE_DEFINITIONS[exId]?.name || 'Workout'} (${repsFinal} ${exId === 'plank' ? 'intervals' : 'reps'})`,
        durationMinutes: parseFloat((secsFinal / 60).toFixed(2)),
        durationSeconds: secsFinal,
        caloriesBurned: calsFinal,
        repsOrScore: repsFinal,
        formScore: formFinal
      };
      history.unshift(newEntry);
      localStorage.setItem('omnivision_workout_history', JSON.stringify(history));
      window.dispatchEvent(new CustomEvent('omnivision:workout-updated'));
      sessionSavedRef.current = true;
      setSavedSuccess(true);

      if (!autoClose) {
        setTimeout(() => {
          setShowSummaryModal(false);
        }, 1200);
      }
    } catch (e) {
      console.error('Failed to save workout:', e);
    }
  };

  // Format time MM:SS
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Filter exercises
  const filteredExercises = Object.values(EXERCISE_DEFINITIONS).filter((ex) => {
    const matchesCat = selectedCategory === 'All' || ex.category === selectedCategory;
    const matchesQuery =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.primaryMuscles.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white">
      {/* 1. Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
            <Dumbbell className="w-3.5 h-3.5" />
            <span>AI Movement &amp; Biomechanics</span>
          </div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
            OmniVision Fitness &amp; Rep Counter
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Real-time skeletal computer vision tracking reps, checking movement angles, and motivating your workouts.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1.5 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            onClick={() => {
              if (controlState === 'running') stopSession();
              setActiveTab('library');
            }}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'library'
                ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Exercise Library</span>
            <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px]">12</span>
          </button>

          <button
            onClick={() => setActiveTab('live-coach')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'live-coach'
                ? 'bg-[#7b39fc] text-white shadow-lg shadow-[#7b39fc]/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Live AI Coach</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>
        </div>
      </div>

      {/* TAB 1: EXERCISE LIBRARY */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/[0.02] p-4 rounded-2xl border border-white/10">
            {/* Category Chips */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'All'
                    ? Object.values(EXERCISE_DEFINITIONS).length
                    : Object.values(EXERCISE_DEFINITIONS).filter((e) => e.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                      selectedCategory === cat
                        ? 'bg-[#7b39fc] text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-[10px] opacity-75 font-mono">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search exercise or muscle..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#7b39fc]"
              />
            </div>
          </div>

          {/* Divided Workout Sections */}
          {filteredExercises.length === 0 ? (
            <div className="p-10 rounded-3xl border border-white/10 bg-white/[0.02] text-center text-xs text-slate-400">
              No exercises matched "{searchQuery}" in {selectedCategory}. Try clearing filters.
            </div>
          ) : (
            <div className="space-y-8">
              {WORKOUT_SECTIONS.map((section) => {
                const sectionExercises = filteredExercises.filter(
                  (ex) => ex.category && section.categories.includes(ex.category)
                );
                if (sectionExercises.length === 0) return null;

                return (
                  <section key={section.id} className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-6 rounded-full"
                          style={{ backgroundColor: section.accentColor }}
                        />
                        <div>
                          <h2 className="text-lg font-extrabold text-white tracking-tight">
                            {section.title}
                          </h2>
                          <p className="text-[11px] text-slate-400">{section.subtitle}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold font-mono bg-white/5 border border-white/10 text-slate-300">
                        {sectionExercises.length} Exercise{sectionExercises.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {sectionExercises.map((ex) => (
                        <div
                          key={ex.id}
                          className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md flex flex-col justify-between hover:border-[#7b39fc]/50 transition group space-y-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-[#c084fc] bg-[#7b39fc]/10 px-2.5 py-0.5 rounded-full border border-[#7b39fc]/20">
                                {ex.badge}
                              </span>
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                                ex.difficulty === 'Beginner'
                                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
                                  : ex.difficulty === 'Intermediate'
                                  ? 'bg-amber-950/40 text-amber-400 border border-amber-500/30'
                                  : 'bg-red-950/40 text-red-400 border border-red-500/30'
                              }`}>
                                {ex.difficulty}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-white group-hover:text-[#c084fc] transition-colors">
                              {ex.name}
                            </h3>

                            <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                              {ex.description}
                            </p>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {ex.primaryMuscles.map((m) => (
                                <span key={m} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-300 font-medium">
                                  {m}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                              <Flame className="w-3.5 h-3.5 text-amber-400" />
                              <span>~{ex.caloriesPerRep} kcal/rep</span>
                            </span>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedGuideExercise(ex)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-white transition"
                              >
                                Guide
                              </button>

                              <button
                                onClick={() => {
                                  setTrackedExercise(ex.id);
                                  setActiveTab('live-coach');
                                }}
                                className="btn-purple px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-md shadow-[#7b39fc]/20"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>AI Coach</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIVE COACH */}
      {activeTab === 'live-coach' && (
        <div className="space-y-6">
          {/* Top Configuration Bar */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center justify-between gap-4">
            {/* Exercise Selector Grouped By Workout Section */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Exercise:</span>
              <select
                value={trackedExercise}
                onChange={(e) => {
                  if (controlState === 'running') stopSession(false);
                  setTrackedExercise(e.target.value as ExerciseType);
                }}
                className="bg-black/60 border border-[#7b39fc]/50 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#7b39fc]"
              >
                {WORKOUT_SECTIONS.map((sec) => (
                  <optgroup key={sec.id} label={sec.title}>
                    {Object.values(EXERCISE_DEFINITIONS)
                      .filter((ex) => ex.category && sec.categories.includes(ex.category))
                      .map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.name} ({ex.badge})
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>

              <CameraSelector
                onSelectCamera={() => {
                  if (controlState === 'running') {
                    stopSession(false);
                    setTimeout(startSession, 100);
                  }
                }}
              />
            </div>

            {/* Target Reps Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-[#a855f7]" />
                <span>Target:</span>
              </span>
              {[5, 10, 15, 20].map((num) => (
                <button
                  key={num}
                  onClick={() => {
                    setIsCustomTarget(false);
                    setTargetReps(num);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    !isCustomTarget && targetReps === num
                      ? 'bg-[#7b39fc] text-white'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {num}
                </button>
              ))}
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={customTargetInput}
                  onChange={(e) => {
                    setCustomTargetInput(e.target.value);
                    setIsCustomTarget(true);
                    setTargetReps(parseInt(e.target.value) || 10);
                  }}
                  className={`w-14 px-2 py-1 rounded-lg bg-white/5 border text-xs text-center font-bold ${
                    isCustomTarget ? 'border-[#7b39fc] text-purple-300' : 'border-white/10 text-slate-400'
                  }`}
                />
                <span className="text-xs text-slate-400">reps</span>
              </div>
            </div>
          </div>

          {/* Main Stage Grid: Camera (2 cols) + Biometrics (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Camera & Live Overlays */}
            <div className="lg:col-span-2 space-y-4">
              <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl aspect-[4/3] flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  autoPlay
                  muted
                  className="absolute inset-0 w-full h-full object-contain z-0 scale-x-[-1]"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10 scale-x-[-1]"
                />

                {/* Standby Placeholder */}
                {controlState !== 'running' && controlState !== 'paused' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/85 backdrop-blur-sm z-10">
                    <div className="w-16 h-16 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/30 flex items-center justify-center text-[#c084fc] mb-4">
                      <Dumbbell className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      Ready for {EXERCISE_DEFINITIONS[trackedExercise]?.name}?
                    </h3>
                    <p className="text-xs text-slate-400 max-w-sm mb-5">
                      Position your full body in the webcam frame. The AI will track joint angles and automatically count clean reps.
                    </p>
                    <button
                      onClick={startSession}
                      className="btn-purple px-7 py-3 rounded-xl text-xs font-bold shadow-xl shadow-[#7b39fc]/30"
                    >
                      Start AI Workout
                    </button>
                  </div>
                )}

                {/* Loading State */}
                {isModelLoading && (
                  <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                    <div className="w-8 h-8 border-3 border-[#7b39fc] border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-xs font-semibold text-slate-200">
                      Loading Pose Kinematics Neural Engine...
                    </p>
                  </div>
                )}

                {/* Camera Error */}
                {cameraError && (
                  <div className="absolute inset-x-4 top-4 z-30 p-4 rounded-2xl bg-red-950/90 border border-red-500/50 text-red-200 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div className="text-xs flex-1">
                      <strong className="block text-white font-bold mb-0.5">Camera Error</strong>
                      {cameraError}
                    </div>
                    <button
                      onClick={startSession}
                      className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold text-[11px]"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {/* Live Running Overlays */}
                {controlState === 'running' && (
                  <>
                    {/* Top Feedback Banner */}
                    <div className="absolute top-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2">
                      <div className="px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-bold text-emerald-400 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                        <span>{repAnalysis.feedback}</span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-300">
                          {fps} FPS
                        </span>
                        <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-mono text-purple-300 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatTime(sessionSeconds)}</span>
                        </span>
                        <PrivacyBadge />
                      </div>
                    </div>

                    {/* Bottom Big Rep Counter & Progress Ring */}
                    <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
                      <div className="px-5 py-3 rounded-2xl bg-black/80 backdrop-blur-md border border-[#7b39fc]/40 shadow-xl flex items-center gap-3">
                        <div className="text-center">
                          <span className="text-4xl font-black text-white font-mono leading-none block">
                            {repAnalysis.reps}
                          </span>
                          <span className="text-[10px] text-purple-300 font-bold uppercase tracking-wider">
                            / {targetReps} Reps
                          </span>
                        </div>

                        {/* Radial or Vertical Bar */}
                        <div className="w-1.5 h-12 bg-white/10 rounded-full overflow-hidden flex flex-col justify-end">
                          <div
                            style={{ height: `${repAnalysis.progressPercent}%` }}
                            className="w-full bg-[#7b39fc] transition-all duration-100"
                          />
                        </div>
                      </div>

                      {/* Calories badge */}
                      <div className="px-3.5 py-2.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 text-xs text-amber-400 font-bold flex items-center gap-1.5">
                        <Flame className="w-4 h-4 fill-current" />
                        <span>{caloriesBurned} kcal</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Stop / Pause / Resume Controls */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <StopControlBar
                    state={controlState}
                    onStart={startSession}
                    onPause={pauseSession}
                    onResume={resumeSession}
                    onStop={() => stopSession(true)}
                  />
                </div>
                <button
                  onClick={resetSession}
                  className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/10 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Counter</span>
                </button>
              </div>
            </div>

            {/* Right 1 Col: Animated Avatar + Biomechanics + Audio Coach */}
            <div className="space-y-4">
              {/* Animated Avatar Box */}
              <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider">
                    <Award className="w-4 h-4 text-[#a855f7]" />
                    <span>Reference Form Avatar</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Loop Model</span>
                </div>

                <div className="aspect-[4/3] rounded-2xl bg-black/50 border border-white/5 overflow-hidden flex items-center justify-center">
                  <ExerciseAvatar
                    exercise={trackedExercise}
                    userCurrentAngle={repAnalysis.currentAngle}
                  />
                </div>

                {/* Angle Gauge */}
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Joint Angle</span>
                    <strong className="text-white text-base font-mono">{repAnalysis.currentAngle}°</strong>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Target Depth</span>
                    <strong className="text-purple-300 text-base font-mono">≤ {repAnalysis.targetAngle}°</strong>
                  </div>
                </div>
              </div>

              {/* Audio & Motivation Coach */}
              <AudioMotivationManager
                voiceEnabled={voiceCoachEnabled}
                onToggleVoice={(en) => setVoiceCoachEnabled(en)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Guide Detail Modal */}
      {selectedGuideExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#100b1e] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#c084fc] uppercase tracking-wider block mb-1">
                  Exercise Blueprint
                </span>
                <h3 className="text-xl font-bold text-white">{selectedGuideExercise.name}</h3>
              </div>
              <button
                onClick={() => setSelectedGuideExercise(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300">
              <p className="text-slate-200 text-sm leading-relaxed">
                {selectedGuideExercise.description}
              </p>

              {/* Video Embed or Avatar Fallback */}
              <div className="aspect-video rounded-2xl bg-black/60 border border-white/5 overflow-hidden flex items-center justify-center relative">
                {selectedGuideExercise.youtubeUrl ? (
                  <iframe
                    title={selectedGuideExercise.name}
                    src={selectedGuideExercise.youtubeUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <ExerciseAvatar exercise={selectedGuideExercise.id} />
                )}
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-2">Step-by-Step Instructions:</h4>
                <ol className="list-decimal list-inside space-y-1.5 pl-1">
                  {selectedGuideExercise.howToSteps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white mb-2">Common Mistakes to Avoid:</h4>
                <ul className="list-disc list-inside space-y-1.5 pl-1 text-red-300">
                  {selectedGuideExercise.commonMistakes.map((m, idx) => (
                    <li key={idx} className="leading-relaxed">{m}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 border-t border-white/5 flex items-center justify-between">
              <button
                onClick={() => setSelectedGuideExercise(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:text-white font-bold text-xs"
              >
                Close
              </button>

              <button
                onClick={() => {
                  setTrackedExercise(selectedGuideExercise.id);
                  setSelectedGuideExercise(null);
                  setActiveTab('live-coach');
                }}
                className="btn-purple px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Live AI Coach</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workout Summary Modal */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#100b1e] border border-white/10 rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-2xl font-black text-white">Workout Complete!</h3>
              <p className="text-xs text-slate-400 mt-1">
                Outstanding dedication. Here is your session breakdown:
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-left">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Total Reps</span>
                <p className="text-2xl font-black text-white font-mono">{repAnalysis.reps}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Duration</span>
                <p className="text-2xl font-black text-white font-mono">{formatTime(sessionSeconds)}</p>
              </div>
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Calories Burned</span>
                <p className="text-2xl font-black text-amber-400 font-mono">{caloriesBurned} kcal</p>
              </div>
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Form Accuracy</span>
                <p className="text-2xl font-black text-emerald-400 font-mono">{repAnalysis.formScore}%</p>
              </div>
            </div>

            {savedSuccess ? (
              <div className="space-y-3">
                <p className="text-xs font-bold text-emerald-400">✅ Saved to Progress Tracker!</p>
                <button
                  onClick={() => setShowSummaryModal(false)}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
                >
                  Close Summary
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowSummaryModal(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-white/5 text-slate-300 hover:text-white font-bold text-xs"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => saveWorkoutToTracker(false)}
                  className="w-1/2 btn-purple py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-[#7b39fc]/30"
                >
                  Save to Tracker
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
