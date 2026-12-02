import { TaskDefinition } from '../types/vision';

export const VISION_TASKS: TaskDefinition[] = [
  {
    id: 'face_detector',
    name: 'Face Detector',
    shortDesc: 'Ultra-fast face bounding boxes with 6 key landmarks and live AI Mood detection',
    badge: 'BlazeFace',
    color: '#06b6d4',
    iconName: 'ScanFace',
    modelFilename: 'blaze_face_short_range.tflite',
    remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
    defaultConfidence: 0.5,
    maxResults: 2,
    capabilities: ['Face Bounding Boxes', 'Mood Estimation', 'Facial Keypoints', 'Dual Face Tracking']
  },
  {
    id: 'face_landmarker',
    name: 'Face Landmarker',
    shortDesc: 'Dense 478 3D landmark mesh with 52 real-time facial blendshapes and iris tracking',
    badge: 'Mesh + Blendshapes',
    color: '#8b5cf6',
    iconName: 'Smile',
    modelFilename: 'face_landmarker.task',
    remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    defaultConfidence: 0.5,
    maxResults: 2,
    capabilities: ['478 3D Landmarks', '52 Blendshapes', 'Iris Geometry', 'Mesh Toggles']
  },
  {
    id: 'gesture_recognizer',
    name: 'Gesture Recognizer',
    shortDesc: '15+ custom hand signs with dictionary, challenge game, and live gesture logs',
    badge: 'Sign & Gestures',
    color: '#ec4899',
    iconName: 'ThumbsUp',
    modelFilename: 'gesture_recognizer.task',
    remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
    defaultConfidence: 0.5,
    maxResults: 2,
    capabilities: ['15+ Sign Classifications', 'Gesture Dictionary', 'Challenge Game', 'Live History Log']
  },
  {
    id: 'hand_landmarker',
    name: 'Hand Landmarker',
    shortDesc: '21 high-precision 3D hand joints with bone connectivity, handedness, and finger angles',
    badge: '21 3D Joints',
    color: '#3b82f6',
    iconName: 'Hand',
    modelFilename: 'hand_landmarker.task',
    remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    defaultConfidence: 0.5,
    maxResults: 2,
    capabilities: ['21 3D Joints', 'Finger Bend Angles', 'Dual Hand Tracking', 'Joint Index Labels']
  },
  {
    id: 'object_detector',
    name: 'Object Detector',
    shortDesc: 'Locates and identifies multiple everyday objects with real-time counters and filters',
    badge: 'EfficientDet',
    color: '#ef4444',
    iconName: 'Boxes',
    modelFilename: 'efficientdet_lite0.tflite',
    remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float32/1/efficientdet_lite0.tflite',
    defaultConfidence: 0.45,
    maxResults: 8,
    capabilities: ['COCO 80+ Classes', 'Bounding Boxes', 'Real-time Object Counts', 'Multi-Class Filtering']
  }
];

// Pose landmarker definition used internally for the fitness coach
export const POSE_TASK_DEFINITION: TaskDefinition = {
  id: 'pose_landmarker',
  name: 'Pose Kinematics',
  shortDesc: 'Internal 33-point skeletal pose tracking for fitness rep counting',
  badge: 'BlazePose',
  color: '#7b39fc',
  iconName: 'Activity',
  modelFilename: 'pose_landmarker_lite.task',
  remoteModelUrl: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  defaultConfidence: 0.5,
  maxResults: 1,
  capabilities: ['33 Body Keypoints', 'Rep Counting', 'Kinematic Angles']
};
