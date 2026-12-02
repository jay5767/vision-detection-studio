import React, { useState, useEffect, useRef } from 'react';
import {
  ScanFace,
  Smile,
  ThumbsUp,
  Hand,
  Boxes,
  Camera,
  Activity,
  Sliders,
  Sparkles,
  BookOpen,
  Trophy,
  RefreshCw,
  Info,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Volume2,
  Upload,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppViewId } from '../components/layout/Sidebar';
import { VisionTaskId, VisionSettings, MoodEstimate } from '../types/vision';
import { VISION_TASKS } from '../services/taskDefinitions';
import { mediapipeService } from '../services/mediapipeService';
import { PrivacyBadge } from '../components/common/PrivacyBadge';
import { StopControlBar } from '../components/common/StopControlBar';
import { CameraSelector } from '../components/common/CameraSelector';
import { openPreferredCameraStream } from '../utils/cameraDevices';
import { moodDetector } from '../utils/moodDetector';
import { gestureClassifier, GESTURE_DICTIONARY, CustomGestureResult } from '../utils/gestureClassifier';
import { gestureEffects, GESTURE_EFFECT_CATALOG } from '../utils/gestureEffects';
import { airStudioVisuals } from '../utils/airStudioVisuals';
import { TEAM_MEMBERS } from '../data/teamMembers';
import { faceIdentityMatcher, FaceMatchResult } from '../utils/faceIdentityMatcher';
import {
  COMMON_OBJECTS_HIGHLIGHT_LIST,
  normalizeCommonObjectLabel,
  extractCommonImageTags,
  CommonObjectTag
} from '../utils/commonObjectRecognition';
import {
  drawFaceDetectorResults,
  drawFaceLandmarkerResults,
  drawHandResults,
  drawObjectDetectorResults,
  drawRecognizedPersonBoxes,
  drawReadableBadge,
  calculateAngle
} from '../utils/drawingUtils';

interface VisionLabViewProps {
  onNavigate: (view: AppViewId, extraTab?: string) => void;
}

interface GestureHistoryItem {
  id: string;
  time: string;
  gesture: string;
  emoji: string;
  confidence: number;
  isRude?: boolean;
}

