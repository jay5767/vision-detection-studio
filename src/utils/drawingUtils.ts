import { VisionSettings } from '../types/vision';

// Color palette for object categories harmonized with the hero purple palette
const OBJECT_COLORS: Record<string, string> = {
  person: '#a855f7', // violet
  smartphone: '#7b39fc', // electric purple
  'cell phone': '#7b39fc',
  laptop: '#c084fc', // lavender
  bottle: '#38bdf8', // sky
  'cup / mug': '#ec4899',
  cup: '#ec4899', // pink
  'chair / seat': '#8b5cf6',
  chair: '#8b5cf6', // purple
  'book / notebook': '#34d399',
  book: '#34d399', // emerald
  'computer mouse': '#e879f9',
  mouse: '#e879f9', // fuchsia
  keyboard: '#fb923c', // orange
  'screen / monitor': '#9333ea',
  tv: '#9333ea', // deep purple
  backpack: '#facc15', // yellow
  handbag: '#f43f5e', // rose
  'glasses / eyewear': '#22d3ee',
  'watch / clock': '#fbbf24',
  'pen / stationery': '#10b981'
};

// Hand landmarks connection pairs (21 points)
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky
];

// Pose landmarks connection pairs (33 points)
export const POSE_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 7],
  [0, 4], [4, 5], [5, 6], [6, 8],
  [9, 10],
  [11, 12], [11, 23], [12, 24], [23, 24],
  [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
  [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
  [24, 26], [26, 28], [28, 30], [28, 32], [30, 32],
  [23, 25], [25, 27], [27, 29], [27, 31], [29, 31]
];

export function calculateAngle(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number }
): number {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return Math.round(angle);
}

export interface BadgeOptions {
  color?: string;
  dotColor?: string;
  bg?: string;
  border?: string;
  font?: string;
  textColor?: string;
  align?: 'left' | 'center';
  boxWidth?: number; // width of bounding box if anchored to box
}

/**
 * Draws text badge that always reads left-to-right correctly,
 * even when canvas has CSS scaleX(-1) applied for camera mirroring.
 */
export function drawReadableBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  isMirrored: boolean,
  options: BadgeOptions = {}
) {
  const font = options.font || '600 12px "Manrope", sans-serif';
  ctx.save();
  ctx.font = font;
  const textWidth = ctx.measureText(text).width;
  const paddingX = 9;
  const badgeWidth = textWidth + paddingX * 2 + (options.dotColor ? 12 : 0);
  const badgeHeight = 24;

  const color = options.color || '#7b39fc';
  const dotColor = options.dotColor || options.color || '#c084fc';
  const bg = options.bg || 'rgba(0, 0, 0, 0.88)';
  const border = options.border || color;
  const textColor = options.textColor || '#ffffff';

  if (isMirrored) {
    // When mirrored via CSS scaleX(-1):
    // The screen's left edge of a bounding box of width `boxWidth` is at canvas coordinate `x + boxWidth`
    const anchorX =
      options.boxWidth !== undefined
        ? x + options.boxWidth
        : options.align === 'center'
        ? x + badgeWidth / 2
        : x + badgeWidth;

    ctx.translate(anchorX, y);
    ctx.scale(-1, 1);

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(0, 0, badgeWidth, badgeHeight, [6, 6, 6, 6]);
    ctx.fill();

    ctx.strokeStyle = border;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    let textStartX = paddingX;
    if (options.dotColor) {
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(paddingX + 3.5, badgeHeight / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      textStartX += 12;
    }

    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, textStartX, badgeHeight / 2);
  } else {
    const drawX = options.align === 'center' ? x - badgeWidth / 2 : x;
    ctx.translate(drawX, y);

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(0, 0, badgeWidth, badgeHeight, [6, 6, 6, 6]);
    ctx.fill();

    ctx.strokeStyle = border;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    let textStartX = paddingX;
    if (options.dotColor) {
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(paddingX + 3.5, badgeHeight / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      textStartX += 12;
    }

    ctx.fillStyle = textColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, textStartX, badgeHeight / 2);
  }

  ctx.restore();
}

