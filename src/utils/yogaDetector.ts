export interface JointAngleCheck {
  joint: string;
  measured: number;
  target: number;
  tolerance: number;
  score: number; // 0 - 100
  isSatisfied: boolean;
  cueIfFailed: string;
}

export interface AsanaEvaluationResult {
  asanaId: number;
  asanaName: string;
  accuracy: number; // 0 to 100%
  isGoodForm: boolean;
  checks: JointAngleCheck[];
  primaryCue: string;
  holdTimeSeconds: number;
  isPoseMastered: boolean;
}

interface Pt3D {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

function angle3D(a: Pt3D, b: Pt3D, c: Pt3D): number {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v1z = (a.z ?? 0) - (b.z ?? 0);
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const v2z = (c.z ?? 0) - (b.z ?? 0);

  const mag1 = Math.hypot(v1x, v1y, v1z);
  const mag2 = Math.hypot(v2x, v2y, v2z);
  if (mag1 < 1e-6 || mag2 < 1e-6) return 0;

  const dot = v1x * v2x + v1y * v2y + v1z * v2z;
  const cos = Math.min(1, Math.max(-1, dot / (mag1 * mag2)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function angle2DAspect(a: Pt3D, b: Pt3D, c: Pt3D, aspect: number): number {
  const v1x = (a.x - b.x) * aspect;
  const v1y = a.y - b.y;
  const v2x = (c.x - b.x) * aspect;
  const v2y = c.y - b.y;

  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 < 1e-6 || mag2 < 1e-6) return 0;

  const dot = v1x * v2x + v1y * v2y;
  const cos = Math.min(1, Math.max(-1, dot / (mag1 * mag2)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function lineAngleFromHorizontalDeg(a: Pt3D, b: Pt3D, aspect: number = 1): number {
  const dx = Math.abs(b.x - a.x) * aspect;
  const dy = Math.abs(b.y - a.y);
  if (dx < 1e-6 && dy < 1e-6) return 90;
  return Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
}

export class YogaDetector {
  private currentAsanaId: number = 1;
  private holdStartTime: number = 0;
  private isMastered: boolean = false;
  private smoothedAccuracy: number = 0;
  private holdActive: boolean = false;

  public setAsana(id: number) {
    this.currentAsanaId = id;
    this.holdStartTime = 0;
    this.isMastered = false;
    this.smoothedAccuracy = 0;
    this.holdActive = false;
  }

  public resetHold() {
    this.holdStartTime = 0;
    this.isMastered = false;
    this.holdActive = false;
  }

  private vis(pt: Pt3D | undefined): number {
    return pt?.visibility ?? 1;
  }

  private sideVisibility(pts: Pt3D[], indices: number[]): number {
    let total = 0;
    for (const idx of indices) {
      total += this.vis(pts[idx]);
    }
    return total / indices.length;
  }

  /**
   * Analyzes 33 pose landmarks (prefers metric 3D worldLandmarks when provided,
   * with aspect-corrected 2D screen landmarks for orientation & visibility gating).
   */
  public evaluatePose(
    landmarks: any[],
    worldLandmarks?: any[],
    aspectRatio: number = 4 / 3
  ): AsanaEvaluationResult {
    if (!landmarks || landmarks.length < 33) {
      return {
        asanaId: this.currentAsanaId,
        asanaName: 'Yoga Asana',
        accuracy: 0,
        isGoodForm: false,
        checks: [],
        primaryCue: 'Position full body inside camera frame',
        holdTimeSeconds: 0,
        isPoseMastered: false
      };
    }

    const useWorld = Array.isArray(worldLandmarks) && worldLandmarks.length >= 33;
    const pts = useWorld ? worldLandmarks : landmarks;

    const measureAngle = (aIdx: number, bIdx: number, cIdx: number) =>
      useWorld
        ? angle3D(pts[aIdx], pts[bIdx], pts[cIdx])
        : angle2DAspect(landmarks[aIdx], landmarks[bIdx], landmarks[cIdx], aspectRatio);

    // Visibility checks using screen landmarks (worldLandmarks often mirror visibility)
    const leftVis = this.sideVisibility(landmarks, [11, 13, 15, 23, 25, 27]);
    const rightVis = this.sideVisibility(landmarks, [12, 14, 16, 24, 26, 28]);
    const bestSide: 'left' | 'right' = leftVis >= rightVis ? 'left' : 'right';

    const coreBodyVisible =
      (this.vis(landmarks[11]) >= 0.4 || this.vis(landmarks[12]) >= 0.4) &&
      (this.vis(landmarks[23]) >= 0.4 || this.vis(landmarks[24]) >= 0.4);
    const lowerBodyVisible =
      (this.vis(landmarks[25]) >= 0.35 && this.vis(landmarks[27]) >= 0.35) ||
      (this.vis(landmarks[26]) >= 0.35 && this.vis(landmarks[28]) >= 0.35);

    if (!coreBodyVisible || !lowerBodyVisible) {
      this.holdActive = false;
      this.holdStartTime = 0;
      this.smoothedAccuracy = Math.round(this.smoothedAccuracy * 0.6);
      return {
        asanaId: this.currentAsanaId,
        asanaName: 'Yoga Asana',
        accuracy: this.smoothedAccuracy,
        isGoodForm: false,
        checks: [],
        primaryCue: !coreBodyVisible
          ? 'Step back so shoulders and hips are clearly visible'
          : 'Tilt camera down or step back so knees and ankles are visible',
        holdTimeSeconds: 0,
        isPoseMastered: false
      };
    }

    // Joint angles
    const lElbowAngle = measureAngle(11, 13, 15);
    const rElbowAngle = measureAngle(12, 14, 16);
    const lShoulderAngle = measureAngle(23, 11, 13);
    const rShoulderAngle = measureAngle(24, 12, 14);
    const lHipAngle = measureAngle(11, 23, 25);
    const rHipAngle = measureAngle(12, 24, 26);
    const lKneeAngle = measureAngle(23, 25, 27);
    const rKneeAngle = measureAngle(24, 26, 28);

    // Best-visible-side angles (prevents occluded far limb from ruining side-view floor poses)
    const sideElbowAngle = bestSide === 'left' ? lElbowAngle : rElbowAngle;
    const sideShoulderAngle = bestSide === 'left' ? lShoulderAngle : rShoulderAngle;
    const sideHipAngle = bestSide === 'left' ? lHipAngle : rHipAngle;
    const sideKneeAngle = bestSide === 'left' ? lKneeAngle : rKneeAngle;

    // Smart bilateral average weighted by side visibility
    const wAvg = (lVal: number, rVal: number, lMinVis: number, rMinVis: number) => {
      const lw = lMinVis >= 0.4 ? lMinVis : 0;
      const rw = rMinVis >= 0.4 ? rMinVis : 0;
      if (lw + rw === 0) return (lVal + rVal) / 2;
      return (lVal * lw + rVal * rw) / (lw + rw);
    };

    const lArmVis = Math.min(this.vis(landmarks[11]), this.vis(landmarks[13]), this.vis(landmarks[15]));
    const rArmVis = Math.min(this.vis(landmarks[12]), this.vis(landmarks[14]), this.vis(landmarks[16]));
    const lLegVis = Math.min(this.vis(landmarks[23]), this.vis(landmarks[25]), this.vis(landmarks[27]));
    const rLegVis = Math.min(this.vis(landmarks[24]), this.vis(landmarks[26]), this.vis(landmarks[28]));

    const avgElbow = wAvg(lElbowAngle, rElbowAngle, lArmVis, rArmVis);
    const avgShoulder = wAvg(lShoulderAngle, rShoulderAngle, lArmVis, rArmVis);
    const avgHip = wAvg(lHipAngle, rHipAngle, lLegVis, rLegVis);
    const avgKnee = wAvg(lKneeAngle, rKneeAngle, lLegVis, rLegVis);

    // Screen-space torso & leg orientation relative to horizontal (0 deg = lying flat, 90 deg = upright)
    const midShoulder = {
      x: (landmarks[11].x + landmarks[12].x) / 2,
      y: (landmarks[11].y + landmarks[12].y) / 2
    };
    const midHip = {
      x: (landmarks[23].x + landmarks[24].x) / 2,
      y: (landmarks[23].y + landmarks[24].y) / 2
    };
    const sideHipPt = bestSide === 'left' ? landmarks[23] : landmarks[24];
    const sideAnklePt = bestSide === 'left' ? landmarks[27] : landmarks[28];

    const torsoFromHoriz = lineAngleFromHorizontalDeg(midShoulder, midHip, aspectRatio);
    const legFromHoriz = lineAngleFromHorizontalDeg(sideHipPt, sideAnklePt, aspectRatio);
    // In screen coordinates, Y increases downward: shoulders higher than hips => midShoulder.y < midHip.y
    const shouldersAboveHips = midShoulder.y < midHip.y - 0.03;
    const hipsAboveShoulders = midHip.y < midShoulder.y - 0.03;

    const evaluateCheck = (
      joint: string,
      measured: number,
      target: number,
      cueIfFailed: string,
      tolerance: number = 18
    ): JointAngleCheck => {
      const diff = Math.abs(measured - target);
      const isSatisfied = diff <= tolerance;
      const score = Math.min(100, Math.max(0, Math.round(100 - Math.max(0, diff - tolerance) * 2.1)));
      return {
        joint,
        measured,
        target,
        tolerance,
        score,
        isSatisfied,
        cueIfFailed
      };
    };

    let checks: JointAngleCheck[] = [];
    let asanaName = 'Tadasana';

    switch (this.currentAsanaId) {
      // 1. Tadasana (Palm Tree / Mountain Pose)
      case 1:
        asanaName = 'Tadasana (Palm Tree Pose)';
        checks = [
          evaluateCheck('Torso Upright', torsoFromHoriz, 86, 'Stand tall vertically facing the camera', 16),
          evaluateCheck('Shoulders Overhead', avgShoulder, 168, 'Raise both arms higher overhead past ears', 20),
          evaluateCheck('Elbows Straight', avgElbow, 170, 'Extend elbows straight toward the ceiling', 18),
          evaluateCheck('Knees Straight', avgKnee, 174, 'Keep both legs straight and grounded', 15)
        ];
        break;

      // 2. Vrikshasana (Tree Pose)
      case 2: {
        asanaName = 'Vrikshasana (Tree Pose)';
        const lBent = lKneeAngle < 135;
        const rBent = rKneeAngle < 135;
        const bentKneeAngle = lBent ? lKneeAngle : rBent ? rKneeAngle : Math.min(lKneeAngle, rKneeAngle);
        const standingKneeAngle = lBent ? rKneeAngle : rBent ? lKneeAngle : Math.max(lKneeAngle, rKneeAngle);

        checks = [
          evaluateCheck('Torso Upright', torsoFromHoriz, 86, 'Keep your spine upright and balanced', 15),
          evaluateCheck('Bent Knee Fold', bentKneeAngle, 65, 'Bend one knee outward and rest sole on inner thigh/calf', 24),
          evaluateCheck('Standing Leg Straight', standingKneeAngle, 174, 'Keep supporting leg strong and straight', 15),
          evaluateCheck('Spine Aligned', avgHip, 168, 'Keep pelvis level without leaning sideways', 18)
        ];
        break;
      }

      // 3. Utkatasana (Chair Pose)
      case 3:
        asanaName = 'Utkatasana (Chair Pose)';
        checks = [
          evaluateCheck('Knee Squat Angle', avgKnee, 102, 'Sink hips down and bend knees toward 95-110°', 20),
          evaluateCheck('Hip Hinge', avgHip, 110, 'Sit hips back while keeping chest lifted', 22),
          evaluateCheck('Arms Reaching High', avgShoulder, 152, 'Reach arms diagonally high past your ears', 24)
        ];
        break;

      // 4. Trikonasana (Triangle Pose)
      case 4: {
        asanaName = 'Trikonasana (Triangle Pose)';
        // One arm reaches down, top arm reaches up: measure straightness across both arms + lateral torso lean
        const armLineAngle = useWorld
          ? angle3D(pts[15], pts[11], pts[12])
          : angle2DAspect(landmarks[15], landmarks[11], landmarks[12], aspectRatio);
        const topArmAngle = Math.max(lShoulderAngle, rShoulderAngle);
        checks = [
          evaluateCheck('Both Knees Straight', avgKnee, 172, 'Keep both knees straight and active', 16),
          evaluateCheck('Side Torso Lean', torsoFromHoriz, 34, 'Hinge sideways from the hip so torso tilts toward horizontal', 22),
          evaluateCheck('Top Arm Vertical', topArmAngle, 115, 'Stack top shoulder and extend top arm straight up', 28),
          evaluateCheck('Elbows Extended', Math.max(armLineAngle, avgElbow), 166, 'Straighten both arms along one clean vertical line', 22)
        ];
        break;
      }

      // 5. Virabhadrasana I (Warrior I)
      case 5: {
        asanaName = 'Virabhadrasana I (Warrior I)';
        const frontKnee = Math.min(lKneeAngle, rKneeAngle);
        const backKnee = Math.max(lKneeAngle, rKneeAngle);
        checks = [
          evaluateCheck('Torso Upright', torsoFromHoriz, 84, 'Keep chest lifted upright over hips', 16),
          evaluateCheck('Front Knee Lunge', frontKnee, 98, 'Bend front knee deeper into a lunge (~90-105°)', 20),
          evaluateCheck('Back Leg Straight', backKnee, 168, 'Press back heel down and straighten back leg', 18),
          evaluateCheck('Arms Overhead', avgShoulder, 164, 'Reach both arms straight overhead', 22)
        ];
        break;
      }

      // 6. Virabhadrasana II (Warrior II)
      case 6: {
        asanaName = 'Virabhadrasana II (Warrior II)';
        const frontKnee = Math.min(lKneeAngle, rKneeAngle);
        const backKnee = Math.max(lKneeAngle, rKneeAngle);
        checks = [
          evaluateCheck('Torso Centered', torsoFromHoriz, 86, 'Keep torso centered vertically between hips', 15),
          evaluateCheck('Front Knee Depth', frontKnee, 98, 'Bend front knee toward 90° stacked over ankle', 20),
          evaluateCheck('Back Leg Straight', backKnee, 170, 'Keep back leg extended and strong', 16),
          evaluateCheck('Horizontal Arms', avgShoulder, 92, 'Extend both arms parallel to the floor at shoulder height', 20)
        ];
        break;
      }

      // 7. Adho Mukha Svanasana (Downward Dog) — side view pose
      case 7:
        asanaName = 'Adho Mukha Svanasana (Downward Dog)';
        checks = [
          evaluateCheck(
            'Hips Peak (Inverted V)',
            hipsAboveShoulders ? sideHipAngle : 180,
            82,
            hipsAboveShoulders ? 'Push hips higher up and back to form an inverted V' : 'Lift hips higher than your shoulders in an inverted V',
            22
          ),
          evaluateCheck('Arms Extended', sideElbowAngle, 168, 'Press palms into floor and straighten elbows', 18),
          evaluateCheck('Shoulder Line', sideShoulderAngle, 162, 'Press chest gently toward thighs so arms align with spine', 22),
          evaluateCheck('Legs Long', sideKneeAngle, 166, 'Straighten knees and draw heels toward mat', 20)
        ];
        break;

      // 8. Bhujangasana (Cobra Pose) — side view pose
      case 8:
        asanaName = 'Bhujangasana (Cobra Pose)';
        checks = [
          evaluateCheck(
            'Chest Arch Lift',
            shouldersAboveHips ? torsoFromHoriz : 0,
            40,
            shouldersAboveHips ? 'Arch upper chest forward and upward while anchoring hips' : 'Lie prone and lift chest higher than hips',
            22
          ),
          evaluateCheck('Hip Extension', sideHipAngle, 142, 'Keep pelvis grounded on mat while lifting ribcage', 22),
          evaluateCheck('Elbows Supporting', sideElbowAngle, 142, 'Keep soft micro-bend in elbows hugging ribs', 24)
        ];
        break;

      // 9. Balasana (Child's Pose) — side view pose
      case 9:
        asanaName = "Balasana (Child's Pose)";
        checks = [
          evaluateCheck('Hips Folded to Heels', sideKneeAngle, 48, 'Sit hips back deeply onto your heels', 22),
          evaluateCheck('Torso Folded Low', torsoFromHoriz, 16, 'Lower forehead and chest toward mat', 20),
          evaluateCheck('Hip Flexion', sideHipAngle, 46, 'Fold torso softly over thighs', 22)
        ];
        break;

      // 10. Paschimottanasana (Seated Forward Bend) — side view pose
      case 10:
        asanaName = 'Paschimottanasana (Forward Bend)';
        checks = [
          evaluateCheck('Legs Flat & Straight', sideKneeAngle, 172, 'Keep legs extended flat along the floor', 16),
          evaluateCheck('Legs Horizontal', legFromHoriz, 10, 'Sit on floor with legs extended horizontally', 18),
          evaluateCheck('Hip Flexion Hinge', sideHipAngle, 65, 'Hinge forward from hips reaching hands toward feet', 24)
        ];
        break;

      // 11. Setu Bandhasana (Bridge Pose) — side view pose
      case 11:
        asanaName = 'Setu Bandhasana (Bridge Pose)';
        checks = [
          evaluateCheck('Supine Torso', torsoFromHoriz, 18, 'Lie on your back with shoulders grounded on mat', 18),
          evaluateCheck('Knee Support', sideKneeAngle, 86, 'Plant feet hip-width beneath knees (~85-95°)', 20),
          evaluateCheck('Hips Lifted High', sideHipAngle, 166, 'Press through heels to lift hips in line with knees and shoulders', 20)
        ];
        break;

      // 12. Savasana (Corpse Pose) — side view supine pose
      case 12:
      default:
        asanaName = 'Savasana (Relaxation Pose)';
        checks = [
          evaluateCheck('Lying Flat (Torso)', torsoFromHoriz, 8, 'Lie completely flat on your back (horizontal on mat)', 16),
          evaluateCheck('Lying Flat (Legs)', legFromHoriz, 8, 'Extend both legs flat and relaxed along the floor', 16),
          evaluateCheck('Body Extended', sideHipAngle, 175, 'Relax hips and spine in one flat horizontal line', 15),
          evaluateCheck('Knees Relaxed Straight', sideKneeAngle, 175, 'Let knees straighten and rest comfortably', 15)
        ];
        break;
    }

    // Aggregate accuracy
    const rawAccuracy = Math.round(
      checks.reduce((acc, c) => acc + c.score, 0) / Math.max(1, checks.length)
    );

    // Smooth accuracy over time to avoid frame jitter
    this.smoothedAccuracy =
      this.smoothedAccuracy === 0
        ? rawAccuracy
        : Math.round(this.smoothedAccuracy * 0.72 + rawAccuracy * 0.28);
    const accuracy = this.smoothedAccuracy;

    // Pick lowest-scoring failed check as most helpful cue
    const failedChecks = checks.filter((c) => !c.isSatisfied).sort((a, b) => a.score - b.score);
    const primaryCue =
      failedChecks.length > 0 ? failedChecks[0].cueIfFailed : '✨ Perfect alignment! Hold steady!';

    const isGoodForm = accuracy >= 75;

    // Hold hysteresis: enter at >= 75%, maintain down to >= 70%, reset only below 68%
    if (accuracy >= 75) {
      this.holdActive = true;
    } else if (accuracy < 68) {
      this.holdActive = false;
      this.holdStartTime = 0;
      this.isMastered = false;
    }

    let holdTimeSeconds = 0;
    if (this.holdActive) {
      if (this.holdStartTime === 0) {
        this.holdStartTime = Date.now();
      }
      const elapsedMs = Date.now() - this.holdStartTime;
      holdTimeSeconds = parseFloat(Math.min(5, elapsedMs / 1000).toFixed(1));
      if (holdTimeSeconds >= 5) {
        this.isMastered = true;
      }
    }

    return {
      asanaId: this.currentAsanaId,
      asanaName,
      accuracy,
      isGoodForm,
      checks,
      primaryCue,
      holdTimeSeconds,
      isPoseMastered: this.isMastered
    };
  }
}

export const yogaDetector = new YogaDetector();