export const VisionLabView: React.FC<VisionLabViewProps> = ({ onNavigate }) => {
  // Current pipeline
  const [selectedTask, setSelectedTask] = useState<VisionTaskId>('face_detector');

  // Camera & Stream states
  const [controlState, setControlState] = useState<'idle' | 'running' | 'paused' | 'stopped'>('idle');
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Performance stats
  const [fps, setFps] = useState(0);
  const [latencyMs, setLatencyMs] = useState(0);
  const [detectedCount, setDetectedCount] = useState(0);

  // Common Vision Settings
  const [settings, setSettings] = useState<VisionSettings>({
    minConfidence: 0.5,
    maxDetections: 2,
    delegate: 'GPU',
    mirrorCamera: true,
    showLandmarks: true,
    showConnectors: true,
    showBoundingBoxes: true,
    showLabels: true,
    showScores: true,
    showBlendshapes: true,
    showAngles: true
  });

  // Pipeline 1: Face Detector + Mood
  const [currentMood, setCurrentMood] = useState<MoodEstimate | null>(null);
  const [moodTimeline, setMoodTimeline] = useState<Array<{ time: number; mood: string; score: number }>>([]);
  const [isCalibratingNeutral, setIsCalibratingNeutral] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [moodSensitivity, setMoodSensitivity] = useState(0.35);

  // Useful Face Analysis states (Live Expression, Blink Count, Head-tilt posture)
  const [liveExpression, setLiveExpression] = useState<string>('Neutral 😐');
  const [blinkCount, setBlinkCount] = useState<number>(0);
  const [headTiltAngle, setHeadTiltAngle] = useState<number>(0);
  const [postureWarning, setPostureWarning] = useState<string | null>(null);
  const wasBlinkingRef = useRef<boolean>(false);

  // Pipeline 2: Face Landmarker
  const [blendshapesList, setBlendshapesList] = useState<Array<{ categoryName: string; score: number }>>([]);
  const [meshToggles, setMeshToggles] = useState({
    meshPoints: true,
    contours: true,
    eyesIris: true,
    lipsMouth: true
  });

  // Pipeline 3: Gesture Recognizer & FX
  const [currentGesture, setCurrentGesture] = useState<CustomGestureResult | null>(null);
  const lastGestureKeyRef = useRef<string>('');
  const [familyFriendlyMode, setFamilyFriendlyMode] = useState(false);
  const [gestureFxEnabled, setGestureFxEnabled] = useState(true);
  const [gestureSoundEnabled, setGestureSoundEnabled] = useState(true);
  const [activeFxBanner, setActiveFxBanner] = useState<{ text: string; color: string } | null>(null);
  const [gestureHistory, setGestureHistory] = useState<GestureHistoryItem[]>([]);
  const [isDictionaryOpen, setIsDictionaryOpen] = useState(false);

  // Gesture Challenge Mini-Game
  const [challengeTarget, setChallengeTarget] = useState<string | null>(null);
  const [challengeTargetEmoji, setChallengeTargetEmoji] = useState<string>('');
  const [challengeTimeLeft, setChallengeTimeLeft] = useState(0);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeFeedback, setChallengeFeedback] = useState<string | null>(null);

  // Pipeline 4: Hand Landmarker + Timed Trail Effect
  const [showJointIndices, setShowJointIndices] = useState(false);
  const [handTrailDurationSec, setHandTrailDurationSec] = useState<number>(2.5);
  const [handTrailTipsMode, setHandTrailTipsMode] = useState<'all' | 'index'>('all');
  const [handTrailFxStyle, setHandTrailFxStyle] = useState<'neon' | 'rainbow' | 'sparks' | 'plasma'>('neon');
  const [handAngles, setHandAngles] = useState<{
    thumb: number;
    index: number;
    middle: number;
    ring: number;
    pinky: number;
  }>({ thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 });

  // Pipeline 5: Object Detector (Common Everyday Objects + Team Face Recognition)
  const [detectedObjectsMap, setDetectedObjectsMap] = useState<Record<string, number>>({});
  const [ignorePersonBox, setIgnorePersonBox] = useState<boolean>(true);
  const [recognizeTeamFaces, setRecognizeTeamFaces] = useState<boolean>(true);
  const [announcePersonNames, setAnnouncePersonNames] = useState<boolean>(true);
  const [enableCommonObjects, setEnableCommonObjects] = useState<boolean>(true);
  const [recognizedTeamMatches, setRecognizedTeamMatches] = useState<FaceMatchResult[]>([]);
  const [commonItemTags, setCommonItemTags] = useState<CommonObjectTag[]>([]);
  const [isPhotoTesting, setIsPhotoTesting] = useState<boolean>(false);
  const [photoTestTitle, setPhotoTestTitle] = useState<string | null>(null);
  const [photoTestSummary, setPhotoTestSummary] = useState<{ faces: FaceMatchResult[]; objects: string[] } | null>(null);
  const photoTestCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // DOM References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timelineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(-1);
  const fpsFrameCountRef = useRef<number>(0);
  const fpsLastTimeRef = useRef<number>(performance.now());
  const controlStateRef = useRef(controlState);
  controlStateRef.current = controlState;
  const selectedTaskRef = useRef(selectedTask);
  selectedTaskRef.current = selectedTask;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const familyFriendlyModeRef = useRef(familyFriendlyMode);
  familyFriendlyModeRef.current = familyFriendlyMode;
  const gestureFxEnabledRef = useRef(gestureFxEnabled);
  gestureFxEnabledRef.current = gestureFxEnabled;
  const gestureSoundEnabledRef = useRef(gestureSoundEnabled);
  gestureSoundEnabledRef.current = gestureSoundEnabled;
  const showJointIndicesRef = useRef(showJointIndices);
  showJointIndicesRef.current = showJointIndices;
  const handTrailDurationSecRef = useRef(handTrailDurationSec);
  handTrailDurationSecRef.current = handTrailDurationSec;
  const handTrailTipsModeRef = useRef(handTrailTipsMode);
  handTrailTipsModeRef.current = handTrailTipsMode;
  const handTrailFxStyleRef = useRef(handTrailFxStyle);
  handTrailFxStyleRef.current = handTrailFxStyle;
  const handTrailPointsRef = useRef<Map<string, Array<{ x: number; y: number; t: number }>>>(new Map());
  const handTrailSparksRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }>>([]);
  const ignorePersonBoxRef = useRef(ignorePersonBox);
  ignorePersonBoxRef.current = ignorePersonBox;
  const recognizeTeamFacesRef = useRef(recognizeTeamFaces);
  recognizeTeamFacesRef.current = recognizeTeamFaces;
  const announcePersonNamesRef = useRef(announcePersonNames);
  announcePersonNamesRef.current = announcePersonNames;
  const enableCommonObjectsRef = useRef(enableCommonObjects);
  enableCommonObjectsRef.current = enableCommonObjects;

  // Aux detectors & caches for Object Detector + Team Face Recognition
  const faceRecVideoRef = useRef<any>(null);
  const commonObjClassifierRef = useRef<any>(null);
  const lastFaceRecMsRef = useRef<number>(0);
  const lastCommonObjMsRef = useRef<number>(0);
  const cachedFaceMatchesRef = useRef<FaceMatchResult[]>([]);
  const cachedCommonTagsRef = useRef<CommonObjectTag[]>([]);

  // Sync mood sensitivity
  useEffect(() => {
    moodDetector.sensitivityThreshold = moodSensitivity;
  }, [moodSensitivity]);

  // Cleanup on unmount or global stop event
  useEffect(() => {
    const handleGlobalStop = () => {
      stopCamera();
    };
    window.addEventListener('omnivision:stop-all-media', handleGlobalStop);
    return () => {
      window.removeEventListener('omnivision:stop-all-media', handleGlobalStop);
      stopCamera();
    };
  }, []);

  // When selected task changes while running, reload detector
  useEffect(() => {
    if (controlState === 'running') {
      loadAndStartTask(selectedTask);
    }
  }, [selectedTask, settings.delegate, settings.minConfidence]);

  // Calibration timer
  useEffect(() => {
    let timer: any = null;
    if (isCalibratingNeutral) {
      moodDetector.startCalibration();
      const startTime = Date.now();
      timer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(100, Math.round((elapsed / 2000) * 100));
        setCalibrationProgress(progress);
        if (elapsed >= 2000) {
          moodDetector.finishCalibration();
          setIsCalibratingNeutral(false);
          setCalibrationProgress(100);
          clearInterval(timer);
        }
      }, 50);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isCalibratingNeutral]);

  // Gesture Challenge Timer
  useEffect(() => {
    let interval: any = null;
    if (challengeTarget && challengeTimeLeft > 0) {
      interval = setInterval(() => {
        setChallengeTimeLeft((prev) => {
          if (prev <= 1) {
            setChallengeFeedback('Time is up! Try another challenge.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [challengeTarget, challengeTimeLeft]);

  // Check gesture challenge match
  useEffect(() => {
    if (challengeTarget && challengeTimeLeft > 0 && currentGesture) {
      const match = currentGesture.gesture.toLowerCase().includes(challengeTarget.toLowerCase()) ||
                    currentGesture.rawLabel.toLowerCase().includes(challengeTarget.toLowerCase());
      if (match) {
        setChallengeScore((s) => s + 100);
        setChallengeFeedback(`🎉 Superb! Matched ${challengeTarget}! +100 Pts`);
        setChallengeTarget(null);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      }
    }
  }, [currentGesture, challengeTarget, challengeTimeLeft]);

  // Render 60-second mood timeline chart
  useEffect(() => {
    const canvas = timelineCanvasRef.current;
    if (!canvas || moodTimeline.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw baseline grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    // Map moods to colors
    const moodColor: Record<string, string> = {
      Happy: '#22c55e',
      Angry: '#ef4444',
      Sad: '#3b82f6',
      Crying: '#06b6d4',
      Surprised: '#eab308',
      Neutral: '#a855f7'
    };

    const maxItems = 40;
    const slice = moodTimeline.slice(-maxItems);
    const stepX = w / maxItems;

    slice.forEach((point, i) => {
      const x = i * stepX;
      const barHeight = Math.max(4, point.score * (h - 10));
      const y = h - barHeight;

      ctx.fillStyle = moodColor[point.mood] || '#a855f7';
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(3, stepX - 2), barHeight, [2, 2, 0, 0]);
      ctx.fill();
    });
  }, [moodTimeline]);

  // Start Camera
  const startCamera = async () => {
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
          console.warn('Video play:', e);
        }
      }

      controlStateRef.current = 'running';
      setControlState('running');
      await loadAndStartTask(selectedTaskRef.current);
    } catch (err: any) {
      console.error('Camera access failed:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please click the lock icon in your URL bar and allow camera access.'
          : err.name === 'NotFoundError'
          ? 'No webcam detected on this device. Connect a camera and retry.'
          : `Unable to start camera: ${err.message || 'Verify webcam connection.'}`
      );
      controlStateRef.current = 'stopped';
      setControlState('stopped');
    } finally {
      setIsModelLoading(false);
    }
  };

  // Pause Camera
  const pauseCamera = () => {
    controlStateRef.current = 'paused';
    setControlState('paused');
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  };

  // Resume Camera
  const resumeCamera = () => {
    controlStateRef.current = 'running';
    setControlState('running');
    renderLoop();
  };

  // Real Clean Stop Camera
  const stopCamera = () => {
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

    gestureEffects.clear();
    airStudioVisuals.reset();
    handTrailPointsRef.current.clear();
    handTrailSparksRef.current = [];
    faceIdentityMatcher.resetVotes();
    cachedFaceMatchesRef.current = [];
    cachedCommonTagsRef.current = [];
    setRecognizedTeamMatches([]);
    setCommonItemTags([]);
    lastGestureKeyRef.current = '';
    setActiveFxBanner(null);
    setFps(0);
    setLatencyMs(0);
    setDetectedCount(0);
    setCurrentMood(null);
    setCurrentGesture(null);
  };

  // Load and start detection loop with strict single-model lifecycle
  const loadAndStartTask = async (taskId: VisionTaskId) => {
    // 1. Dispose and cancel any existing loop first so models never fight each other
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
    lastTimeRef.current = -1;

    // 2. Clear canvas & gesture FX
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    gestureEffects.clear();
    airStudioVisuals.reset();
    handTrailPointsRef.current.clear();
    handTrailSparksRef.current = [];
    faceIdentityMatcher.resetVotes();
    cachedFaceMatchesRef.current = [];
    cachedCommonTagsRef.current = [];
    setRecognizedTeamMatches([]);
    setCommonItemTags([]);
    lastGestureKeyRef.current = '';
    setActiveFxBanner(null);

    setIsModelLoading(true);
    try {
      const curSettings = settingsRef.current;
      await mediapipeService.getDetector(taskId, 'VIDEO', curSettings);
      // Pre-load secondary detector for Face Detector + Mood
      if (taskId === 'face_detector') {
        await mediapipeService.getFaceLandmarkerForMood(curSettings);
      }
      // Prepare team face recognition + common everyday item classifier for Object Detector
      if (taskId === 'object_detector') {
        cachedFaceMatchesRef.current = [];
        cachedCommonTagsRef.current = [];
        void Promise.allSettled([
          faceIdentityMatcher.ensureTeamEnrolled(curSettings.delegate),
          mediapipeService.getFaceLandmarkerForRecognition('VIDEO', curSettings.delegate).then((d) => {
            faceRecVideoRef.current = d;
          }),
          mediapipeService.getCommonObjectClassifier('VIDEO', curSettings.delegate).then((c) => {
            commonObjClassifierRef.current = c;
          })
        ]);
      }
      setIsModelLoading(false);
      fpsFrameCountRef.current = 0;
      fpsLastTimeRef.current = performance.now();
      renderLoop();
    } catch (err: any) {
      console.error('Failed to load MediaPipe model:', err);
      setCameraError(`AI Model failed to initialize: ${err?.message || 'Check browser WebGL/WASM support.'}`);
      setIsModelLoading(false);
    }
  };

  // Main Detection Render Loop
  const renderLoop = () => {
    if (controlStateRef.current !== 'running') return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      animFrameIdRef.current = requestAnimationFrame(renderLoop);
      return;
    }

    // Canvas size sync (match video exact dimensions)
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animFrameIdRef.current = requestAnimationFrame(renderLoop);
      return;
    }

    const now = performance.now();

    // Check if new video frame available
    if (video.currentTime !== lastTimeRef.current) {
      lastTimeRef.current = video.currentTime;
      const startTime = performance.now();

      // Clear previous canvas frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Note: <canvas> is mirrored via CSS scaleX(-1) identically to <video>.
      // Text badges un-mirror themselves via drawReadableBadge so text reads cleanly.
      try {
        const detector = mediapipeService.getCurrentDetector();
        const activeTask = selectedTaskRef.current;
        if (detector) {
          const result = mediapipeService.detectVideoFrame(detector, activeTask, video, now);

          if (result) {
            handleDetectionResult(result, ctx, canvas.width, canvas.height, now, activeTask);
          }
        }
      } catch (err) {
        console.warn('Detection frame error:', err);
      }

      // Measure latency & FPS
      const lat = Math.round(performance.now() - startTime);
      setLatencyMs(lat);

      fpsFrameCountRef.current++;
      if (now - fpsLastTimeRef.current >= 1000) {
        setFps(fpsFrameCountRef.current);
        fpsFrameCountRef.current = 0;
        fpsLastTimeRef.current = now;
      }
    }

    animFrameIdRef.current = requestAnimationFrame(renderLoop);
  };

  // Helper to extract face metrics: expression, blinks, posture tilt
  const processFaceMetrics = (blendshapes: any[], landmarks: any[] | undefined, now: number) => {
    if (blendshapes && blendshapes.length > 0) {
      const shapes = blendshapes[0].categories || [];

      // 1. Live Expression
      const smileL = shapes.find((s: any) => s.categoryName === 'mouthSmileLeft')?.score || 0;
      const smileR = shapes.find((s: any) => s.categoryName === 'mouthSmileRight')?.score || 0;
      const jawOpen = shapes.find((s: any) => s.categoryName === 'jawOpen')?.score || 0;
      const browUp = shapes.find((s: any) => s.categoryName === 'browInnerUp')?.score || 0;

      let expr = 'Neutral 😐';
      if (smileL > 0.35 || smileR > 0.35) {
        expr = 'Smiling 😊';
      } else if (jawOpen > 0.4 || browUp > 0.45) {
        expr = 'Surprised 😲';
      }
      setLiveExpression(expr);

      // 2. Real-time Blink Counter
      const blinkL = shapes.find((s: any) => s.categoryName === 'eyeBlinkLeft')?.score || 0;
      const blinkR = shapes.find((s: any) => s.categoryName === 'eyeBlinkRight')?.score || 0;
      const isBlinking = blinkL > 0.45 || blinkR > 0.45;
      if (isBlinking && !wasBlinkingRef.current) {
        wasBlinkingRef.current = true;
      } else if (!isBlinking && wasBlinkingRef.current && blinkL < 0.25 && blinkR < 0.25) {
        wasBlinkingRef.current = false;
        setBlinkCount((prev) => prev + 1);
      }
    }

    // 3. Head Tilt Posture Angle
    if (landmarks && landmarks.length > 0) {
      const lm = landmarks[0];
      const rightEye = lm[33];
      const leftEye = lm[263];
      if (rightEye && leftEye) {
        const dx = leftEye.x - rightEye.x;
        const dy = leftEye.y - rightEye.y;
        const tilt = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
        setHeadTiltAngle(tilt);
        if (Math.abs(tilt) > 15) {
          setPostureWarning(`⚠️ Head Tilt Warning: Neck inclined by ${Math.abs(tilt)}°! Please keep head upright.`);
        } else {
          setPostureWarning(null);
        }
      }
    }
  };

  // Handler for results per pipeline
  const handleDetectionResult = (
    result: any,
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    now: number,
    activeTask: VisionTaskId
  ) => {
    const curSettings = settingsRef.current;

    switch (activeTask) {
      case 'face_detector': {
        const detections = result.detections || [];
        setDetectedCount(detections.length);
        drawFaceDetectorResults(ctx, detections, width, height, curSettings);

        // Under-the-hood Face Analysis & Mood via Face Landmarker blendshapes
        const secondary = mediapipeService.getSecondaryDetector();
        if (secondary && videoRef.current) {
          try {
            const lmResult = mediapipeService.safeDetectForVideo(secondary, videoRef.current, now);
            if (lmResult) {
              processFaceMetrics(lmResult.faceBlendshapes, lmResult.faceLandmarks, now);
              if (lmResult.faceBlendshapes && lmResult.faceBlendshapes.length > 0) {
                const estimate = moodDetector.analyzeFaceBlendshapes(lmResult.faceBlendshapes, 0);
                setCurrentMood(estimate);

                // Update 60-second timeline (sample every ~500ms)
                setMoodTimeline((prev) => {
                  const last = prev[prev.length - 1];
                  if (!last || now - last.time > 500) {
                    return [...prev.slice(-60), { time: now, mood: estimate.mood, score: estimate.confidence }];
                  }
                  return prev;
                });
              }
            }
          } catch {
            // ignore secondary frame skip
          }
        }
        break;
      }

      case 'face_landmarker': {
        const landmarksList = result.faceLandmarks || [];
        setDetectedCount(landmarksList.length);
        drawFaceLandmarkerResults(ctx, landmarksList, width, height, curSettings);

        if (result.faceBlendshapes && result.faceBlendshapes.length > 0) {
          processFaceMetrics(result.faceBlendshapes, landmarksList, now);

          const shapes = result.faceBlendshapes[0].categories || [];
          const sorted = [...shapes].sort((a: any, b: any) => (b.score || 0) - (a.score || 0)).slice(0, 10);
          setBlendshapesList(sorted);
        }
        break;
      }

      case 'gesture_recognizer': {
        const landmarksList = result.landmarks || [];
        setDetectedCount(landmarksList.length);

        // Music-studio style glowing cyan skeleton + green fingertip nodes + comet motion trails
        if (curSettings.showConnectors || curSettings.showLandmarks) {
          airStudioVisuals.drawGlowingHands(ctx, landmarksList, width, height);
        }

        const isFamilyFriendly = familyFriendlyModeRef.current;

        // Custom Rule-Based Gesture Classification (pass ALL hands so Heart 🫶 & Namaste 🙏 work!)
        if (landmarksList.length > 0) {
          const classified = gestureClassifier.classifyHandLandmarks(landmarksList[0], 0, landmarksList);
          if (classified.rawLabel !== lastGestureKeyRef.current) {
            lastGestureKeyRef.current = classified.rawLabel;
            setCurrentGesture(classified);

            if (classified.rawLabel !== 'Scanning' && !classified.rawLabel.endsWith('_fingers')) {
              setGestureHistory((prev) => {
                const last = prev[0];
                if (!last || last.gesture !== classified.gesture) {
                  const item: GestureHistoryItem = {
                    id: Math.random().toString(36).substring(7),
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    gesture: isFamilyFriendly && classified.isRude ? 'Rude Sign' : classified.gesture,
                    emoji: classified.emoji,
                    confidence: Math.round(classified.confidence * 100),
                    isRude: classified.isRude
                  };
                  return [item, ...prev.slice(0, 9)];
                }
                return prev;
              });
            }
          }

          // Trigger Gesture Visual Effects + Sound Synthesis
          if (gestureFxEnabledRef.current && classified.rawLabel !== 'Scanning') {
            const lmCenter = landmarksList.length >= 2
              ? {
                  x: ((landmarksList[0][9]?.x || 0.5) + (landmarksList[1][9]?.x || 0.5)) / 2,
                  y: ((landmarksList[0][9]?.y || 0.5) + (landmarksList[1][9]?.y || 0.5)) / 2
                }
              : landmarksList[0][9] || landmarksList[0][0];

            const anchorX = (lmCenter?.x || 0.5) * width;
            const anchorY = (lmCenter?.y || 0.5) * height;

            gestureEffects.trigger(
              classified.rawLabel,
              anchorX,
              anchorY,
              gestureSoundEnabledRef.current,
              isFamilyFriendly
            );
          }
        } else if (lastGestureKeyRef.current !== '') {
          lastGestureKeyRef.current = '';
          setCurrentGesture(null);
        }

        // Advance and draw active particle effects on canvas
        if (gestureFxEnabledRef.current) {
          gestureEffects.renderParticles(ctx, width, height, !!curSettings.mirrorCamera);
          const b = gestureEffects.getActiveBanner();
          setActiveFxBanner((prev) => {
            if (!b && !prev) return prev;
            if (b && prev && b.text === prev.text) return prev;
            return b ? { text: b.text, color: b.color } : null;
          });
        }
        break;
      }

      case 'hand_landmarker': {
        const landmarksList = result.landmarks || [];
        const handednessList = result.handedness || [];
        setDetectedCount(landmarksList.length);

        const trailDurationMs = Math.max(500, Math.min(6000, handTrailDurationSecRef.current * 1000));
        const activeTips = handTrailTipsModeRef.current === 'index' ? [8] : [4, 8, 12, 16, 20];
        const fxStyle = handTrailFxStyleRef.current;
        const tipColors: Record<number, string> = {
          4: '#fbbf24',  // thumb amber
          8: '#22d3ee',  // index cyan
          12: '#a855f7', // middle purple
          16: '#34d399', // ring emerald
          20: '#f472b6'  // pinky pink
        };

        // Append current fingertip coordinates with timestamps + emit sparks on motion
        landmarksList.forEach((lm: any[], hIdx: number) => {
          activeTips.forEach((tipIdx) => {
            const pt = lm[tipIdx];
            if (!pt) return;
            const key = `${hIdx}_${tipIdx}`;
            const px = pt.x * width;
            const py = pt.y * height;
            let pts = handTrailPointsRef.current.get(key);
            if (!pts) {
              pts = [];
              handTrailPointsRef.current.set(key, pts);
            }
            const prevPt = pts[pts.length - 1];
            const moveDist = prevPt && !Number.isNaN(prevPt.x) ? Math.hypot(px - prevPt.x, py - prevPt.y) : 0;
            if (prevPt && moveDist > width * 0.28) {
              pts.push({ x: NaN, y: NaN, t: now });
            } else if (moveDist > 4 && (fxStyle === 'sparks' || fxStyle === 'plasma')) {
              const sparkColor =
                fxStyle === 'plasma'
                  ? (tipIdx % 8 === 0 ? '#38bdf8' : '#e879f9')
                  : tipColors[tipIdx] || '#22d3ee';
              if (handTrailSparksRef.current.length < 95) {
                handTrailSparksRef.current.push({
                  x: px + (Math.random() - 0.5) * 6,
                  y: py + (Math.random() - 0.5) * 6,
                  vx: (Math.random() - 0.5) * 2.2,
                  vy: (Math.random() - 0.5) * 2.2 - 0.6,
                  life: 1,
                  color: sparkColor,
                  size: 1.8 + Math.random() * 2.6
                });
              }
            }
            pts.push({ x: px, y: py, t: now });
          });
        });

        // Render cool glowing trails lasting for manual trailDurationMs (2-3s default)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        handTrailPointsRef.current.forEach((pts, key) => {
          const valid = pts.filter((p) => now - p.t <= trailDurationMs);
          if (valid.length === 0) {
            handTrailPointsRef.current.delete(key);
            return;
          }
          handTrailPointsRef.current.set(key, valid);

          const tipIdx = parseInt(key.split('_')[1] || '8', 10);
          const baseColor = tipColors[tipIdx] || '#22d3ee';

          for (let i = 1; i < valid.length; i++) {
            const p0 = valid[i - 1];
            const p1 = valid[i];
            if (Number.isNaN(p0.x) || Number.isNaN(p1.x)) continue;

            const life = Math.max(0, 1 - (now - p1.t) / trailDurationMs);
            const alpha = Math.pow(life, 1.25);
            const segColor =
              fxStyle === 'rainbow'
                ? `hsl(${(now * 0.14 + i * 7 + tipIdx * 14) % 360}, 95%, 62%)`
                : fxStyle === 'plasma'
                ? `hsl(${(265 + Math.sin(i * 0.35 + now * 0.008) * 55 + 360) % 360}, 95%, 64%)`
                : baseColor;

            // Outer soft glow ribbon
            ctx.strokeStyle = segColor;
            ctx.globalAlpha = alpha * 0.42;
            ctx.lineWidth = (tipIdx === 8 ? 8 : 5.5) * (0.35 + life * 0.75);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            // Inner bright core ribbon
            ctx.strokeStyle = fxStyle === 'rainbow' ? segColor : '#ffffff';
            ctx.globalAlpha = alpha * 0.85;
            ctx.lineWidth = (tipIdx === 8 ? 2.8 : 1.9) * (0.35 + life * 0.75);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();

            // Plasma energy pulse rings along active nodes
            if (fxStyle === 'plasma' && i % 6 === 0 && life > 0.35) {
              ctx.globalAlpha = alpha * 0.65;
              ctx.fillStyle = segColor;
              ctx.beginPath();
              ctx.arc(p1.x, p1.y, 2.5 + life * 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Active fingertip halo orb
          const head = valid[valid.length - 1];
          if (head && !Number.isNaN(head.x)) {
            const headLife = Math.max(0, 1 - (now - head.t) / trailDurationMs);
            if (headLife > 0.05) {
              const haloColor =
                fxStyle === 'rainbow' ? `hsl(${(now * 0.14 + tipIdx * 24) % 360}, 95%, 65%)` : baseColor;
              const grad = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, 18 * headLife);
              grad.addColorStop(0, '#ffffff');
              grad.addColorStop(0.35, haloColor);
              grad.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.globalAlpha = headLife * 0.9;
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(head.x, head.y, 18 * headLife, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });

        // Render and advance drifting trail sparks
        if (handTrailSparksRef.current.length > 0) {
          const aliveSparks: typeof handTrailSparksRef.current = [];
          for (const s of handTrailSparksRef.current) {
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.02;
            s.life -= 0.025;
            if (s.life <= 0.04) continue;
            ctx.globalAlpha = s.life * 0.9;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
            ctx.fill();
            aliveSparks.push(s);
          }
          handTrailSparksRef.current = aliveSparks;
        }
        ctx.restore();

        drawHandResults(ctx, landmarksList, handednessList, [], width, height, curSettings);

        // Draw joint index labels if toggled (un-mirror text cleanly when camera mirrored)
        if (showJointIndicesRef.current && landmarksList.length > 0) {
          const lm = landmarksList[0];
          ctx.save();
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          lm.forEach((pt: any, idx: number) => {
            const px = pt.x * width;
            const py = pt.y * height;
            ctx.save();
            ctx.translate(px, py);
            if (curSettings.mirrorCamera) ctx.scale(-1, 1);
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(-7, -7, 14, 14);
            ctx.fillStyle = '#00ffcc';
            ctx.fillText(idx.toString(), 0, 3);
            ctx.restore();
          });
          ctx.restore();
        }

        // Compute finger bend angles
        if (landmarksList.length > 0) {
          const lm = landmarksList[0];
          const thumbAngle = calculateAngle(lm[1], lm[2], lm[4]);
          const indexAngle = calculateAngle(lm[5], lm[6], lm[8]);
          const middleAngle = calculateAngle(lm[9], lm[10], lm[12]);
          const ringAngle = calculateAngle(lm[13], lm[14], lm[16]);
          const pinkyAngle = calculateAngle(lm[17], lm[18], lm[20]);

          setHandAngles({
            thumb: thumbAngle,
            index: indexAngle,
            middle: middleAngle,
            ring: ringAngle,
            pinky: pinkyAngle
          });
        }
        break;
      }

      case 'object_detector': {
        const rawDetections = result.detections || [];
        const ignorePerson = ignorePersonBoxRef.current;
        const cocoFloor = Math.min(curSettings.minConfidence, 0.36);

        // Normalize everyday object names & filter low-confidence noise
        const normalizedDetections = rawDetections
          .filter((d: any) => {
            const score = d.categories?.[0]?.score || 0;
            if (score < cocoFloor) return false;
            const cat = (d.categories?.[0]?.categoryName || '').toLowerCase();
            if (ignorePerson && cat === 'person') return false;
            return true;
          })
          .map((d: any) => {
            const topCat = d.categories?.[0];
            if (!topCat) return d;
            return {
              ...d,
              categories: [
                { ...topCat, categoryName: normalizeCommonObjectLabel(topCat.categoryName || 'object') },
                ...(d.categories?.slice(1) || [])
              ]
            };
          });

        // Throttled Team Face Recognition (120ms) + Voice Announcement
        if (recognizeTeamFacesRef.current && faceRecVideoRef.current && videoRef.current) {
          if (now - lastFaceRecMsRef.current >= 120) {
            lastFaceRecMsRef.current = now;
            try {
              const faceTs = mediapipeService.getSafeTimestamp(faceRecVideoRef.current, now);
              const faceRes = faceRecVideoRef.current.detectForVideo(videoRef.current, faceTs);
              const matches = faceIdentityMatcher.matchFaces(
                faceRes?.faceLandmarks || [],
                videoRef.current,
                width,
                height,
                true
              );
              cachedFaceMatchesRef.current = matches;
              matches.forEach((m) => {
                if (m.isTeamMember) {
                  faceIdentityMatcher.announcePerson(m.name, announcePersonNamesRef.current);
                }
              });
              setRecognizedTeamMatches(matches);
            } catch {
              // ignore frame skip
            }
          }
        } else {
          cachedFaceMatchesRef.current = [];
        }

        // Throttled Common Everyday Object Classifier (450ms) to pick up pens, eyewear, watches, etc.
        if (enableCommonObjectsRef.current && commonObjClassifierRef.current && videoRef.current) {
          if (now - lastCommonObjMsRef.current >= 450) {
            lastCommonObjMsRef.current = now;
            try {
              const clsTs = mediapipeService.getSafeTimestamp(commonObjClassifierRef.current, now);
              const clsRes = commonObjClassifierRef.current.classifyForVideo(videoRef.current, clsTs);
              const tags = extractCommonImageTags(clsRes, true).slice(0, 3);
              cachedCommonTagsRef.current = tags;
              setCommonItemTags(tags);
            } catch {
              // ignore classifier skip
            }
          }
        } else {
          cachedCommonTagsRef.current = [];
        }

        const activeFaces = cachedFaceMatchesRef.current.filter((m) => m.isTeamMember || !ignorePerson);
        setDetectedCount(normalizedDetections.length + activeFaces.length);

        drawObjectDetectorResults(ctx, normalizedDetections, width, height, curSettings);
        drawRecognizedPersonBoxes(ctx, activeFaces, !!curSettings.mirrorCamera);

        // Render compact common-item recognition badges in top corner of frame
        if (cachedCommonTagsRef.current.length > 0 && curSettings.showLabels) {
          const cocoSet = new Set(normalizedDetections.map((d: any) => (d.categories?.[0]?.categoryName || '').toLowerCase()));
          const extraItems = cachedCommonTagsRef.current.filter((t) => !cocoSet.has(t.label.toLowerCase()));
          extraItems.slice(0, 2).forEach((item, idx) => {
            drawReadableBadge(
              ctx,
              `ITEM: ${item.label.toUpperCase()} ${Math.round(item.score * 100)}%`,
              curSettings.mirrorCamera ? width - 220 : 14,
              50 + idx * 28,
              !!curSettings.mirrorCamera,
              { color: '#10b981', dotColor: '#34d399', font: '700 11px "Manrope", sans-serif' }
            );
          });
        }

        // Count detected objects + recognized team people
        const counts: Record<string, number> = {};
        normalizedDetections.forEach((d: any) => {
          const cat = d.categories?.[0]?.categoryName || 'Object';
          counts[cat] = (counts[cat] || 0) + 1;
        });
        activeFaces.forEach((m) => {
          counts[m.name] = (counts[m.name] || 0) + 1;
        });
        cachedCommonTagsRef.current.forEach((t) => {
          if (!counts[t.label]) counts[t.label] = 1;
        });
        setDetectedObjectsMap(counts);
        break;
      }
    }
  };

  // Run Object Detector + Team Face Recognition on any uploaded or team photo
  const runObjectPhotoCheck = async (photoUrl: string, title: string) => {
    setIsPhotoTesting(true);
    setPhotoTestTitle(title);
    setPhotoTestSummary(null);
    try {
      const delegate = settingsRef.current.delegate;
      await faceIdentityMatcher.ensureTeamEnrolled(delegate);

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = photoUrl;
      });

      const [objDetector, faceDetector, itemClassifier] = await Promise.all([
        mediapipeService.getObjectDetectorForImage(settingsRef.current),
        mediapipeService.getFaceLandmarkerForRecognition('IMAGE', delegate),
        mediapipeService.getCommonObjectClassifier('IMAGE', delegate)
      ]);

      // Restoring live detector setting back cleanly if webcam is running happens lazily if mode toggled
      const objRes = objDetector.detect(img);
      const faceRes = faceDetector.detect(img);
      const clsRes = itemClassifier.classify(img);

      const canvas = photoTestCanvasRef.current;
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;

      const detections = (objRes?.detections || [])
        .filter((d: any) => (d.categories?.[0]?.score || 0) >= 0.34)
        .filter((d: any) => !(ignorePersonBoxRef.current && (d.categories?.[0]?.categoryName || '').toLowerCase() === 'person'))
        .map((d: any) => {
          const top = d.categories?.[0];
          return top
            ? {
                ...d,
                categories: [
                  { ...top, categoryName: normalizeCommonObjectLabel(top.categoryName || 'object') },
                  ...(d.categories?.slice(1) || [])
                ]
              }
            : d;
        });

      const faceMatches = recognizeTeamFacesRef.current
        ? faceIdentityMatcher.matchFaces(faceRes?.faceLandmarks || [], img, w, h, false)
        : [];
      const commonTags = enableCommonObjectsRef.current
        ? extractCommonImageTags(clsRes, true).slice(0, 4)
        : [];

      if (canvas) {
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          drawObjectDetectorResults(ctx, detections, w, h, { ...settingsRef.current, mirrorCamera: false });
          drawRecognizedPersonBoxes(ctx, faceMatches, false);
        }
      }

      const teamMatches = faceMatches.filter((m) => m.isTeamMember);
      if (teamMatches.length > 0 && announcePersonNamesRef.current) {
        faceIdentityMatcher.announcePerson(teamMatches[0].name, true);
      }

      const objectNames = Array.from(
        new Set([
          ...detections.map((d: any) => d.categories?.[0]?.categoryName || 'Object'),
          ...commonTags.map((t) => t.label)
        ])
      );
      setPhotoTestSummary({ faces: faceMatches, objects: objectNames });
    } catch (err) {
      console.warn('Photo test failed:', err);
    } finally {
      setIsPhotoTesting(false);
    }
  };

  // Launch Gesture Challenge
  const startGestureChallenge = () => {
    const pool = [
      { name: 'Thumbs Up', emoji: '👍' },
      { name: 'Peace', emoji: '✌️' },
      { name: 'Open Palm', emoji: '✋' },
      { name: 'Closed Fist', emoji: '✊' },
      { name: 'Namaste', emoji: '🙏' },
      { name: 'Heart Sign', emoji: '🫶' },
      { name: 'Rock On', emoji: '🤘' },
      { name: 'Call Me', emoji: '🤙' }
    ];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setChallengeTarget(picked.name);
    setChallengeTargetEmoji(picked.emoji);
    setChallengeTimeLeft(5);
    setChallengeFeedback(null);
  };

  const activeTaskDef = VISION_TASKS.find((t) => t.id === selectedTask) || VISION_TASKS[0];

  return (
    <div style={{ fontFamily: "'Manrope', sans-serif" }} className="space-y-8 pb-16 text-white">
      {/* 1. Header & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7b39fc]/15 border border-[#7b39fc]/30 text-[#c084fc] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Vision Perception Pipelines (5)</span>
          </div>
          <h1 style={{ fontFamily: "'Inter', sans-serif" }} className="text-3xl font-extrabold tracking-tight">
            Browser Edge AI Vision Studio
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Real-time deep learning vision models executing completely in-memory on your device with WebAssembly and WebGL/GPU acceleration.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PrivacyBadge />
        </div>
      </div>

      {/* 2. Pipeline Selector Cards (5 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {VISION_TASKS.map((task) => {
          const isSelected = selectedTask === task.id;
          return (
            <button
              key={task.id}
              onClick={() => setSelectedTask(task.id)}
              style={{
                background: isSelected ? 'rgba(123, 57, 252, 0.18)' : 'rgba(255, 255, 255, 0.03)',
                borderColor: isSelected ? '#7b39fc' : 'rgba(255, 255, 255, 0.08)'
              }}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 hover:border-[#7b39fc]/60 hover:bg-white/[0.05] relative group ${
                isSelected ? 'ring-2 ring-[#7b39fc]/40 shadow-lg shadow-[#7b39fc]/20' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  style={{ backgroundColor: `${task.color}22`, color: task.color }}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase"
                >
                  {task.badge}
                </span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#a855f7]" />}
              </div>

              <h3 className="text-sm font-bold text-white mb-1 group-hover:text-[#c084fc] transition-colors">
                {task.name}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {task.shortDesc}
              </p>
            </button>
          );
        })}
      </div>

      {/* 3. Main Camera & Visualizer Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Live Camera Screen */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black shadow-2xl aspect-[4/3] flex items-center justify-center">
            {/* Live Camera Video Feed */}
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className={`absolute inset-0 w-full h-full object-contain z-0 ${
                settings.mirrorCamera ? 'scale-x-[-1]' : ''
              }`}
            />

            {/* Overlaid Detection Canvas with identical mirroring to video */}
            <canvas
              ref={canvasRef}
              className={`absolute inset-0 w-full h-full object-contain pointer-events-none z-10 ${
                settings.mirrorCamera ? 'scale-x-[-1]' : ''
              }`}
            />

            {/* Gesture FX Floating Banner */}
            {activeFxBanner && (
              <div
                className="absolute top-14 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-black/80 backdrop-blur-xl text-white text-xs font-extrabold flex items-center gap-2 shadow-2xl border animate-bounce pointer-events-none"
                style={{
                  borderColor: `${activeFxBanner.color}99`,
                  boxShadow: `0 0 24px ${activeFxBanner.color}55`,
                }}
              >
                <span>{activeFxBanner.text}</span>
              </div>
            )}

            {/* Posture Warning Banner */}
            {postureWarning && (
              <div className="absolute top-16 inset-x-6 z-30 p-3 rounded-2xl bg-amber-950/90 border border-amber-500/80 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 shadow-2xl animate-pulse backdrop-blur-md">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{postureWarning}</span>
              </div>
            )}

            {/* Idle / Off Placeholder */}
            {controlState !== 'running' && controlState !== 'paused' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/80 backdrop-blur-sm z-10">
                <div className="w-16 h-16 rounded-2xl bg-[#7b39fc]/20 border border-[#7b39fc]/30 flex items-center justify-center text-[#c084fc] mb-4">
                  <Camera className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {activeTaskDef.name} Standby
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mb-5">
                  Click 'Start' to activate your webcam and start real-time {activeTaskDef.name} inference.
                </p>
                <button
                  onClick={startCamera}
                  className="btn-purple px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-[#7b39fc]/30"
                >
                  Start Camera Feed
                </button>
              </div>
            )}

            {/* Loading Indicator */}
            {isModelLoading && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <RefreshCw className="w-8 h-8 text-[#a855f7] animate-spin mb-3" />
                <p className="text-xs font-semibold text-slate-200">
                  Initializing {activeTaskDef.name} ({settings.delegate} Delegate)...
                </p>
              </div>
            )}

            {/* Camera Error Message */}
            {cameraError && (
              <div className="absolute inset-x-4 top-4 z-30 p-4 rounded-2xl bg-red-950/90 border border-red-500/50 text-red-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="text-xs flex-1">
                  <strong className="block text-white font-bold mb-0.5">Camera Error</strong>
                  {cameraError}
                </div>
                <button
                  onClick={startCamera}
                  className="px-3 py-1 rounded-lg bg-red-800 text-white font-bold text-[11px] hover:bg-red-700"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Top Overlay Badges */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${controlState === 'running' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                {controlState.toUpperCase()}
              </span>

              {controlState === 'running' && (
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-300">
                  {fps} FPS • {latencyMs}ms
                </span>
              )}
            </div>

            <div className="absolute top-4 right-4 z-20">
              <PrivacyBadge />
            </div>

            {/* Live Detected Count Badge & Face Analysis HUD */}
            {controlState === 'running' && (
              <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] text-slate-300 font-medium">
                    Detected: <strong className="text-white font-bold">{detectedCount}</strong>
                  </div>

                  {/* Useful Face Analysis Metrics */}
                  {(selectedTask === 'face_detector' || selectedTask === 'face_landmarker') && (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#7b39fc]/30 backdrop-blur-md border border-[#7b39fc]/40 text-[11px] font-semibold text-white">
                        {liveExpression}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-200">
                        Blinks: <strong className="text-white font-bold">{blinkCount}</strong>
                      </span>
                      <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] font-mono text-purple-200">
                        Head Tilt: <strong className="text-white font-bold">{headTiltAngle}°</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Stop / Pause / Resume / Reset Control Bar & Camera Picker */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <StopControlBar
                state={controlState}
                onStart={startCamera}
                onPause={pauseCamera}
                onResume={resumeCamera}
                onStop={stopCamera}
              />
            </div>
            <div className="p-2 rounded-2xl bg-white/[0.03] border border-white/10">
              <CameraSelector
                onSelectCamera={() => {
                  if (controlState === 'running') {
                    stopCamera();
                    setTimeout(startCamera, 100);
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* Right 1 Col: Pipeline Controls & Settings */}
        <div className="space-y-4">
          <div className="p-5 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Sliders className="w-4 h-4 text-[#a855f7]" />
                <span>Pipeline Parameters</span>
              </div>
              <span className="text-[10px] uppercase font-bold text-[#a855f7] bg-[#7b39fc]/10 px-2 py-0.5 rounded-full border border-[#7b39fc]/20">
                {activeTaskDef.badge}
              </span>
            </div>

            {/* Delegate (GPU / CPU) */}
            <div>
              <label className="text-xs text-slate-300 block mb-1.5 font-medium">
                Inference Delegate
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['GPU', 'CPU'] as const).map((del) => (
                  <button
                    key={del}
                    onClick={() => setSettings((s) => ({ ...s, delegate: del }))}
                    className={`py-1.5 rounded-xl text-xs font-semibold border transition ${
                      settings.delegate === del
                        ? 'bg-[#7b39fc] border-[#7b39fc] text-white shadow-md shadow-[#7b39fc]/20'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {del} {del === 'GPU' ? '(Hardware Accel)' : '(Fallback)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Confidence Slider */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
                <span>Confidence Threshold</span>
                <span className="font-mono text-[#a855f7] font-bold">
                  {Math.round(settings.minConfidence * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.9"
                step="0.05"
                value={settings.minConfidence}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, minConfidence: parseFloat(e.target.value) }))
                }
                className="w-full accent-[#7b39fc] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Visualization Toggles */}
            <div className="pt-2 border-t border-white/5 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Visual Overlays
              </span>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer py-1">
                <span>Mirror Camera</span>
                <input
                  type="checkbox"
                  checked={settings.mirrorCamera}
                  onChange={(e) => setSettings((s) => ({ ...s, mirrorCamera: e.target.checked }))}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer py-1">
                <span>Landmark Points</span>
                <input
                  type="checkbox"
                  checked={settings.showLandmarks}
                  onChange={(e) => setSettings((s) => ({ ...s, showLandmarks: e.target.checked }))}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer py-1">
                <span>Skeletal Connectors</span>
                <input
                  type="checkbox"
                  checked={settings.showConnectors}
                  onChange={(e) => setSettings((s) => ({ ...s, showConnectors: e.target.checked }))}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer py-1">
                <span>Bounding Boxes</span>
                <input
                  type="checkbox"
                  checked={settings.showBoundingBoxes}
                  onChange={(e) => setSettings((s) => ({ ...s, showBoundingBoxes: e.target.checked }))}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 4. DEDICATED PIPELINE FEATURE PANELS */}

      {/* 4a. Face Detector + Mood Detection */}
      {selectedTask === 'face_detector' && (
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#a855f7] font-bold mb-1">
                <Smile className="w-4 h-4" />
                <span>Live AI Mood Classification (Appendix D)</span>
              </div>
              <h2 className="text-xl font-bold text-white">
                Dual BlazeFace + Blendshapes Emotion Engine
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsCalibratingNeutral(true)}
                disabled={isCalibratingNeutral}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[#7b39fc]/50 bg-[#7b39fc]/10 text-purple-200 hover:bg-[#7b39fc]/20 transition flex items-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCalibratingNeutral ? 'animate-spin' : ''}`} />
                <span>{isCalibratingNeutral ? `Calibrating (${calibrationProgress}%)` : 'Calibrate Neutral (2s)'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left: Active Mood & Hinglish Suggestion */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs text-slate-400 font-semibold block mb-2">Detected Facial Mood</span>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{currentMood?.emoji || '😐'}</span>
                  <div>
                    <h3 className="text-2xl font-black text-white">
                      {currentMood?.mood || 'Neutral'}
                    </h3>
                    <p className="text-xs text-emerald-400 font-bold">
                      {Math.round((currentMood?.confidence || 0.85) * 100)}% Confidence
                    </p>
                  </div>
                </div>
              </div>

              {/* Hinglish Actionable Button */}
              {currentMood && (
                <div className="p-3.5 rounded-xl bg-[#7b39fc]/10 border border-[#7b39fc]/30 space-y-2">
                  <span className="text-[11px] text-[#c084fc] font-bold block uppercase tracking-wide">
                    Personalized Recommendation
                  </span>
                  <p className="text-xs text-white leading-relaxed font-medium">
                    {currentMood.suggestion}
                  </p>
                  {currentMood.suggestionActionTab && (
                    <button
                      onClick={() => onNavigate('extras', currentMood.suggestionActionTab)}
                      className="w-full mt-2 py-2 px-3 rounded-lg bg-[#7b39fc] hover:bg-[#6b25f5] text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <span>Open {currentMood.suggestionActionTab.toUpperCase()}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Center: Mood Breakdown Bars */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
              <span className="text-xs text-slate-400 font-semibold block mb-1">
                Emotion Probability Distribution
              </span>
              {(['Happy', 'Angry', 'Sad', 'Crying', 'Surprised', 'Neutral'] as const).map((m) => {
                const score = currentMood?.scores?.[m] || 0;
                return (
                  <div key={m} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{m}</span>
                      <span className="font-mono text-purple-300 font-bold">{Math.round(score * 100)}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, score * 100)}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          m === 'Happy'
                            ? 'bg-emerald-400'
                            : m === 'Angry'
                            ? 'bg-red-400'
                            : m === 'Surprised'
                            ? 'bg-amber-400'
                            : 'bg-[#a855f7]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: 60s Live Timeline Chart */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-400 font-semibold">60s Live Mood Timeline</span>
                  <span className="text-[10px] text-slate-500 font-mono">Real-time</span>
                </div>
                <canvas
                  ref={timelineCanvasRef}
                  width={300}
                  height={120}
                  className="w-full h-28 bg-black/40 rounded-xl border border-white/5"
                />
              </div>

              {/* Sensitivity Slider */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Detection Sensitivity</span>
                  <span className="font-mono text-white font-bold">{Math.round(moodSensitivity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.15"
                  max="0.65"
                  step="0.05"
                  value={moodSensitivity}
                  onChange={(e) => setMoodSensitivity(parseFloat(e.target.value))}
                  className="w-full accent-[#7b39fc] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4b. Face Landmarker (Mesh + Blendshapes) */}
      {selectedTask === 'face_landmarker' && (
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#a855f7] font-bold mb-1">
                <ScanFace className="w-4 h-4" />
                <span>478 3D Mesh Geometry &amp; Blendshapes</span>
              </div>
              <h2 className="text-xl font-bold text-white">Dense Facial Tessellation</h2>
            </div>

            {/* Mesh Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={meshToggles.meshPoints}
                  onChange={(e) => setMeshToggles((t) => ({ ...t, meshPoints: e.target.checked }))}
                  className="rounded accent-[#7b39fc]"
                />
                <span>Mesh Points</span>
              </label>

              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={meshToggles.contours}
                  onChange={(e) => setMeshToggles((t) => ({ ...t, contours: e.target.checked }))}
                  className="rounded accent-[#7b39fc]"
                />
                <span>Contours</span>
              </label>

              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={meshToggles.eyesIris}
                  onChange={(e) => setMeshToggles((t) => ({ ...t, eyesIris: e.target.checked }))}
                  className="rounded accent-[#7b39fc]"
                />
                <span>Eyes &amp; Iris</span>
              </label>

              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={meshToggles.lipsMouth}
                  onChange={(e) => setMeshToggles((t) => ({ ...t, lipsMouth: e.target.checked }))}
                  className="rounded accent-[#7b39fc]"
                />
                <span>Lips &amp; Mouth</span>
              </label>
            </div>
          </div>

          {/* Top 10 Blendshape Bars */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Top 10 Active Facial Action Units (Blendshapes)
            </h3>
            {blendshapesList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Face camera to activate blendshapes stream...</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {blendshapesList.map((shape) => (
                  <div key={shape.categoryName} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium truncate" title={shape.categoryName}>
                        {shape.categoryName.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="font-mono text-purple-300 font-bold">{Math.round((shape.score || 0) * 100)}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, (shape.score || 0) * 100)}%` }}
                        className="h-full bg-gradient-to-r from-[#7b39fc] to-[#a855f7] rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4c. Gesture Recognizer + Dictionary + Challenge Game */}
      {selectedTask === 'gesture_recognizer' && (
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#a855f7] font-bold mb-1">
                <ThumbsUp className="w-4 h-4" />
                <span>15+ Custom Signs &amp; Hand Rules (Appendix C)</span>
              </div>
              <h2 className="text-xl font-bold text-white">Gesture Intelligence Studio</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Visual FX Toggle */}
              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>Visual FX</span>
                <input
                  type="checkbox"
                  checked={gestureFxEnabled}
                  onChange={(e) => setGestureFxEnabled(e.target.checked)}
                  className="rounded accent-[#7b39fc]"
                />
              </label>

              {/* Sound FX Toggle */}
              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>FX Sound</span>
                <input
                  type="checkbox"
                  checked={gestureSoundEnabled}
                  onChange={(e) => setGestureSoundEnabled(e.target.checked)}
                  className="rounded accent-[#7b39fc]"
                />
              </label>

              {/* Family Friendly Toggle */}
              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>Family-Friendly Mode</span>
                <input
                  type="checkbox"
                  checked={familyFriendlyMode}
                  onChange={(e) => setFamilyFriendlyMode(e.target.checked)}
                  className="rounded accent-[#7b39fc]"
                />
              </label>

              {/* Dictionary Modal Button */}
              <button
                onClick={() => setIsDictionaryOpen(true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-white/10 bg-white/5 hover:bg-white/10 text-white flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#a855f7]" />
                <span>Dictionary</span>
              </button>

              {/* Mini-Game Trigger */}
              <button
                onClick={startGestureChallenge}
                className="btn-purple px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#7b39fc]/20"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Play 5s Challenge</span>
              </button>
            </div>
          </div>

          {/* Active Gesture & Challenge Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Active Gesture Display */}
            <div className={`p-5 rounded-2xl border transition-all ${
              currentGesture?.isRude && !familyFriendlyMode
                ? 'bg-red-950/40 border-red-500 animate-pulse'
                : 'bg-white/[0.03] border-white/5'
            }`}>
              <span className="text-xs text-slate-400 font-semibold block mb-2">Current Hand Sign</span>
              <div className="flex items-center gap-3">
                <span className="text-5xl">{currentGesture?.emoji || '✋'}</span>
                <div>
                  <h3 className={`text-2xl font-black ${
                    currentGesture?.isRude && !familyFriendlyMode ? 'text-red-400' : 'text-white'
                  }`}>
                    {familyFriendlyMode && currentGesture?.isRude ? 'Rude Sign 🚫 #@!$%' : (currentGesture?.gesture || 'No Gesture')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Confidence: <strong className="text-white">{Math.round((currentGesture?.confidence || 0) * 100)}%</strong>
                  </p>
                  {currentGesture?.isRude && (
                    <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/40 text-[11px] font-mono font-bold text-red-300">
                      <span>🤬</span>
                      <span>#@!$%</span>
                      <span>💢</span>
                      <span>💀</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Gesture Challenge Card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-semibold">5-Second Speed Match</span>
                <span className="font-mono text-xs font-bold text-[#a855f7]">Score: {challengeScore}</span>
              </div>

              {challengeTarget ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-white">
                      Show: <span className="text-yellow-400">{challengeTargetEmoji} {challengeTarget}</span>
                    </p>
                    <span className="font-mono text-xs text-red-400 font-bold bg-red-950/40 px-2 py-0.5 rounded-full border border-red-500/30">
                      {challengeTimeLeft}s
                    </span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(challengeTimeLeft / 5) * 100}%` }}
                      className="h-full bg-yellow-400 transition-all duration-1000"
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Test your reaction speed! Click 'Play 5s Challenge' to match the target hand sign before the timer runs out.
                </p>
              )}

              {challengeFeedback && (
                <p className="text-xs font-bold text-emerald-400 pt-1">{challengeFeedback}</p>
              )}
            </div>

            {/* Timestamped Gesture History */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2">
              <span className="text-xs text-slate-400 font-semibold block mb-1">
                Recent Sign Stream
              </span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {gestureHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No gestures recorded yet...</p>
                ) : (
                  gestureHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-white/[0.02] border border-white/5"
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{item.emoji}</span>
                        <strong className="text-slate-200">{item.gesture}</strong>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{item.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Interactive Gesture FX & Sound Gallery */}
          <div className="pt-4 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>Gesture Effects &amp; Sound Reactions (Click to Preview)</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Show any sign to the camera—including two-hand Heart 🫶 or I Love You 🤟, Thumbs Up 👍, Namaste 🙏, Peace ✌️, Rock On 🤘, and more—to trigger live visual bursts &amp; Web Audio sounds.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {GESTURE_EFFECT_CATALOG.map((item) => {
                const isActive = activeFxBanner?.text === item.bannerText;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      const cx = (canvasRef.current?.width || 640) * 0.5;
                      const cy = (canvasRef.current?.height || 480) * 0.48;
                      const meta = gestureEffects.trigger(
                        item.key,
                        cx,
                        cy,
                        gestureSoundEnabled,
                        familyFriendlyMode,
                        true
                      );
                      if (meta) {
                        setActiveFxBanner({ text: meta.bannerText, color: meta.color });
                        setTimeout(() => {
                          setActiveFxBanner((prev) => (prev?.text === meta.bannerText ? null : prev));
                        }, 2200);
                      }
                    }}
                    className={`p-2.5 rounded-2xl border text-left transition-all hover:scale-[1.03] active:scale-95 ${
                      isActive
                        ? 'bg-white/15 border-white/40 shadow-lg'
                        : 'bg-black/30 border-white/10 hover:bg-white/10'
                    }`}
                    style={
                      isActive
                        ? { boxShadow: `0 0 18px ${item.color}55`, borderColor: item.color }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xl leading-none">{item.emoji}</span>
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">{item.fxName}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4d. Hand Landmarker (21 Joints & Angles) */}
      {selectedTask === 'hand_landmarker' && (
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#a855f7] font-bold mb-1">
                <Hand className="w-4 h-4" />
                <span>21 3D Joint Kinematics &amp; Persistent Light Trails</span>
              </div>
              <h2 className="text-xl font-bold text-white">Hand Skeletal Analysis &amp; Air Trails</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Manual Trail Duration (1.0s - 5.0s, default 2.5s) */}
              <div className="flex items-center gap-2.5 bg-cyan-500/10 px-3 py-1.5 rounded-xl border border-cyan-500/30 text-xs">
                <span className="text-cyan-300 font-bold">Trail Duration:</span>
                <input
                  type="range"
                  min={1.0}
                  max={5.0}
                  step={0.5}
                  value={handTrailDurationSec}
                  onChange={(e) => setHandTrailDurationSec(parseFloat(e.target.value))}
                  className="w-24 accent-cyan-400 cursor-pointer"
                />
                <span className="font-mono font-bold text-white w-9 text-right">
                  {handTrailDurationSec.toFixed(1)}s
                </span>
              </div>

              {/* Fingertip Mode */}
              <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10 text-[11px] font-bold">
                <button
                  onClick={() => setHandTrailTipsMode('all')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    handTrailTipsMode === 'all' ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All 5 Tips
                </button>
                <button
                  onClick={() => setHandTrailTipsMode('index')}
                  className={`px-2.5 py-1 rounded-lg transition ${
                    handTrailTipsMode === 'index' ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Index Draw
                </button>
              </div>

              {/* Trail FX Style Pills */}
              <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/10 text-[11px] font-bold">
                {([
                  { id: 'neon', label: 'Neon Saber' },
                  { id: 'rainbow', label: 'Aurora' },
                  { id: 'sparks', label: 'Stardust' },
                  { id: 'plasma', label: 'Plasma' }
                ] as const).map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setHandTrailFxStyle(style.id)}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      handTrailFxStyle === style.id ? 'bg-[#7b39fc] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  handTrailPointsRef.current.clear();
                  handTrailSparksRef.current = [];
                }}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white transition"
              >
                Clear Trails
              </button>

              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                <input
                  type="checkbox"
                  checked={showJointIndices}
                  onChange={(e) => setShowJointIndices(e.target.checked)}
                  className="rounded accent-[#7b39fc]"
                />
                <span>Show Joint Numbers (0-20)</span>
              </label>
            </div>
          </div>

          {/* Finger Bend Angle Gauges */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Real-time Finger Bend Flexion Angles
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  { name: 'Thumb', val: handAngles.thumb },
                  { name: 'Index', val: handAngles.index },
                  { name: 'Middle', val: handAngles.middle },
                  { name: 'Ring', val: handAngles.ring },
                  { name: 'Pinky', val: handAngles.pinky }
                ] as const
              ).map((f) => (
                <div key={f.name} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 text-center space-y-1">
                  <span className="text-xs text-slate-400 font-semibold block">{f.name}</span>
                  <div className="text-2xl font-black text-purple-300 font-mono">{f.val}°</div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-2">
                    <div
                      style={{ width: `${Math.min(100, (f.val / 180) * 100)}%` }}
                      className="h-full bg-[#7b39fc] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4e. Object Detector (Common Objects + Team Face Recognition) */}
      {selectedTask === 'object_detector' && (
        <div className="p-6 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-md space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[#a855f7] font-bold mb-1">
                <Boxes className="w-4 h-4" />
                <span>Everyday Object Recognition + Team Face Identifier</span>
              </div>
              <h2 className="text-xl font-bold text-white">Live Detected Objects &amp; Named People</h2>
            </div>

            {/* Smart Toggles */}
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="text-xs text-slate-200 flex items-center gap-2 cursor-pointer bg-[#7b39fc]/15 hover:bg-[#7b39fc]/25 px-3 py-1.5 rounded-xl border border-[#7b39fc]/35 transition">
                <input
                  type="checkbox"
                  checked={recognizeTeamFaces}
                  onChange={(e) => setRecognizeTeamFaces(e.target.checked)}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold">Recognize People</span>
              </label>

              <label className="text-xs text-emerald-200 flex items-center gap-2 cursor-pointer bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/30 transition">
                <input
                  type="checkbox"
                  checked={announcePersonNames}
                  onChange={(e) => setAnnouncePersonNames(e.target.checked)}
                  className="rounded accent-emerald-500 w-4 h-4 cursor-pointer"
                />
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">Say Their Name</span>
              </label>

              <label className="text-xs text-cyan-200 flex items-center gap-2 cursor-pointer bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-1.5 rounded-xl border border-cyan-500/30 transition">
                <input
                  type="checkbox"
                  checked={enableCommonObjects}
                  onChange={(e) => setEnableCommonObjects(e.target.checked)}
                  className="rounded accent-cyan-400 w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold">Common Everyday Things</span>
              </label>

              <label className="text-xs text-slate-300 flex items-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition">
                <input
                  type="checkbox"
                  checked={ignorePersonBox}
                  onChange={(e) => setIgnorePersonBox(e.target.checked)}
                  className="rounded accent-[#7b39fc] w-4 h-4 cursor-pointer"
                />
                <span className="font-semibold text-purple-200">Hide Generic 'Person' Box</span>
              </label>
            </div>
          </div>

          {/* Live Named People Spotlight */}
          {recognizedTeamMatches.some((m) => m.isTeamMember) && (
            <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-bold text-emerald-300">Recognized On Camera:</span>
              {recognizedTeamMatches
                .filter((m) => m.isTeamMember)
                .map((m, idx) => (
                  <span
                    key={`${m.name}_${idx}`}
                    className="px-3 py-1 rounded-full text-xs font-extrabold text-white bg-black/60 border"
                    style={{ borderColor: m.color }}
                  >
                    ★ {m.name} ({Math.round(m.confidence * 100)}%)
                  </span>
                ))}
            </div>
          )}

          {/* Detected Objects Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {Object.keys(detectedObjectsMap).length === 0 ? (
              <p className="text-xs text-slate-500 italic col-span-full">
                Point camera at everyday items (phone, bottle, mug, pen, glasses, book, watch, laptop, headphones) or any team face...
              </p>
            ) : (
              Object.entries(detectedObjectsMap).map(([label, count]) => (
                <div
                  key={label}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-bold text-slate-200 truncate">{label}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#7b39fc] text-white font-mono text-xs font-bold shrink-0">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Live Common Everyday Things AI Tags */}
          {enableCommonObjects && commonItemTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-bold">Everyday Item Scanner:</span>
              {commonItemTags.map((t) => (
                <span
                  key={t.label}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold"
                >
                  {t.label} ({Math.round(t.score * 100)}%)
                </span>
              ))}
            </div>
          )}

          {/* Supported Common Everyday Items Guide */}
          <div className="p-4 rounded-2xl bg-black/35 border border-white/5 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Common Everyday Things Recognized
            </span>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_OBJECTS_HIGHLIGHT_LIST.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-0.5 rounded-full text-[11px] bg-white/[0.04] border border-white/10 text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Registered People (Photo Recognition + Instant Photo Tester) */}
          <div className="pt-2 border-t border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#c084fc]" />
                  <span>Enrolled People (Live Camera &amp; Photo Recognition)</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Shows their name and speaks it aloud when detected. Click any person photo or upload a picture to test offline recognition.
                </p>
              </div>

              <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-[#7b39fc]/25 hover:bg-[#7b39fc]/40 border border-[#7b39fc]/50 text-xs font-bold text-white flex items-center gap-1.5 w-fit transition">
                <Upload className="w-3.5 h-3.5 text-[#c084fc]" />
                <span>Upload Photo to Test</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      void runObjectPhotoCheck(url, file.name);
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {TEAM_MEMBERS.map((member) => (
                <div
                  key={member.id}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3.5 hover:border-[#7b39fc]/50 transition"
                >
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/15 shrink-0 bg-black">
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className={`w-full h-full ${member.avatarObjectClass}`}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-sm font-extrabold text-white truncate">{member.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{member.role}</div>
                    <button
                      onClick={() => void runObjectPhotoCheck(member.photoUrl, member.name)}
                      disabled={isPhotoTesting}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#7b39fc] text-[10px] font-bold text-white transition"
                    >
                      {isPhotoTesting && photoTestTitle === member.name ? 'Scanning...' : 'Identify Photo'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Annotated Photo Verification Preview */}
            {(photoTestTitle || isPhotoTesting) && (
              <div className="p-4 rounded-2xl bg-black/55 border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-purple-200">
                    Photo Recognition Output: <strong className="text-white">{photoTestTitle}</strong>
                  </span>
                  {photoTestSummary && (
                    <div className="flex flex-wrap gap-1.5">
                      {photoTestSummary.faces.map((f, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white border"
                          style={{ borderColor: f.color, backgroundColor: `${f.color}25` }}
                        >
                          {f.name} ({Math.round(f.confidence * 100)}%)
                        </span>
                      ))}
                      {photoTestSummary.objects.map((o) => (
                        <span
                          key={o}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-slate-200"
                        >
                          {o}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <canvas
                  ref={photoTestCanvasRef}
                  className="max-h-72 mx-auto rounded-xl border border-white/10 bg-black"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gesture Dictionary Modal */}
      {isDictionaryOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#100b1e] border border-white/10 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Gesture Dictionary</h3>
                <p className="text-xs text-slate-400">Supported sign classifications &amp; hand poses</p>
              </div>
              <button
                onClick={() => setIsDictionaryOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-white/5 text-slate-300 hover:text-white text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              {GESTURE_DICTIONARY.map((g) => (
                <div
                  key={g.id}
                  className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-start gap-4"
                >
                  <span className="text-3xl shrink-0">{g.emoji}</span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{g.name}</h4>
                      <span className="text-[10px] font-bold text-[#a855f7] bg-[#7b39fc]/10 px-2 py-0.5 rounded-full border border-[#7b39fc]/20">
                        {g.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{g.description}</p>
                    <p className="text-[11px] text-slate-400">
                      <strong className="text-slate-300">How to make:</strong> {g.howToMake}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