// 1. Draw Face Detector results
export function drawFaceDetectorResults(
  ctx: CanvasRenderingContext2D,
  detections: any[],
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!detections || detections.length === 0) return;

  detections.forEach((det, idx) => {
    const box = det.boundingBox;
    if (!box) return;

    const score = det.categories?.[0]?.score || 0;
    const x = box.originX;
    const y = box.originY;
    const w = box.width;
    const h = box.height;

    if (settings.showBoundingBoxes) {
      ctx.save();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#7b39fc';
      ctx.shadowColor = '#7b39fc';
      ctx.shadowBlur = 12;

      const corner = Math.min(w, h) * 0.2;
      ctx.beginPath();
      // Top Left
      ctx.moveTo(x, y + corner);
      ctx.lineTo(x, y);
      ctx.lineTo(x + corner, y);
      // Top Right
      ctx.moveTo(x + w - corner, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + corner);
      // Bottom Right
      ctx.moveTo(x + w, y + h - corner);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w - corner, y + h);
      // Bottom Left
      ctx.moveTo(x + corner, y + h);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x, y + h - corner);
      ctx.stroke();

      ctx.fillStyle = 'rgba(123, 57, 252, 0.1)';
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    if (settings.showLabels || settings.showScores) {
      const labelText = `Face #${idx + 1} ${settings.showScores ? `(${Math.round(score * 100)}%)` : ''}`;
      drawReadableBadge(
        ctx,
        labelText,
        x,
        Math.max(8, y - 28),
        !!settings.mirrorCamera,
        {
          boxWidth: w,
          color: '#7b39fc',
          dotColor: '#c084fc',
          font: '600 12px "Manrope", sans-serif'
        }
      );
    }

    if (settings.showLandmarks && det.keypoints) {
      det.keypoints.forEach((kp: any, kIdx: number) => {
        const kx = kp.x * width;
        const ky = kp.y * height;
        ctx.save();
        ctx.fillStyle = kIdx < 2 ? '#ffffff' : '#c084fc';
        ctx.shadowColor = '#7b39fc';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(kx, ky, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  });
}

// 2. Draw Face Landmarker (Mesh)
export function drawFaceLandmarkerResults(
  ctx: CanvasRenderingContext2D,
  landmarksList: any[][],
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!landmarksList || landmarksList.length === 0) return;

  landmarksList.forEach((landmarks) => {
    if (settings.showLandmarks) {
      ctx.save();
      for (let i = 0; i < landmarks.length; i += 2) {
        const pt = landmarks[i];
        const px = pt.x * width;
        const py = pt.y * height;

        ctx.fillStyle = 'rgba(192, 132, 252, 0.7)';
        ctx.beginPath();
        ctx.arc(px, py, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (landmarks.length > 468) {
        for (let i = 468; i < landmarks.length; i++) {
          const pt = landmarks[i];
          const px = pt.x * width;
          const py = pt.y * height;
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#7b39fc';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  });
}

// 3. Draw Hand Landmarks / Gesture Skeleton
export function drawHandResults(
  ctx: CanvasRenderingContext2D,
  landmarksList: any[][],
  handednessList: any[][],
  gesturesList: any[][],
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!landmarksList || landmarksList.length === 0) return;

  landmarksList.forEach((landmarks, handIndex) => {
    const handedness = handednessList?.[handIndex]?.[0];
    const handLabel = handedness?.displayName || handedness?.categoryName || `Hand ${handIndex + 1}`;
    const gesture = gesturesList?.[handIndex]?.[0];

    const isRightHand = handLabel.toLowerCase().includes('right');
    const primaryColor = isRightHand ? '#7b39fc' : '#a855f7';
    const glowColor = isRightHand ? 'rgba(123, 57, 252, 0.5)' : 'rgba(168, 85, 247, 0.5)';

    if (settings.showConnectors) {
      ctx.save();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = primaryColor;
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 6;

      HAND_CONNECTIONS.forEach(([from, to]) => {
        const ptA = landmarks[from];
        const ptB = landmarks[to];
        if (ptA && ptB) {
          ctx.beginPath();
          ctx.moveTo(ptA.x * width, ptA.y * height);
          ctx.lineTo(ptB.x * width, ptB.y * height);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    if (settings.showLandmarks) {
      ctx.save();
      landmarks.forEach((pt, ptIdx) => {
        const px = pt.x * width;
        const py = pt.y * height;
        const isFingertip = [4, 8, 12, 16, 20].includes(ptIdx);

        ctx.fillStyle = isFingertip ? '#ffffff' : primaryColor;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = isFingertip ? 8 : 4;

        ctx.beginPath();
        ctx.arc(px, py, isFingertip ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    const wrist = landmarks[0];
    if (wrist && (settings.showLabels || gesture)) {
      const wx = wrist.x * width;
      const wy = Math.min(height - 30, wrist.y * height + 24);

      let badgeText = handLabel;
      if (gesture && gesture.categoryName !== 'None') {
        const gName = gesture.categoryName.replace(/_/g, ' ');
        const gScore = Math.round((gesture.score || 0) * 100);
        badgeText = `${gName.toUpperCase()} (${gScore}%) • ${handLabel}`;
      }

      drawReadableBadge(
        ctx,
        badgeText,
        wx,
        wy,
        !!settings.mirrorCamera,
        {
          align: 'center',
          color: primaryColor,
          dotColor: isRightHand ? '#7b39fc' : '#c084fc',
          font: '600 12px "Manrope", sans-serif'
        }
      );
    }
  });
}

// 4. Draw Pose Landmarker results
export function drawPoseResults(
  ctx: CanvasRenderingContext2D,
  landmarksList: any[][],
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!landmarksList || landmarksList.length === 0) return;

  landmarksList.forEach((landmarks) => {
    if (settings.showConnectors) {
      ctx.save();
      ctx.lineWidth = 3;

      POSE_CONNECTIONS.forEach(([from, to]) => {
        const ptA = landmarks[from];
        const ptB = landmarks[to];
        if (!ptA || !ptB) return;
        if ((ptA.visibility ?? 1) < 0.4 || (ptB.visibility ?? 1) < 0.4) return;

        const isLeft = from % 2 === 1 && to % 2 === 1;
        const color = isLeft ? '#7b39fc' : '#c084fc';

        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;

        ctx.beginPath();
        ctx.moveTo(ptA.x * width, ptA.y * height);
        ctx.lineTo(ptB.x * width, ptB.y * height);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (settings.showLandmarks) {
      ctx.save();
      landmarks.forEach((pt, idx) => {
        if ((pt.visibility ?? 1) < 0.4) return;
        const px = pt.x * width;
        const py = pt.y * height;

        ctx.fillStyle = idx > 10 ? '#ffffff' : '#7b39fc';
        ctx.shadowColor = '#7b39fc';
        ctx.shadowBlur = 6;

        ctx.beginPath();
        ctx.arc(px, py, idx > 10 ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    if (settings.showAngles) {
      const angleJoints = [
        { label: 'L Elbow', a: 11, b: 13, c: 15, color: '#7b39fc' },
        { label: 'R Elbow', a: 12, b: 14, c: 16, color: '#c084fc' },
        { label: 'L Knee', a: 23, b: 25, c: 27, color: '#7b39fc' },
        { label: 'R Knee', a: 24, b: 26, c: 28, color: '#c084fc' }
      ];

      angleJoints.forEach(({ a, b, c, color }) => {
        const ptA = landmarks[a];
        const ptB = landmarks[b];
        const ptC = landmarks[c];

        if (!ptA || !ptB || !ptC) return;
        if ((ptA.visibility ?? 1) < 0.4 || (ptB.visibility ?? 1) < 0.4 || (ptC.visibility ?? 1) < 0.4) return;

        const deg = calculateAngle(ptA, ptB, ptC);
        const bx = ptB.x * width;
        const by = ptB.y * height;

        drawReadableBadge(ctx, `${deg}°`, bx, by - 12, !!settings.mirrorCamera, {
          align: 'center',
          color,
          textColor: color,
          font: '700 11px "Manrope", sans-serif'
        });
      });
    }
  });
}

// 5. Draw Holistic results
export function drawHolisticResults(
  ctx: CanvasRenderingContext2D,
  holisticResult: any,
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!holisticResult) return;

  if (holisticResult.poseLandmarks) {
    drawPoseResults(ctx, [holisticResult.poseLandmarks], width, height, settings);
  }

  if (holisticResult.faceLandmarks) {
    drawFaceLandmarkerResults(ctx, [holisticResult.faceLandmarks], width, height, settings);
  }

  if (holisticResult.leftHandLandmarks) {
    drawHandResults(
      ctx,
      [holisticResult.leftHandLandmarks],
      [[{ categoryName: 'Left Hand', displayName: 'Left Hand', score: 1.0 }]],
      [],
      width,
      height,
      settings
    );
  }

  if (holisticResult.rightHandLandmarks) {
    drawHandResults(
      ctx,
      [holisticResult.rightHandLandmarks],
      [[{ categoryName: 'Right Hand', displayName: 'Right Hand', score: 1.0 }]],
      [],
      width,
      height,
      settings
    );
  }
}

// 6. Draw Object Detector results
export function drawObjectDetectorResults(
  ctx: CanvasRenderingContext2D,
  detections: any[],
  width: number,
  height: number,
  settings: VisionSettings
) {
  if (!detections || detections.length === 0) return;

  detections.forEach((det) => {
    const box = det.boundingBox;
    if (!box) return;

    const category = det.categories?.[0];
    const categoryName = category?.categoryName || 'object';
    const score = category?.score || 0;
    const color = OBJECT_COLORS[categoryName.toLowerCase()] || '#7b39fc';

    const x = box.originX;
    const y = box.originY;
    const w = box.width;
    const h = box.height;

    if (settings.showBoundingBoxes) {
      ctx.save();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.roundRect(x, y, w, h, [6, 6, 6, 6]);
      ctx.stroke();

      ctx.fillStyle = `${color}18`;
      ctx.fillRect(x, y, w, h);

      const cx = x + w / 2;
      const cy = y + h / 2;
      const chSize = 6;
      ctx.strokeStyle = `${color}99`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - chSize, cy);
      ctx.lineTo(cx + chSize, cy);
      ctx.moveTo(cx, cy - chSize);
      ctx.lineTo(cx, cy + chSize);
      ctx.stroke();
      ctx.restore();
    }

    if (settings.showLabels || settings.showScores) {
      const scoreText = settings.showScores ? ` ${Math.round(score * 100)}%` : '';
      const labelText = `${categoryName.toUpperCase()}${scoreText}`;
      const tagY = Math.max(8, y - 28);

      drawReadableBadge(
        ctx,
        labelText,
        x,
        tagY,
        !!settings.mirrorCamera,
        {
          boxWidth: w,
          color: color,
          dotColor: color,
          font: '700 12px "Manrope", sans-serif'
        }
      );
    }
  });
}

// Draw recognized team members & named people inside Object Detector
export function drawRecognizedPersonBoxes(
  ctx: CanvasRenderingContext2D,
  matches: Array<{
    name: string;
    isTeamMember: boolean;
    confidence: number;
    box: { originX: number; originY: number; width: number; height: number };
    color: string;
  }>,
  isMirrored: boolean
) {
  if (!matches || matches.length === 0) return;

  matches.forEach((m) => {
    const { originX: x, originY: y, width: w, height: h } = m.box;
    ctx.save();
    ctx.lineWidth = m.isTeamMember ? 3 : 2;
    ctx.strokeStyle = m.color;
    if (m.isTeamMember) {
      ctx.shadowColor = m.color;
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, [10, 10, 10, 10]);
    ctx.stroke();

    ctx.fillStyle = `${m.color}18`;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    const pct = Math.round(m.confidence * 100);
    const label = m.isTeamMember ? `★ ${m.name} (${pct}%)` : `${m.name}`;
    const tagY = Math.max(8, y - 30);

    drawReadableBadge(ctx, label, x, tagY, isMirrored, {
      boxWidth: w,
      color: m.color,
      dotColor: m.isTeamMember ? '#4ade80' : '#94a3b8',
      font: '800 12px "Manrope", sans-serif'
    });
  });
}

// 7. Dedicated Draw function for Yoga Pose with angle accuracy coloring
export function drawYogaPoseResults(
  ctx: CanvasRenderingContext2D,
  landmarks: any[],
  evaluation: any,
  width: number,
  height: number,
  isMirrored: boolean = true
) {
  if (!landmarks || landmarks.length < 33) return;

  const isGood = evaluation?.isGoodForm;
  const primaryColor = isGood ? '#22c55e' : '#a855f7';
  const glowColor = isGood ? 'rgba(34, 197, 94, 0.6)' : 'rgba(168, 85, 247, 0.6)';

  // Draw skeleton connectors
  ctx.save();
  ctx.lineWidth = 3.5;
  POSE_CONNECTIONS.forEach(([from, to]) => {
    const ptA = landmarks[from];
    const ptB = landmarks[to];
    if (!ptA || !ptB) return;
    if ((ptA.visibility ?? 1) < 0.35 || (ptB.visibility ?? 1) < 0.35) return;

    ctx.strokeStyle = primaryColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(ptA.x * width, ptA.y * height);
    ctx.lineTo(ptB.x * width, ptB.y * height);
    ctx.stroke();
  });
  ctx.restore();

  // Draw joints
  ctx.save();
  landmarks.forEach((pt, idx) => {
    if ((pt.visibility ?? 1) < 0.35) return;
    const px = pt.x * width;
    const py = pt.y * height;
    const isMajorJoint = [11, 12, 13, 14, 23, 24, 25, 26].includes(idx);

    ctx.fillStyle = isMajorJoint ? '#ffffff' : (isGood ? '#4ade80' : '#c084fc');
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isMajorJoint ? 10 : 4;

    ctx.beginPath();
    ctx.arc(px, py, isMajorJoint ? 5.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Draw joint angle badges if available
  if (evaluation && evaluation.checks) {
    const leftVis = ((landmarks[11]?.visibility ?? 1) + (landmarks[23]?.visibility ?? 1) + (landmarks[25]?.visibility ?? 1)) / 3;
    const rightVis = ((landmarks[12]?.visibility ?? 1) + (landmarks[24]?.visibility ?? 1) + (landmarks[26]?.visibility ?? 1)) / 3;
    const sideOffset = leftVis >= rightVis ? 0 : 1; // 0 = left, 1 = right

    evaluation.checks.forEach((check: any, cIdx: number) => {
      const name = check.joint.toLowerCase();
      let targetIdx = 11 + sideOffset;
      if (name.includes('shoulder') || name.includes('arm')) targetIdx = 11 + sideOffset;
      else if (name.includes('elbow')) targetIdx = 13 + sideOffset;
      else if (name.includes('hip') || name.includes('spine') || name.includes('torso') || name.includes('chest') || name.includes('body')) targetIdx = 23 + sideOffset;
      else if (name.includes('knee') || name.includes('leg')) targetIdx = 25 + sideOffset;

      const pt = landmarks[targetIdx];
      if (pt && (pt.visibility ?? 1) > 0.4) {
        const jx = pt.x * width;
        const jy = pt.y * height - 12 - (cIdx % 3) * 18;
        const tagText = `${check.joint}: ${Math.round(check.measured)}°`;

        drawReadableBadge(
          ctx,
          tagText,
          jx,
          jy,
          isMirrored,
          {
            align: 'center',
            color: check.isSatisfied ? '#22c55e' : '#eab308',
            dotColor: check.isSatisfied ? '#4ade80' : '#facc15',
            font: '600 10px "Manrope", sans-serif'
          }
        );
      }
    });
  }
}
