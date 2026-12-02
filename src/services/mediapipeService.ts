import {
  FilesetResolver,
  FaceDetector,
  FaceLandmarker,
  GestureRecognizer,
  HandLandmarker,
  ImageClassifier,
  ObjectDetector,
  PoseLandmarker
} from '@mediapipe/tasks-vision';
import { VisionTaskId, VisionSettings } from '../types/vision';
import { VISION_TASKS, POSE_TASK_DEFINITION } from './taskDefinitions';

class MediaPipeService {
  private visionResolver: any = null;
  private currentDetector: any = null;
  private currentTaskId: VisionTaskId | null = null;
  private currentMode: 'VIDEO' | 'IMAGE' = 'VIDEO';
  private currentSettingsKey: string = '';

  // Secondary detector (e.g. FaceLandmarker running alongside FaceDetector for Mood)
  private secondaryDetector: any = null;
  private objectImageClassifier: any = null;
  private objectImageModeClassifier: any = null;
  private objectDetectorImage: any = null;
  private recognitionFaceVideo: any = null;
  private recognitionFaceImage: any = null;

  // Monotonic integer timestamps per detector instance (prevents MediaPipe packet timestamp errors)
  private lastTimestamps: WeakMap<object, number> = new WeakMap();
  public activeDelegate: 'GPU' | 'CPU' = 'GPU';

  public getSafeTimestamp(detector: any, rawTimestamp: number): number {
    const rounded = Math.floor(rawTimestamp);
    const prev = this.lastTimestamps.get(detector) || 0;
    const next = rounded > prev ? rounded : prev + 1;
    this.lastTimestamps.set(detector, next);
    return next;
  }

  private async createWithFallback<T>(
    preferredDelegate: 'GPU' | 'CPU',
    factory: (delegate: 'GPU' | 'CPU') => Promise<T>
  ): Promise<T> {
    try {
      const instance = await factory(preferredDelegate);
      this.activeDelegate = preferredDelegate;
      return instance;
    } catch (err) {
      if (preferredDelegate === 'GPU') {
        console.warn('MediaPipe GPU delegate failed, falling back to CPU delegate:', err);
        const cpuInstance = await factory('CPU');
        this.activeDelegate = 'CPU';
        return cpuInstance;
      }
      throw err;
    }
  }

