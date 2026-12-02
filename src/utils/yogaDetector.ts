import { calculateAngle } from './drawingUtils';

export interface JointAngleCheck {
  joint: string;
  measured: number;
  target: number;
  tolerance: number; // e.g. 18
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

export class YogaDetector {
  private currentAsanaId: number = 1;
  private holdStartTime: number = 0;
  private isMastered: boolean = false;
  private smoothedAccuracy: number = 0;

  public setAsana(id: number) {
    this.currentAsanaId = id;
    this.holdStartTime = 0;
    this.isMastered = false;
    this.smoothedAccuracy = 0;
  }

  public resetHold() {
    this.holdStartTime = 0;
    this.isMastered = false;
  }

  // Analyzes 33 pose landmarks for the current asana
  public evaluatePose(landmarks: any[]): AsanaEvaluationResult {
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

    // Key joints
    const lShoulder = landmarks[11];
    const rShoulder = landmarks[12];
    const lElbow = landmarks[13];
    const rElbow = landmarks[14];
    const lWrist = landmarks[15];
    const rWrist = landmarks[16];
    const lHip = landmarks[23];
    const rHip = landmarks[24];
    const lKnee = landmarks[25];
    const rKnee = landmarks[26];
    const lAnkle = landmarks[27];
    const rAnkle = landmarks[28];

    // Measured angles
    const lElbowAngle = calculateAngle(lShoulder, lElbow, lWrist);
    const rElbowAngle = calculateAngle(rShoulder, rElbow, rWrist);
    const lShoulderAngle = calculateAngle(lHip, lShoulder, lElbow);
    const rShoulderAngle = calculateAngle(rHip, rShoulder, rElbow);
    const lHipAngle = calculateAngle(lShoulder, lHip, lKnee);
    const rHipAngle = calculateAngle(rShoulder, rHip, rKnee);
    const lKneeAngle = calculateAngle(lHip, lKnee, lAnkle);
    const rKneeAngle = calculateAngle(rHip, rKnee, rAnkle);

    const tolerance = 18; // Forgiving +-18 degrees

    const evaluateCheck = (
      joint: string,
      measured: number,
      target: number,
      cueIfFailed: string
    ): JointAngleCheck => {
      const diff = Math.abs(measured - target);
      const isSatisfied = diff <= tolerance;
      // Soft scoring: 100 within tolerance, degrades gradually
      const score = Math.min(100, Math.max(0, Math.round(100 - Math.max(0, diff - tolerance) * 2.2)));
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
          evaluateCheck('Shoulders Overhead', (lShoulderAngle + rShoulderAngle) / 2, 170, 'Raise both arms higher overhead past ears'),
          evaluateCheck('Elbows Straight', (lElbowAngle + rElbowAngle) / 2, 172, 'Extend elbows straight toward the ceiling'),
          evaluateCheck('Spine Upright', (lHipAngle + rHipAngle) / 2, 175, 'Stand tall, engage core and lengthen spine'),
          evaluateCheck('Knees Locked', (lKneeAngle + rKneeAngle) / 2, 175, 'Keep both legs straight and grounded')
        ];
        break;

      // 2. Vrikshasana (Tree Pose)
      case 2: {
        asanaName = 'Vrikshasana (Tree Pose)';
        // Determine which leg is standing vs bent
        const lBent = lKneeAngle < 120;
        const rBent = rKneeAngle < 120;
        const bentKneeAngle = lBent ? lKneeAngle : (rBent ? rKneeAngle : Math.min(lKneeAngle, rKneeAngle));
        const standingKneeAngle = lBent ? rKneeAngle : (rBent ? lKneeAngle : Math.max(lKneeAngle, rKneeAngle));

        checks = [
          evaluateCheck('Bent Knee Fold', bentKneeAngle, 60, 'Bend one leg and place sole on inner thigh or calf'),
          evaluateCheck('Standing Leg Strong', standingKneeAngle, 175, 'Keep supporting leg straight and grounded'),
          evaluateCheck('Spine Aligned', (lHipAngle + rHipAngle) / 2, 170, 'Keep torso upright and pelvis level')
        ];
        break;
      }

      // 3. Utkatasana (Chair Pose)
      case 3:
        asanaName = 'Utkatasana (Chair Pose)';
        checks = [
          evaluateCheck('Knee Squat Angle', (lKneeAngle + rKneeAngle) / 2, 100, 'Sink hips down and bend knees toward 90°'),
          evaluateCheck('Hip Hinge', (lHipAngle + rHipAngle) / 2, 110, 'Hinge at the hips keeping back straight'),
          evaluateCheck('Arms Reaching High', (lShoulderAngle + rShoulderAngle) / 2, 155, 'Reach arms high diagonal past ears')
        ];
        break;

      // 4. Trikonasana (Triangle Pose)
      case 4:
        asanaName = 'Trikonasana (Triangle Pose)';
        checks = [
          evaluateCheck('Both Knees Straight', (lKneeAngle + rKneeAngle) / 2, 175, 'Keep both knees straight and engaged'),
          evaluateCheck('Lateral Torso Reach', Math.min(lHipAngle, rHipAngle), 110, 'Extend spine sideways over front leg'),
          evaluateCheck('Arm Span', (lShoulderAngle + rShoulderAngle) / 2, 155, 'Reach top arm straight up toward the sky')
        ];
        break;

      // 5. Virabhadrasana I (Warrior I)
      case 5: {
        asanaName = 'Virabhadrasana I (Warrior I)';
        const frontKnee = Math.min(lKneeAngle, rKneeAngle);
        const backKnee = Math.max(lKneeAngle, rKneeAngle);
        checks = [
          evaluateCheck('Front Knee Lunge', frontKnee, 95, 'Bend front knee deeper until thigh is nearly parallel to floor'),
          evaluateCheck('Back Leg Straight', backKnee, 170, 'Press back heel down and straighten back leg'),
          evaluateCheck('Arms Overhead', (lShoulderAngle + rShoulderAngle) / 2, 168, 'Reach both arms overhead with palms facing')
        ];
        break;
      }

      // 6. Virabhadrasana II (Warrior II)
      case 6: {
        asanaName = 'Virabhadrasana II (Warrior II)';
        const frontKnee = Math.min(lKneeAngle, rKneeAngle);
        const backKnee = Math.max(lKneeAngle, rKneeAngle);
        checks = [
          evaluateCheck('Front Knee Depth', frontKnee, 95, 'Bend front knee to 90° stacked over ankle'),
          evaluateCheck('Back Leg Locked', backKnee, 172, 'Keep back leg completely straight'),
          evaluateCheck('Horizontal Arms', (lShoulderAngle + rShoulderAngle) / 2, 95, 'Raise both arms parallel to the floor at shoulder height')
        ];
        break;
      }

      // 7. Adho Mukha Svanasana (Downward Dog)
      case 7:
        asanaName = 'Adho Mukha Svanasana (Downward Dog)';
        checks = [
          evaluateCheck('Hips Peak (Inverted V)', (lHipAngle + rHipAngle) / 2, 85, 'Lift tailbone high toward the ceiling in an inverted V'),
          evaluateCheck('Arms Straight', (lElbowAngle + rElbowAngle) / 2, 170, 'Press through hands and lengthen arms and spine'),
          evaluateCheck('Legs Long', (lKneeAngle + rKneeAngle) / 2, 168, 'Draw heels down and straighten knees gently')
        ];
        break;

      // 8. Bhujangasana (Cobra Pose)
      case 8:
        asanaName = 'Bhujangasana (Cobra Pose)';
        checks = [
          evaluateCheck('Chest Arch Lift', (lHipAngle + rHipAngle) / 2, 140, 'Anchor hips to floor and lift chest with back muscles'),
          evaluateCheck('Elbows Supporting', (lElbowAngle + rElbowAngle) / 2, 135, 'Keep elbows slightly bent hugging ribcage')
        ];
        break;

      // 9. Balasana (Child\'s Pose)
      case 9:
        asanaName = "Balasana (Child's Pose)";
        checks = [
          evaluateCheck('Hips Fold to Heels', (lKneeAngle + rKneeAngle) / 2, 50, 'Sink hips back onto heels and rest forehead down'),
          evaluateCheck('Torso Relaxed', (lHipAngle + rHipAngle) / 2, 45, 'Rest chest softly over thighs and breathe deeply')
        ];
        break;

      // 10. Paschimottanasana (Seated Forward Bend)
      case 10:
        asanaName = 'Paschimottanasana (Forward Bend)';
        checks = [
          evaluateCheck('Legs Flat & Straight', (lKneeAngle + rKneeAngle) / 2, 175, 'Keep both legs flat on floor with toes flexed up'),
          evaluateCheck('Hip Flexion Hinge', (lHipAngle + rHipAngle) / 2, 75, 'Hinge from your hips reaching hands towards feet')
        ];
        break;

      // 11. Setu Bandhasana (Bridge Pose)
      case 11:
        asanaName = 'Setu Bandhasana (Bridge Pose)';
        checks = [
          evaluateCheck('Knee Support', (lKneeAngle + rKneeAngle) / 2, 90, 'Plant feet hip-width under knees'),
          evaluateCheck('Hips Lifted High', (lHipAngle + rHipAngle) / 2, 168, 'Press through heels to lift hips in line with shoulders')
        ];
        break;

      // 12. Savasana (Corpse Pose)
      case 12:
      default:
        asanaName = 'Savasana (Relaxation Pose)';
        checks = [
          evaluateCheck('Total Stillness & Alignment', (lHipAngle + rHipAngle) / 2, 178, 'Lie completely flat on your back and relax all muscles'),
          evaluateCheck('Limbs Open', (lKneeAngle + rKneeAngle) / 2, 178, 'Let feet fall open naturally, palms facing up')
        ];
        break;
    }

