# OmniVision AI — MediaPipe Multi-Task Vision Studio

A high-performance, edge-accelerated computer vision web application powered by **Google MediaPipe Tasks Vision (`@mediapipe/tasks-vision`)**, React 18, TypeScript, and Tailwind CSS.

---

## 🚀 8 Detection Capabilities Included

| # | Task | Architecture & Model | Capabilities |
|---|---|---|---|
| **1** | **Face Detector** | `blaze_face_short_range.tflite` | Real-time face bounding boxes, confidence %, and 6 facial keypoints (eyes, nose, mouth, ears). |
| **2** | **Face Landmarker** | `face_landmarker.task` | Dense 478 3D landmark mesh, iris tracking, and 52 real-time FACS facial blendshapes. |
| **3** | **Gesture Recognizer** | `gesture_recognizer.task` | Recognizes hand gestures (👍 Thumbs Up/Down, ✌️ Victory, ✊ Fist, 🖐️ Palm, ☝️ Pointing) with confetti feedback! |
| **4** | **Hand Landmarker** | `hand_landmarker.task` | 21 3D hand joints per hand with multi-color finger bones and Left/Right handedness detection. |
| **5** | **Holistic Landmarker** | `holistic_landmarker.task` | Simultaneous 540+ point tracking: Full Body Pose + Face Mesh + Left Hand + Right Hand. |
| **6** | **Image Classifier** | `efficientnet_lite0.tflite` | Identifies 1,000+ real-world objects and scenes with live confidence probability meters. |
| **7** | **Object Detector** | `efficientdet_lite0.tflite` | Multi-object localization and category classification (cell phone, person, cup, laptop, chair, etc.). |
| **8** | **Pose Landmarker** | `pose_landmarker_lite.task` | 33 skeletal body landmarks with real-time joint angle kinematics (° degrees) for posture and fitness. |

---

## ⚡ Key Highlights

- **100% Client-Side & Local Zero-Latency**: All 8 models and WASM binaries are bundled locally in `public/models` and `public/wasm`, with automatic Google Cloud CDN fallback.
- **Hardware Acceleration Toggle**: Instant switching between **GPU (WebGL)** and **CPU (WASM SIMD)** execution delegates.
- **Dual Media Pipeline**:
  - **Live Webcam Mode**: Synchronous `runningMode: "VIDEO"` paired with `requestAnimationFrame` for stutter-free 60 FPS processing.
  - **Static Test Media Mode**: Test without a camera using built-in presets or drag-and-drop custom images (`runningMode: "IMAGE"`).
- **Pro Canvas Controls**:
  - Sliders for Confidence Threshold (10% - 95%) and Max Targets.
  - Toggles for Landmarks, Connectors, Bounding Boxes, Labels, Confidence %, Joint Angles, and Camera Mirroring.
- **Interactive Telemetry & Export**:
  - Live FPS and inference latency counter.
  - 📸 Snapshot with visual bounding boxes baked in (Download PNG).
  - 📋 Raw JSON data inspector with One-Click Copy and File Export.
  - 🎭 52-Blendshape Real-Time Monitor for facial expressions.

---

## 🛠️ Quick Start

```bash
cd vision-detection-studio

# Install dependencies (already completed)
npm install

# Start development server
npm run dev

# Or build and run production preview
npm run build
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in any modern web browser with webcam access.
