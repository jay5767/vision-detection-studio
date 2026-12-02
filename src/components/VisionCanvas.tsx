import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Maximize,
  Download,
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
  AlertCircle,
  Activity,
  Zap
} from 'lucide-react';
import { VisionTaskId, VisionSettings, MetricStats } from '../types/vision';
import { mediapipeService } from '../services/mediapipeService';
import {
  drawFaceDetectorResults,
  drawFaceLandmarkerResults,
  drawHandResults,
  drawPoseResults,
  drawHolisticResults,
  drawObjectDetectorResults
} from '../utils/drawingUtils';

interface VisionCanvasProps {
  taskId: VisionTaskId;
  settings: VisionSettings;
  onDetectionUpdate: (data: any) => void;
  onMetricsUpdate: (stats: MetricStats) => void;
  onOpenSampleModal: () => void;
  customImageUrl: string | null;
  onClearCustomImage: () => void;
  isLoadingModel: boolean;
  setIsLoadingModel: (loading: boolean) => void;
}

export const VisionCanvas: React.FC<VisionCanvasProps> = ({
  taskId,
  settings,
  onDetectionUpdate,
  onMetricsUpdate,
  onOpenSampleModal,
  customImageUrl,
  onClearCustomImage,
  isLoadingModel,
  setIsLoadingModel
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');

  const [hudFps, setHudFps] = useState<number>(0);
  const [hudLatency, setHudLatency] = useState<number>(0);

  const activeDetectorRef = useRef<any>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const frameCountRef = useRef<number>(0);
  const lastFpsTimeRef = useRef<number>(performance.now());

  // Enumerate cameras
  useEffect(() => {
    navigator.mediaDevices?.enumerateDevices().then((devices) => {
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      setAvailableCameras(videoInputs);
      if (videoInputs.length > 0 && !selectedCameraId) {
        setSelectedCameraId(videoInputs[0].deviceId);
      }
    }).catch(console.warn);
  }, []);

  // Initialize or re-create detector when task or settings change
  useEffect(() => {
    let isCancelled = false;
    const mode = customImageUrl ? 'IMAGE' : 'VIDEO';

    const load = async () => {
      setIsLoadingModel(true);
      try {
        const detector = await mediapipeService.getDetector(taskId, mode, settings);
        if (!isCancelled) {
          activeDetectorRef.current = detector;
          setIsLoadingModel(false);
          if (customImageUrl && imageRef.current) {
            runImageInference();
          }
        }
      } catch (err: any) {
        console.error('Failed to load detector:', err);
        if (!isCancelled) {
          setCameraError(`Model loading error: ${err.message || 'Check connection'}`);
          setIsLoadingModel(false);
        }
      }
    };

    load();

    return () => {
      isCancelled = true;
    };
  }, [taskId, settings.delegate, settings.minConfidence, settings.maxDetections, customImageUrl]);

  // Start webcam
  const startCamera = useCallback(async () => {
    if (customImageUrl) return;

    try {
      setCameraError(null);
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: selectedCameraId ? { exact: selectedCameraId } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera access denied by browser. Please allow camera permissions.'
          : 'Unable to start camera. You can test using sample images below.'
      );
      setIsCameraActive(false);
    }
  }, [customImageUrl, selectedCameraId]);

  // Stop webcam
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

  // Manage webcam stream lifecycle
  useEffect(() => {
    if (!customImageUrl && isCameraActive) {
      startCamera();
    } else if (customImageUrl) {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [customImageUrl, selectedCameraId]);

  // Render loop for live video
  useEffect(() => {
    if (customImageUrl) return;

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
            const startTime = performance.now();
            let result: any = null;

            try {
              result = mediapipeService.detectVideoFrame(detector, taskId, video, startTime);
            } catch (err) {
              // ignore
            }

            const latency = performance.now() - startTime;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            ctx.save();
            if (settings.mirrorCamera) {
              ctx.translate(canvas.width, 0);
              ctx.scale(-1, 1);
            }

            let detectionsCount = 0;
            if (result) {
              switch (taskId as string) {
                case 'face_detector':
                  drawFaceDetectorResults(ctx, result.detections, canvas.width, canvas.height, settings);
                  detectionsCount = result.detections?.length || 0;
                  break;

                case 'face_landmarker':
                  drawFaceLandmarkerResults(ctx, result.faceLandmarks, canvas.width, canvas.height, settings);
                  detectionsCount = result.faceLandmarks?.length || 0;
                  break;

                case 'gesture_recognizer':
                  drawHandResults(
                    ctx,
                    result.landmarks,
                    result.handedness,
                    result.gestures,
                    canvas.width,
                    canvas.height,
                    settings
                  );
                  detectionsCount = result.landmarks?.length || 0;
                  break;

                case 'hand_landmarker':
                  drawHandResults(
                    ctx,
                    result.landmarks,
                    result.handedness,
                    [],
                    canvas.width,
                    canvas.height,
                    settings
                  );
                  detectionsCount = result.landmarks?.length || 0;
                  break;

                case 'holistic_landmarker':
                  drawHolisticResults(ctx, result, canvas.width, canvas.height, settings);
                  detectionsCount = (result.poseLandmarks ? 1 : 0) + (result.faceLandmarks ? 1 : 0);
                  break;

                case 'object_detector':
                  drawObjectDetectorResults(ctx, result.detections, canvas.width, canvas.height, settings);
                  detectionsCount = result.detections?.length || 0;
                  break;

                case 'pose_landmarker':
                  drawPoseResults(ctx, result.landmarks, canvas.width, canvas.height, settings);
                  detectionsCount = result.landmarks?.length || 0;
                  break;

                case 'image_classifier':
                  detectionsCount = result.classifications?.[0]?.categories?.length || 0;
                  break;
              }

              onDetectionUpdate(result);
            }

            ctx.restore();

            frameCountRef.current++;
            const now = performance.now();
            if (now - lastFpsTimeRef.current >= 500) {
              const currentFps = (frameCountRef.current * 1000) / (now - lastFpsTimeRef.current);
              frameCountRef.current = 0;
              lastFpsTimeRef.current = now;

              const roundedFps = Math.round(currentFps);
              const roundedLat = Math.round(latency);
              setHudFps(roundedFps);
              setHudLatency(roundedLat);

              onMetricsUpdate({
                fps: roundedFps,
                latencyMs: roundedLat,
                detectionsCount,
                lastUpdated: now
              });
            }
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
  }, [taskId, settings, customImageUrl]);

  // Run image inference
  const runImageInference = useCallback(() => {
    const img = imageRef.current;
    const canvas = canvasRef.current;
    const detector = activeDetectorRef.current;

    if (!img || !canvas || !detector || !img.complete) return;

    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startTime = performance.now();
    let result: any = null;

    try {
      result = mediapipeService.detectImage(detector, taskId, img);
    } catch (e) {
      console.error('Image inference error:', e);
    }

    const latency = performance.now() - startTime;
    let detectionsCount = 0;

    if (result) {
      switch (taskId as string) {
        case 'face_detector':
          drawFaceDetectorResults(ctx, result.detections, canvas.width, canvas.height, settings);
          detectionsCount = result.detections?.length || 0;
          break;

        case 'face_landmarker':
          drawFaceLandmarkerResults(ctx, result.faceLandmarks, canvas.width, canvas.height, settings);
          detectionsCount = result.faceLandmarks?.length || 0;
          break;

        case 'gesture_recognizer':
          drawHandResults(ctx, result.landmarks, result.handedness, result.gestures, canvas.width, canvas.height, settings);
          detectionsCount = result.landmarks?.length || 0;
          break;

        case 'hand_landmarker':
          drawHandResults(ctx, result.landmarks, result.handedness, [], canvas.width, canvas.height, settings);
          detectionsCount = result.landmarks?.length || 0;
          break;

        case 'holistic_landmarker':
          drawHolisticResults(ctx, result, canvas.width, canvas.height, settings);
          detectionsCount = (result.poseLandmarks ? 1 : 0) + (result.faceLandmarks ? 1 : 0);
          break;

        case 'object_detector':
          drawObjectDetectorResults(ctx, result.detections, canvas.width, canvas.height, settings);
          detectionsCount = result.detections?.length || 0;
          break;

        case 'pose_landmarker':
          drawPoseResults(ctx, result.landmarks, canvas.width, canvas.height, settings);
          detectionsCount = result.landmarks?.length || 0;
          break;

        case 'image_classifier':
          detectionsCount = result.classifications?.[0]?.categories?.length || 0;
          break;
      }

      onDetectionUpdate(result);
    }

    onMetricsUpdate({
      fps: 0,
      latencyMs: Math.round(latency),
      detectionsCount,
      lastUpdated: Date.now()
    });
  }, [taskId, settings]);

  // Snapshot
  const captureSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    if (customImageUrl && imageRef.current) {
      ctx.drawImage(imageRef.current, 0, 0, exportCanvas.width, exportCanvas.height);
    } else if (videoRef.current) {
      if (settings.mirrorCamera) {
        ctx.translate(exportCanvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoRef.current, 0, 0, exportCanvas.width, exportCanvas.height);
      if (settings.mirrorCamera) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }

    ctx.drawImage(canvas, 0, 0);

    const a = document.createElement('a');
    a.href = exportCanvas.toDataURL('image/png');
    a.download = `omnivision-${taskId}-${Date.now()}.png`;
    a.click();
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1.5px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7)'
      }}
      className="relative w-full aspect-video overflow-hidden flex items-center justify-center group"
    >
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />

      {/* Top Floating HUD: Real-time Stats Pill */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.65)',
            border: '1px solid rgba(123, 57, 252, 0.3)',
            backdropFilter: 'blur(12px)',
            fontFamily: "'Manrope', sans-serif"
          }}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white shadow-lg"
        >
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">FPS:</span>
            <span className="text-white font-bold">{isCameraActive ? hudFps : 0}</span>
          </span>
          <span className="text-white/20">|</span>
          <span className="flex items-center gap-1.5">
            <span className="text-slate-300">Latency:</span>
            <span className="text-[#c084fc] font-bold">{isCameraActive ? `${hudLatency}ms` : '--'}</span>
          </span>
        </div>
      </div>

      {/* Camera Error Message */}
      {cameraError && !customImageUrl && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/90 backdrop-blur-md">
          <AlertCircle className="w-10 h-10 text-rose-500 mb-3 animate-bounce" />
          <h3
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-base font-bold text-white mb-1"
          >
            Camera Stream Notice
          </h3>
          <p
            style={{ fontFamily: "'Manrope', sans-serif" }}
            className="text-xs text-slate-300 max-w-md mb-5 leading-relaxed"
          >
            {cameraError}
          </p>
          <div className="flex gap-3">
            <button
              onClick={startCamera}
              className="btn-purple px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Retry Camera
            </button>
            <button
              onClick={onOpenSampleModal}
              className="btn-dark-purple px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/10"
            >
              <ImageIcon className="w-4 h-4 text-purple-300" /> Use Test Image
            </button>
          </div>
        </div>
      )}

      {/* Live Video Element */}
      {!customImageUrl && (
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className={`absolute inset-0 w-full h-full object-contain ${
            settings.mirrorCamera ? 'scale-x-[-1]' : ''
          }`}
        />
      )}

      {/* Static Image Element */}
      {customImageUrl && (
        <img
          ref={imageRef}
          src={customImageUrl}
          alt="Test Subject"
          crossOrigin="anonymous"
          onLoad={runImageInference}
          className="absolute inset-0 w-full h-full object-contain"
        />
      )}

      {/* Detection Canvas Overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10"
      />

      {/* Model Loading Spinner */}
      {isLoadingModel && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 backdrop-blur-md">
          <div className="relative w-14 h-14 mb-3">
            <div className="absolute inset-0 rounded-full border-2 border-[#7b39fc]/20" />
            <div className="absolute inset-0 rounded-full border-2 border-[#7b39fc] border-t-transparent animate-spin" />
            <Sparkles className="absolute inset-0 m-auto w-5 h-5 text-[#a855f7] animate-pulse" />
          </div>
          <span
            style={{ fontFamily: "'Inter', sans-serif" }}
            className="text-xs font-bold text-white tracking-wide"
          >
            Loading MediaPipe Neural Weights...
          </span>
          <span
            style={{ fontFamily: "'Manrope', sans-serif" }}
            className="text-[11px] text-slate-400 mt-1"
          >
            Compiling WebAssembly &amp; GPU Pipeline
          </span>
        </div>
      )}

      {/* Bottom Floating Control Bar (Styled exactly like Hero CTA Buttons) */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-auto">
        {/* Left: Camera / Test Image Switcher */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(16px)'
          }}
          className="flex items-center gap-2 p-1.5 rounded-xl shadow-xl"
        >
          {customImageUrl ? (
            <div className="flex items-center gap-2 px-2.5 py-1">
              <span
                style={{ fontFamily: "'Manrope', sans-serif" }}
                className="text-xs text-purple-200 font-semibold"
              >
                Test Image Active
              </span>
              <button
                onClick={onClearCustomImage}
                style={{ fontFamily: "'Manrope', sans-serif" }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2b2344] hover:bg-[#372d57] text-white border border-white/10 transition"
              >
                Switch to Webcam
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={isCameraActive ? stopCamera : startCamera}
                style={{
                  backgroundColor: isCameraActive ? '#2b2344' : '#7b39fc',
                  fontFamily: "'Cabin', sans-serif"
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition flex items-center gap-1.5 shadow-md hover:brightness-110 active:scale-95"
                title={isCameraActive ? 'Pause Camera' : 'Start Camera'}
              >
                {isCameraActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
                <span>{isCameraActive ? 'Pause Stream' : 'Start Stream'}</span>
              </button>

              {availableCameras.length > 1 && (
                <select
                  value={selectedCameraId}
                  onChange={(e) => setSelectedCameraId(e.target.value)}
                  style={{ fontFamily: "'Manrope', sans-serif" }}
                  className="bg-black/60 border border-white/15 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#7b39fc]"
                >
                  {availableCameras.map((cam, i) => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                      {cam.label || `Camera ${i + 1}`}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}
        </div>

        {/* Right: Actions (Snapshot, Test Image, Fullscreen) */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(16px)'
          }}
          className="flex items-center gap-2 p-1.5 rounded-xl shadow-xl"
        >
          <button
            onClick={captureSnapshot}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Download snapshot with detections"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenSampleModal}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Load sample image or upload photo"
          >
            <ImageIcon className="w-4 h-4 text-purple-400" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            title="Fullscreen Mode"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