    // Compute aggregate accuracy (average of check scores)
    const rawAccuracy = Math.round(
      checks.reduce((acc, c) => acc + c.score, 0) / Math.max(1, checks.length)
    );

    // Exponential smoothing for steady UI meter
    this.smoothedAccuracy = this.smoothedAccuracy === 0 ? rawAccuracy : Math.round(this.smoothedAccuracy * 0.75 + rawAccuracy * 0.25);
    const accuracy = this.smoothedAccuracy;

    // Pick top corrective cue
    const failedCheck = checks.find((c) => !c.isSatisfied);
    const primaryCue = failedCheck ? failedCheck.cueIfFailed : '✨ Perfect alignment! Hold steady!';

    const isGoodForm = accuracy >= 75;

    // 5-second Hold Timer State Machine
    let holdTimeSeconds = 0;
    if (isGoodForm) {
      if (this.holdStartTime === 0) {
        this.holdStartTime = Date.now();
      }
      const elapsedMs = Date.now() - this.holdStartTime;
      holdTimeSeconds = parseFloat(Math.min(5, elapsedMs / 1000).toFixed(1));

      if (holdTimeSeconds >= 5) {
        this.isMastered = true;
      }
    } else if (accuracy < 70) {
      // Forgiving buffer: don't immediately cancel if accuracy drops slightly to 72%
      this.holdStartTime = 0;
      this.isMastered = false;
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
