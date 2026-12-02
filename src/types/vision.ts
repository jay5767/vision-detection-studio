export type VisionTaskId =
  | 'face_detector'
  | 'face_landmarker'
  | 'gesture_recognizer'
  | 'hand_landmarker'
  | 'object_detector'
  | 'pose_landmarker'; // Used internally for fitness live coach

export interface TaskDefinition {
  id: VisionTaskId;
  name: string;
  shortDesc: string;
  badge: string;
  color: string;
  iconName: string;
  modelFilename: string;
  remoteModelUrl: string;
  defaultConfidence: number;
  maxResults: number;
  capabilities: string[];
}

export interface VisionSettings {
  minConfidence: number;
  maxDetections: number;
  delegate: 'GPU' | 'CPU';
  mirrorCamera: boolean;
  showLandmarks: boolean;
  showConnectors: boolean;
  showBoundingBoxes: boolean;
  showLabels: boolean;
  showScores: boolean;
  showBlendshapes: boolean;
  showAngles: boolean;
}

export interface MetricStats {
  fps: number;
  latencyMs: number;
  detectionsCount: number;
  lastUpdated: number;
}

export interface CategoryResult {
  categoryName: string;
  displayName?: string;
  score: number;
  index: number;
}

export interface BlendshapeData {
  categoryName: string;
  score: number;
  displayName?: string;
}

export interface NormalizedLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

export interface BoundingBox {
  originX: number;
  originY: number;
  width: number;
  height: number;
  angle?: number;
}

export type MoodType = 'Happy' | 'Angry' | 'Sad' | 'Crying' | 'Surprised' | 'Neutral';

export interface MoodEstimate {
  mood: MoodType;
  emoji: string;
  confidence: number;
  scores: Record<MoodType, number>;
  suggestion: string;
  suggestionActionTab?: 'pranayama' | 'dance' | 'yoga' | 'routine';
}