  public async getResolver(): Promise<any> {
    if (this.visionResolver) return this.visionResolver;

    try {
      this.visionResolver = await FilesetResolver.forVisionTasks('/wasm');
      return this.visionResolver;
    } catch (e) {
      console.warn('Local wasm resolver failed, falling back to CDN:', e);
      this.visionResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
      );
      return this.visionResolver;
    }
  }

  private async getModelPath(taskDef: any): Promise<string> {
    return `/models/${taskDef.modelFilename}`;
  }

  public async getDetector(
    taskId: VisionTaskId,
    mode: 'VIDEO' | 'IMAGE',
    settings: VisionSettings
  ): Promise<any> {
    const settingsKey = `${taskId}_${mode}_${settings.delegate}_${settings.minConfidence}_${settings.maxDetections}`;

    if (
      this.currentDetector &&
      this.currentTaskId === taskId &&
      this.currentMode === mode &&
      this.currentSettingsKey === settingsKey
    ) {
      return this.currentDetector;
    }

    if (this.currentDetector && typeof this.currentDetector.close === 'function') {
      try {
        this.currentDetector.close();
      } catch (err) {
        console.warn('Error closing previous detector:', err);
      }
      this.currentDetector = null;
    }

    // Close secondary face mood detector when switching away from face_detector
    if (taskId !== 'face_detector' && this.secondaryDetector && typeof this.secondaryDetector.close === 'function') {
      try {
        this.secondaryDetector.close();
      } catch (err) {
        console.warn('Error closing secondary detector:', err);
      }
      this.secondaryDetector = null;
    }

    const vision = await this.getResolver();
    const taskDef = taskId === 'pose_landmarker'
      ? POSE_TASK_DEFINITION
      : VISION_TASKS.find((t) => t.id === taskId);

    if (!taskDef) throw new Error(`Unknown task id: ${taskId}`);

    const modelAssetPath = await this.getModelPath(taskDef);

    const detector = await this.createWithFallback(settings.delegate, async (delegate) => {
      const baseOptions = {
        modelAssetPath,
        delegate
      };

      switch (taskId) {
        case 'face_detector':
          return await FaceDetector.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            minDetectionConfidence: settings.minConfidence
          });

        case 'face_landmarker':
          return await FaceLandmarker.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            numFaces: settings.maxDetections,
            minFaceDetectionConfidence: settings.minConfidence,
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: false
          });

        case 'gesture_recognizer':
          return await GestureRecognizer.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            numHands: settings.maxDetections,
            minHandDetectionConfidence: settings.minConfidence
          });

        case 'hand_landmarker':
          return await HandLandmarker.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            numHands: settings.maxDetections,
            minHandDetectionConfidence: settings.minConfidence
          });

        case 'object_detector':
          return await ObjectDetector.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            scoreThreshold: Math.min(settings.minConfidence, 0.34),
            maxResults: Math.max(settings.maxDetections, 10)
          });

        case 'pose_landmarker':
          return await PoseLandmarker.createFromOptions(vision, {
            baseOptions,
            runningMode: mode,
            numPoses: settings.maxDetections,
            minPoseDetectionConfidence: settings.minConfidence
          });

        default:
          throw new Error(`Unsupported task: ${taskId}`);
      }
    });

    this.currentDetector = detector;
    this.currentTaskId = taskId;
    this.currentMode = mode;
    this.currentSettingsKey = settingsKey;

    return detector;
  }

  public getCurrentDetector() {
    return this.currentDetector;
  }

  public getSecondaryDetector() {
    return this.secondaryDetector;
  }

  // Get FaceLandmarker explicitly for mood estimation when FaceDetector is active
  public async getFaceLandmarkerForMood(settings: VisionSettings): Promise<any> {
    if (this.secondaryDetector) return this.secondaryDetector;
    const vision = await this.getResolver();
    const taskDef = VISION_TASKS.find((t) => t.id === 'face_landmarker')!;
    const modelAssetPath = await this.getModelPath(taskDef);

    this.secondaryDetector = await this.createWithFallback(settings.delegate, async (delegate) => {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate },
        runningMode: 'VIDEO',
        numFaces: 2,
        minFaceDetectionConfidence: 0.4,
        outputFaceBlendshapes: true
      });
    });
    return this.secondaryDetector;
  }

  public async getFaceLandmarkerForRecognition(mode: 'VIDEO' | 'IMAGE', delegate: 'GPU' | 'CPU' = 'GPU'): Promise<any> {
    if (mode === 'VIDEO' && this.recognitionFaceVideo) return this.recognitionFaceVideo;
    if (mode === 'IMAGE' && this.recognitionFaceImage) return this.recognitionFaceImage;

    const vision = await this.getResolver();
    const taskDef = VISION_TASKS.find((t) => t.id === 'face_landmarker')!;
    const modelAssetPath = await this.getModelPath(taskDef);

    const instance = await this.createWithFallback(delegate, async (chosen) => {
      return await FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: chosen },
        runningMode: mode,
        numFaces: mode === 'IMAGE' ? 6 : 3,
        minFaceDetectionConfidence: 0.42,
        outputFaceBlendshapes: false
      });
    });

    if (mode === 'VIDEO') this.recognitionFaceVideo = instance;
    else this.recognitionFaceImage = instance;
    return instance;
  }

  public async getObjectDetectorForImage(settings: VisionSettings): Promise<any> {
    if (this.objectDetectorImage) return this.objectDetectorImage;
    const vision = await this.getResolver();
    const taskDef = VISION_TASKS.find((t) => t.id === 'object_detector')!;
    const modelAssetPath = await this.getModelPath(taskDef);

    this.objectDetectorImage = await this.createWithFallback(settings.delegate, async (chosen) => {
      return await ObjectDetector.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: chosen },
        runningMode: 'IMAGE',
        scoreThreshold: Math.min(settings.minConfidence, 0.34),
        maxResults: Math.max(settings.maxDetections, 10)
      });
    });
    return this.objectDetectorImage;
  }

  public async getCommonObjectClassifier(mode: 'VIDEO' | 'IMAGE', delegate: 'GPU' | 'CPU' = 'GPU'): Promise<any> {
    if (mode === 'VIDEO' && this.objectImageClassifier) return this.objectImageClassifier;
    if (mode === 'IMAGE' && this.objectImageModeClassifier) return this.objectImageModeClassifier;

    const vision = await this.getResolver();
    const instance = await this.createWithFallback(delegate, async (chosen) => {
      return await ImageClassifier.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: '/models/efficientnet_lite0.tflite',
          delegate: chosen
        },
        runningMode: mode,
        maxResults: 4,
        scoreThreshold: 0.2
      });
    });

    if (mode === 'VIDEO') this.objectImageClassifier = instance;
    else this.objectImageModeClassifier = instance;
    return instance;
  }

  // Dedicated HandLandmarker for Air Chords / Music (supports 2-hand playing)
  public async createHandLandmarkerForVideo(delegate: 'GPU' | 'CPU' = 'GPU', numHands: number = 2): Promise<any> {
    const vision = await this.getResolver();
    const taskDef = VISION_TASKS.find((t) => t.id === 'hand_landmarker')!;
    const modelAssetPath = await this.getModelPath(taskDef);

    return await this.createWithFallback(delegate, async (chosenDelegate) => {
      return await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: chosenDelegate },
        runningMode: 'VIDEO',
        numHands,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });
    });
  }

  // Dedicated PoseLandmarker for Yoga / Fitness
  public async createPoseLandmarkerForVideo(delegate: 'GPU' | 'CPU' = 'GPU'): Promise<any> {
    const vision = await this.getResolver();
    const modelAssetPath = await this.getModelPath(POSE_TASK_DEFINITION);

    return await this.createWithFallback(delegate, async (chosenDelegate) => {
      return await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: chosenDelegate },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.5
      });
    });
  }

  public safeDetectForVideo(detector: any, video: HTMLVideoElement, rawTimestamp: number): any {
    if (!detector || !video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    const ts = this.getSafeTimestamp(detector, rawTimestamp);
    return detector.detectForVideo(video, ts);
  }

  public detectVideoFrame(
    detector: any,
    taskId: VisionTaskId,
    video: HTMLVideoElement,
    timestamp: number
  ): any {
    if (!detector || !video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    const safeTs = this.getSafeTimestamp(detector, timestamp);

    switch (taskId) {
      case 'face_detector':
        return detector.detectForVideo(video, safeTs);
      case 'face_landmarker':
        return detector.detectForVideo(video, safeTs);
      case 'gesture_recognizer':
        return detector.recognizeForVideo(video, safeTs);
      case 'hand_landmarker':
        return detector.detectForVideo(video, safeTs);
      case 'object_detector':
        return detector.detectForVideo(video, safeTs);
      case 'pose_landmarker':
        return detector.detectForVideo(video, safeTs);
      default:
        return null;
    }
  }

  public detectImage(
    detector: any,
    taskId: VisionTaskId,
    imageElement: HTMLImageElement | HTMLCanvasElement
  ): any {
    if (!detector) return null;

    switch (taskId) {
      case 'face_detector':
        return detector.detect(imageElement);
      case 'face_landmarker':
        return detector.detect(imageElement);
      case 'gesture_recognizer':
        return detector.recognize(imageElement);
      case 'hand_landmarker':
        return detector.detect(imageElement);
      case 'object_detector':
        return detector.detect(imageElement);
      case 'pose_landmarker':
        return detector.detect(imageElement);
      default:
        return null;
    }
  }

  public reset() {
    if (this.currentDetector && typeof this.currentDetector.close === 'function') {
      try {
        this.currentDetector.close();
      } catch (e) {
        console.warn(e);
      }
    }
    if (this.secondaryDetector && typeof this.secondaryDetector.close === 'function') {
      try {
        this.secondaryDetector.close();
      } catch (e) {
        console.warn(e);
      }
    }
    this.currentDetector = null;
    this.secondaryDetector = null;
    this.currentTaskId = null;
  }
}

export const mediapipeService = new MediaPipeService();
