import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, CameraOff, RotateCcw, AlertCircle, Award, Target, Flame, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ExerciseType, RepAnalysis } from '../../types/fitness';
import { RepTracker, fitnessAudioCoach, EXERCISE_DEFINITIONS } from '../../utils/fitnessEngine';
import { mediapipeService } from '../../services/mediapipeService';
import { drawPoseResults } from '../../utils/drawingUtils';

interface FitnessCanvasProps {
  exercise: ExerciseType;
  targetGoal: number;
  onAnalysisUpdate: (analysis: RepAnalysis) => void;
  voiceEnabled: boolean;
}

export const FitnessCanvas: React.FC<FitnessCanvasProps> = ({
  exercise,
  targetGoal,
  onAnalysisUpdate,
  voiceEnabled
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoadingModel, setIsLoadingModel] = useState<boolean>(true);

  const repTrackerRef = useRef<RepTracker>(new RepTracker(exercise));
  const activeDetectorRef = useRef<any>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastRepCountRef = useRef<number>(0);
  const goalCelebratedRef = useRef<boolean>(false);

  // Update tracker on exercise change
  useEffect(() => {
    repTrackerRef.current.setExercise(exercise);
    lastRepCountRef.current = 0;
    goalCelebratedRef.current = false;
  }, [exercise]);

  // Load Pose Landmarker
  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      setIsLoadingModel(true);
      try {
        const detector = await mediapipeService.getDetector(
          'pose_landmarker',
          'VIDEO',
          {
            minConfidence: 0.5,
            maxDetections: 1,
            delegate: 'GPU',
            mirrorCamera: true,
            showLandmarks: true,
            showConnectors: true,
            showBoundingBoxes: false,
            showLabels: false,
            showScores: false,
            showBlendshapes: false,
            showAngles: true
          }
        );
        if (!isCancelled) {
          activeDetectorRef.current = detector;
          setIsLoadingModel(false);
        }
      } catch (err: any) {
        console.error('Failed to load pose landmarker for gym mode:', err);
        if (!isCancelled) {
          setCameraError(`Pose model error: ${err.message || 'Check camera'}`);
          setIsLoadingModel(false);
        }
      }
    };

    load();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Camera start / stop
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera access denied by browser. Please allow camera permissions.'
          : 'Unable to start camera for fitness tracking.'
      );
      setIsCameraActive(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
    }
  }, []);

  useEffect(() => {
    if (isCameraActive) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  // Video render & rep counting loop
  useEffect(() => {
    let isMounted = true;

    const renderLoop = () => {
      if (!isMounted) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const detector = activeDetectorRef.current;

      if (video && canvas && detector && video.readyState >= 2) {
        if (video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;

          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            const timestamp = performance.now();
            let result: any = null;

            try {
              result = detector.detectForVideo(video, timestamp);
            } catch (err) {
              // skip
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Mirror canvas coordinates
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);

            if (result && result.landmarks && result.landmarks[0]) {
              const landmarks = result.landmarks[0];

              // Draw pose skeleton
              drawPoseResults(
                ctx,
                [landmarks],
                canvas.width,
                canvas.height,
                {
                  minConfidence: 0.5,
                  maxDetections: 1,
                  delegate: 'GPU',
                  mirrorCamera: true,
                  showLandmarks: true,
                  showConnectors: true,
                  showBoundingBoxes: false,
                  showLabels: false,
                  showScores: false,
                  showBlendshapes: false,
                  showAngles: false
                }
              );

              // Update Rep Tracker
              const analysis = repTrackerRef.current.update(landmarks);
              onAnalysisUpdate(analysis);

              // Check if a new rep was scored
              if (analysis.reps > lastRepCountRef.current) {
                lastRepCountRef.current = analysis.reps;

                // Play rep sound
                fitnessAudioCoach.playRepDing();

                // Voice motivational prompts
                if (voiceEnabled) {
                  if (analysis.reps === targetGoal && !goalCelebratedRef.current) {
                    goalCelebratedRef.current = true;
                    fitnessAudioCoach.playCelebrationFanfare();
                    fitnessAudioCoach.speakMotivation(`Goal reached! You completed all ${targetGoal} reps! Beast mode!`);
                    try {
                      confetti({
                        particleCount: 80,
                        spread: 70,
                        origin: { y: 0.6 }
                      });
                    } catch {}
                  } else if (analysis.reps === Math.floor(targetGoal / 2)) {
                    fitnessAudioCoach.speakMotivation(`Halfway there! Keep that momentum!`);
                  } else if (analysis.reps === targetGoal - 2) {
                    fitnessAudioCoach.speakMotivation(`Two more to go! Finish strong!`);
                  } else {
                    fitnessAudioCoach.speakMotivation(`${analysis.reps}`);
                  }
                }
              }
            }

            ctx.restore();
          }
        }
      }

      animFrameIdRef.current = requestAnimationFrame(renderLoop);
    };

    animFrameIdRef.current = requestAnimationFrame(renderLoop);

    return () => {
      isMounted = false;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [exercise, targetGoal, voiceEnabled, onAnalysisUpdate]);

  const resetReps = () => {
    repTrackerRef.current.reset();
    lastRepCountRef.current = 0;
    goalCelebratedRef.current = false;
    onAnalysisUpdate({
      currentAngle: 180,
      targetAngle: 90,
      progressPercent: 0,
      state: 'up',
      reps: 0,
      feedback: 'Ready to start! Form up!',
      formScore: 100,
      isInGoodForm: true
    });
  };

  return (
    <div
      ref={containerRef}
      style={{
        borderRadius: '24px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)',
        fontFamily: "'Manrope', sans-serif"
      }}
      className="relative w-full aspect-video sm:aspect-[4/3] md:aspect-video overflow-hidden flex items-center justify-center group"
    >
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-25 pointer-events-none" />

      {/* Camera Error Notice */}
      {cameraError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/90 backdrop-blur-md">
          <AlertCircle className="w-10 h-10 text-rose-500 mb-3 animate-bounce" />
          <h3 className="text-base font-bold text-white mb-1">Camera Stream Notice</h3>
          <p className="text-xs text-slate-300 max-w-md mb-5 leading-relaxed">{cameraError}</p>
          <button
            onClick={startCamera}
            className="btn-purple px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Restart Camera
          </button>
        </div>
      )}

      {/* Live Video Element */}
      <video
        ref={videoRef}
        playsInline
        autoPlay
        muted
        className="absolute inset-0 w-full h-full object-contain scale-x-[-1]"
      />

      {/* Detection Canvas Overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10"
      />

      {/* Model Loading Spinner */}
      {isLoadingModel && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md">
          <div className="relative w-14 h-14 mb-3">
            <div className="absolute inset-0 rounded-full border-2 border-[#7b39fc]/20" />
            <div className="absolute inset-0 rounded-full border-2 border-[#7b39fc] border-t-transparent animate-spin" />
            <Award className="absolute inset-0 m-auto w-5 h-5 text-[#c084fc] animate-pulse" />
          </div>
          <span className="text-xs font-bold text-white tracking-wide">
            Calibrating Gym Pose Kinematics...
          </span>
          <span className="text-[11px] text-slate-400 mt-1">
            Loading MediaPipe 33-point skeletal tracking
          </span>
        </div>
      )}

      {/* Top Overlay Badge: Exercise Name & Reset Button */}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-auto">
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.65)',
            border: '1px solid rgba(123, 57, 252, 0.35)',
            backdropFilter: 'blur(12px)'
          }}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="capitalize">{EXERCISE_DEFINITIONS[exercise].name} Tracking</span>
          <span className="text-white/20">|</span>
          <span className="text-[#c084fc]">Target: {targetGoal} Reps</span>
        </div>

        <button
          onClick={resetReps}
          style={{
            background: 'rgba(0, 0, 0, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(12px)'
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:border-[#7b39fc] transition"
          title="Reset Rep Counter"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Reps</span>
        </button>
      </div>

      {/* Bottom Floating Control Bar */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 pointer-events-auto">
        <button
          onClick={isCameraActive ? stopCamera : startCamera}
          style={{
            backgroundColor: isCameraActive ? '#2b2344' : '#7b39fc'
          }}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white transition flex items-center gap-1.5 shadow-md hover:brightness-110 active:scale-95"
        >
          {isCameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
          <span>{isCameraActive ? 'Pause Camera' : 'Start Camera'}</span>
        </button>
      </div>
    </div>
  );
};
