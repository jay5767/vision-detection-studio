import { ExerciseType, ExerciseInfo, RepAnalysis } from '../types/fitness';
import { calculateAngle } from './drawingUtils';

export const EXERCISE_DEFINITIONS: Record<ExerciseType, ExerciseInfo> = {
  squats: {
    id: 'squats',
    name: 'Squats',
    badge: 'Legs & Glutes',
    category: 'Legs',
    difficulty: 'Beginner',
    primaryMuscles: ['Quadriceps', 'Hamstrings', 'Glutes', 'Core'],
    caloriesPerRep: 0.32,
    description: 'Fundamental lower body compound exercise targeting quads, glutes, and core stability.',
    howToSteps: [
      'Stand with feet shoulder-width apart, toes pointing slightly outward.',
      'Engage your core, keep chest high, and look straight ahead.',
      'Hinge hips backward and bend knees until thighs are at least parallel to the floor (≤ 90°).',
      'Drive through your heels to return to standing position and squeeze glutes at the top.'
    ],
    commonMistakes: [
      'Knees caving inward (keep knees tracking over toes).',
      'Not squatting deep enough (aim for 90° knee angle).',
      'Rounding the lower back or leaning excessively forward.'
    ],
    targetAngleThresholds: {
      startAngle: 160,
      targetAngle: 95,
      hysteresis: 15
    }
  },
  pushups: {
    id: 'pushups',
    name: 'Push-ups',
    badge: 'Chest & Arms',
    category: 'Chest',
    difficulty: 'Intermediate',
    primaryMuscles: ['Chest (Pectorals)', 'Triceps', 'Anterior Deltoids', 'Core'],
    caloriesPerRep: 0.38,
    description: 'Classic upper-body bodyweight movement building pushing strength and core endurance.',
    howToSteps: [
      'Place hands slightly wider than shoulder-width, fingers pointing forward.',
      'Form a straight rigid plank line from heels to head.',
      'Lower your body by bending elbows until chest nearly touches the floor (elbows ≤ 90°).',
      'Press firmly through palms to full arm extension without arching back.'
    ],
    commonMistakes: [
      'Sagging hips or piking buttocks into the air.',
      'Elbows flaring out too wide at 90 degrees (tuck elbows to ~45°).',
      'Incomplete range of motion (not going all the way down).'
    ],
    targetAngleThresholds: {
      startAngle: 150,
      targetAngle: 90,
      hysteresis: 15
    }
  },
  bicep_curls: {
    id: 'bicep_curls',
    name: 'Bicep Curls',
    badge: 'Arms & Biceps',
    category: 'Arms',
    difficulty: 'Beginner',
    primaryMuscles: ['Biceps Brachii', 'Brachialis', 'Forearms'],
    caloriesPerRep: 0.22,
    description: 'Isolation exercise focusing on bicep hypertrophy and elbow flexion power.',
    howToSteps: [
      'Stand upright with elbows pinned close to your torso.',
      'Start with arms fully extended holding dumbbells or hands closed.',
      'Curl the forearms upward toward shoulders while contracting biceps (angle ≤ 50°).',
      'Lower in a slow, controlled manner back to full extension.'
    ],
    commonMistakes: [
      'Swinging your torso or using momentum to lift.',
      'Letting elbows drift forward away from the ribcage.',
      'Dropping weights too fast without resisting the eccentric phase.'
    ],
    targetAngleThresholds: {
      startAngle: 145,
      targetAngle: 58,
      hysteresis: 15
    }
  },
  jumping_jacks: {
    id: 'jumping_jacks',
    name: 'Jumping Jacks',
    badge: 'Cardio & Agility',
    category: 'Cardio',
    difficulty: 'Beginner',
    primaryMuscles: ['Calves', 'Deltoids', 'Core', 'Cardiovascular System'],
    caloriesPerRep: 0.20,
    description: 'High-energy full-body calisthenic movement elevating heart rate and burning calories.',
    howToSteps: [
      'Stand straight with feet together and arms resting at your sides.',
      'In a single motion, jump feet outward beyond shoulder-width while raising arms overhead.',
      'Clap or touch hands overhead at the peak.',
      'Jump back to starting position with feet together and arms at sides.'
    ],
    commonMistakes: [
      'Landing heavily on flat feet (land softly on the balls of your feet).',
      'Incomplete arm range (arms should reach fully overhead).',
      'Irregular jumping rhythm.'
    ],
    targetAngleThresholds: {
      startAngle: 35,
      targetAngle: 135,
      hysteresis: 20
    }
  },
  shoulder_press: {
    id: 'shoulder_press',
    name: 'Shoulder Press',
    badge: 'Deltoids & Traps',
    category: 'Arms',
    difficulty: 'Intermediate',
    primaryMuscles: ['Anterior & Lateral Deltoids', 'Triceps', 'Upper Trapezius'],
    caloriesPerRep: 0.35,
    description: 'Vertical pushing movement targeting overhead power and shoulder cap development.',
    howToSteps: [
      'Hold hands at ear level with elbows bent at 90° angles.',
      'Press hands vertically overhead until arms are fully locked out (angle ≥ 160°).',
      'Lower with control back to 90° starting position.'
    ],
    commonMistakes: [
      'Excessively arching lower back when pressing.',
      'Not locking out overhead.',
      'Pressing forward instead of straight overhead.'
    ],
    targetAngleThresholds: {
      startAngle: 90,
      targetAngle: 160,
      hysteresis: 15
    }
  },
  plank: {
    id: 'plank',
    name: 'Plank Hold',
    badge: 'Core & Stability',
    category: 'Core',
    difficulty: 'Beginner',
    primaryMuscles: ['Rectus Abdominis', 'Transverse Abdominis', 'Obliques', 'Shoulders'],
    caloriesPerRep: 0.15, // per second
    description: 'Isometric core strengthening exercise creating whole-body tension and spinal stability.',
    howToSteps: [
      'Plant forearms under shoulders with elbows bent at 90 degrees.',
      'Extend legs straight back, resting on the balls of your feet.',
      'Squeeze glutes, brace abdominals tightly, and maintain a dead-straight line from head to heels.',
      'Hold the position steadily while maintaining normal breathing.'
    ],
    commonMistakes: [
      'Sagging hips towards the floor causing lower back strain.',
      'Piking buttocks up into a mountain shape.',
      'Holding breath instead of diaphragmatic breathing.'
    ],
    targetAngleThresholds: {
      startAngle: 180,
      targetAngle: 175,
      hysteresis: 10
    }
  },
  lunge: {
    id: 'lunge',
    name: 'Walking Lunges',
    badge: 'Unilateral Legs',
    category: 'Legs',
    difficulty: 'Intermediate',
    primaryMuscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
    caloriesPerRep: 0.35,
    description: 'Unilateral compound lower-body movement improving balance, hip mobility, and single-leg drive.',
    howToSteps: [
      'Stand upright with hands on hips or at your sides.',
      'Step forward with one leg until both knees are bent at roughly 90 degrees.',
      'Ensure the front knee stays above the ankle without sliding past toes.',
      'Push through front heel to return to start or step directly into the next lunge.'
    ],
    commonMistakes: [
      'Front knee collapsing inward or driving too far past the toes.',
      'Torso leaning excessively forward.',
      'Banging the trailing knee hard into the ground.'
    ],
    targetAngleThresholds: {
      startAngle: 170,
      targetAngle: 90,
      hysteresis: 15
    }
  },
  deadlift: {
    id: 'deadlift',
    name: 'Romanian Deadlift',
    badge: 'Posterior Chain',
    category: 'Legs',
    difficulty: 'Intermediate',
    primaryMuscles: ['Hamstrings', 'Gluteus Maximus', 'Erector Spinae', 'Lats'],
    caloriesPerRep: 0.45,
    description: 'Hip-hinge movement developing tremendous posterior chain strength and protecting the lumbar spine.',
    howToSteps: [
      'Stand with feet hip-width apart holding weights in front of thighs.',
      'Keep knees soft with a slight bend, hinge at the hips by pushing them backwards.',
      'Lower weights along shins while keeping back flat and lats tight.',
      'Contract hamstrings and drive hips forward to return to standing.'
    ],
    commonMistakes: [
      'Rounding the spine or letting shoulders slump forward.',
      'Squatting down instead of hinging hips back.',
      'Hyperextending the lower back at the top.'
    ],
    targetAngleThresholds: {
      startAngle: 170,
      targetAngle: 110,
      hysteresis: 15
    }
  },
  burpee: {
    id: 'burpee',
    name: 'Burpees',
    badge: 'Full Body Metabolic',
    category: 'Full Body',
    difficulty: 'Advanced',
    primaryMuscles: ['Chest', 'Quadriceps', 'Core', 'Cardiovascular System'],
    caloriesPerRep: 0.75,
    description: 'Explosive full-body calisthenic exercise combining a squat, push-up, and vertical jump.',
    howToSteps: [
      'From standing, drop into a deep squat and place hands on the floor.',
      'Kick feet back into a plank position and immediately perform a push-up.',
      'Jump feet back in towards hands to return to squat.',
      'Explosively jump vertically into the air with arms reaching overhead.'
    ],
    commonMistakes: [
      'Sagging hips during the plank transition.',
      'Skipping the push-up or vertical jump phase.',
      'Landing stiff-legged after the jump.'
    ],
    targetAngleThresholds: {
      startAngle: 170,
      targetAngle: 85,
      hysteresis: 20
    }
  },
  crunch: {
    id: 'crunch',
    name: 'Abdominal Crunches',
    badge: 'Upper Abs',
    category: 'Core',
    difficulty: 'Beginner',
    primaryMuscles: ['Rectus Abdominis', 'Obliques'],
    caloriesPerRep: 0.18,
    description: 'Targeted core exercise isolating the abdominal wall through spinal flexion.',
    howToSteps: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Place hands gently behind ears without pulling on the neck.',
      'Curl shoulders towards pelvis, flexing the abdomen tightly.',
      'Lower back down under control without letting shoulder blades relax completely.'
    ],
    commonMistakes: [
      'Yanking neck forward with hands.',
      'Using momentum instead of controlled abdominal contraction.',
      'Lifting entire lower back off floor (that is a sit-up, not a crunch).'
    ],
    targetAngleThresholds: {
      startAngle: 170,
      targetAngle: 130,
      hysteresis: 15
    }
  },
  mountain_climber: {
    id: 'mountain_climber',
    name: 'Mountain Climbers',
    badge: 'Cardio Core',
    category: 'Cardio',
    difficulty: 'Intermediate',
    primaryMuscles: ['Hip Flexors', 'Abdominals', 'Deltoids', 'Quadriceps'],
    caloriesPerRep: 0.28,
    description: 'Dynamic plank-based conditioning exercise building rotational core strength and conditioning.',
    howToSteps: [
      'Start in a rigid high plank position with shoulders stacked over wrists.',
      'Drive right knee forward toward chest without raising hips.',
      'Quickly switch legs, driving left knee forward as right returns to plank.',
      'Maintain a fast, rhythmic running pace.'
    ],
    commonMistakes: [
      'Bouncing hips up and down.',
      'Letting shoulders drift behind wrists.',
      'Shortening range of motion.'
    ],
    targetAngleThresholds: {
      startAngle: 160,
      targetAngle: 75,
      hysteresis: 15
    }
  },
  glute_bridge: {
    id: 'glute_bridge',
    name: 'Glute Bridges',
    badge: 'Glutes & Pelvis',
    category: 'Legs',
    difficulty: 'Beginner',
    primaryMuscles: ['Gluteus Maximus', 'Hamstrings', 'Transverse Abdominis'],
    caloriesPerRep: 0.25,
    description: 'Floor hip extension movement activating glute fibers and improving pelvic alignment.',
    howToSteps: [
      'Lie face up with knees bent and feet flat on the floor hip-width apart.',
      'Drive through heels to lift hips until knees, hips, and shoulders form a straight line.',
      'Squeeze glutes hard at the top for 1 full second.',
      'Lower hips slowly without completely resting on the floor between reps.'
    ],
    commonMistakes: [
      'Over-arching lumbar spine instead of driving with glutes.',
      'Pushing through toes instead of heels.',
      'Knees falling outward or inward.'
    ],
    targetAngleThresholds: {
      startAngle: 120,
      targetAngle: 158,
      hysteresis: 12
    }
  }
};

// Rep state tracking class with visibility checks, form analysis & bounce guard
export class RepTracker {
  private exercise: ExerciseType = 'squats';
  private repCount: number = 0;
  private state: 'up' | 'down' | 'transition' = 'up';
  private lastAngle: number = 180;
  private smoothedAngle: number = 180;
  private goodFormHistory: boolean[] = [];
  private plankHoldStartMs: number = 0;
  private lastRepAtMs: number = 0;

  constructor(exercise: ExerciseType) {
    this.setExercise(exercise);
  }

  private isLowToHighExercise(ex: ExerciseType): boolean {
    return ex === 'shoulder_press' || ex === 'jumping_jacks' || ex === 'glute_bridge';
  }

  private isArmFocusedExercise(ex: ExerciseType): boolean {
    return ex === 'pushups' || ex === 'bicep_curls' || ex === 'shoulder_press' || ex === 'jumping_jacks';
  }

  private areVisible(points: Array<{ visibility?: number } | undefined>, minVis: number = 0.4): boolean {
    return points.every((p) => p && (p.visibility ?? 0.85) >= minVis);
  }

  public setExercise(exercise: ExerciseType) {
    this.exercise = exercise;
    this.repCount = 0;
    this.state = this.isLowToHighExercise(exercise) ? 'down' : 'up';
    const def = EXERCISE_DEFINITIONS[exercise];
    this.lastAngle = def?.targetAngleThresholds?.startAngle ?? 170;
    this.smoothedAngle = this.lastAngle;
    this.goodFormHistory = [];
    this.plankHoldStartMs = 0;
    this.lastRepAtMs = 0;
  }

  public getRepCount(): number {
    return this.repCount;
  }

  public reset(): void {
    this.repCount = 0;
    this.state = this.isLowToHighExercise(this.exercise) ? 'down' : 'up';
    const def = EXERCISE_DEFINITIONS[this.exercise];
    this.smoothedAngle = def?.targetAngleThresholds?.startAngle ?? 170;
    this.goodFormHistory = [];
    this.plankHoldStartMs = 0;
    this.lastRepAtMs = 0;
  }

  // Analyzes landmarks frame-by-frame and returns accurate angle, reps & form score
  public update(landmarks: any[]): RepAnalysis {
    const cfg = EXERCISE_DEFINITIONS[this.exercise];
    const thresholds = cfg?.targetAngleThresholds || { startAngle: 160, targetAngle: 90, hysteresis: 15 };
    const prevFormScore =
      this.goodFormHistory.length > 0
        ? Math.round((this.goodFormHistory.filter(Boolean).length / this.goodFormHistory.length) * 100)
        : 100;

    if (!landmarks || landmarks.length < 33) {
      return {
        currentAngle: Math.round(this.smoothedAngle),
        targetAngle: thresholds.targetAngle,
        progressPercent: 0,
        state: this.state,
        reps: this.repCount,
        feedback: 'Position your body in camera frame',
        formScore: prevFormScore,
        isInGoodForm: false
      };
    }

    // Pick best visible side using the active joints for this exercise
    const useArmVis = this.isArmFocusedExercise(this.exercise);
    const leftVis = useArmVis
      ? (landmarks[11]?.visibility ?? 0) + (landmarks[13]?.visibility ?? 0) + (landmarks[15]?.visibility ?? 0)
      : (landmarks[23]?.visibility ?? 0) + (landmarks[25]?.visibility ?? 0) + (landmarks[27]?.visibility ?? 0);
    const rightVis = useArmVis
      ? (landmarks[12]?.visibility ?? 0) + (landmarks[14]?.visibility ?? 0) + (landmarks[16]?.visibility ?? 0)
      : (landmarks[24]?.visibility ?? 0) + (landmarks[26]?.visibility ?? 0) + (landmarks[28]?.visibility ?? 0);
    const useLeft = leftVis >= rightVis;

    const shoulder = useLeft ? landmarks[11] : landmarks[12];
    const elbow = useLeft ? landmarks[13] : landmarks[14];
    const wrist = useLeft ? landmarks[15] : landmarks[16];
    const hip = useLeft ? landmarks[23] : landmarks[24];
    const knee = useLeft ? landmarks[25] : landmarks[26];
    const ankle = useLeft ? landmarks[27] : landmarks[28];

    // Check required landmark visibility so off-screen joints don't count phantom reps
    let requiredVisible = true;
    let visibilityHint = 'Step back so full active joints are visible';
    if (this.exercise === 'bicep_curls' || this.exercise === 'shoulder_press' || this.exercise === 'pushups') {
      requiredVisible = this.areVisible([shoulder, elbow, wrist]);
      visibilityHint = 'Keep shoulder, elbow & wrist visible in frame';
    } else if (this.exercise === 'jumping_jacks') {
      requiredVisible = this.areVisible([shoulder, wrist, hip]);
      visibilityHint = 'Step back so shoulders, hips & wrists are visible';
    } else if (this.exercise === 'squats' || this.exercise === 'burpee' || this.exercise === 'glute_bridge') {
      requiredVisible = this.areVisible([hip, knee, ankle]);
      visibilityHint = 'Step back so hips, knees & ankles are visible';
    } else if (this.exercise === 'lunge') {
      const lOk = this.areVisible([landmarks[23], landmarks[25], landmarks[27]]);
      const rOk = this.areVisible([landmarks[24], landmarks[26], landmarks[28]]);
      requiredVisible = lOk || rOk;
      visibilityHint = 'Keep hips, knees & ankles visible in frame';
    } else {
      requiredVisible = this.areVisible([shoulder, hip, knee]);
      visibilityHint = 'Keep torso, hips & knees visible in frame';
    }

    if (!requiredVisible) {
      if (this.exercise === 'plank') this.plankHoldStartMs = 0;
      return {
        currentAngle: Math.round(this.smoothedAngle),
        targetAngle: thresholds.targetAngle,
        progressPercent: 0,
        state: this.state,
        reps: this.repCount,
        feedback: visibilityHint,
        formScore: prevFormScore,
        isInGoodForm: false
      };
    }

    let measuredAngle = 180;
    let feedback = '';
    let isInGoodForm = true;
    let lockoutPoseValid = true;

    switch (this.exercise) {
      case 'squats': {
        measuredAngle = calculateAngle(hip, knee, ankle);
        const torsoAngle = this.areVisible([shoulder, hip, knee]) ? calculateAngle(shoulder, hip, knee) : 90;
        isInGoodForm = torsoAngle >= 48; // Prevent excessive forward folding
        if (!isInGoodForm) {
          feedback = 'Keep chest upright during squat';
        } else if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '🔥 Great Depth! Drive up!';
        } else if (measuredAngle < 130) {
          feedback = 'Go lower — aim near 90°';
        } else {
          feedback = 'Squat down smoothly';
        }
        break;
      }

      case 'pushups': {
        measuredAngle = calculateAngle(shoulder, elbow, wrist);
        if (this.areVisible([shoulder, hip, ankle], 0.35)) {
          const bodyLine = calculateAngle(shoulder, hip, ankle);
          isInGoodForm = bodyLine >= 145;
        }
        if (!isInGoodForm) {
          feedback = 'Keep body straight — avoid hip sag';
        } else if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '🔥 Chest low! Push up!';
        } else if (measuredAngle < 125) {
          feedback = 'Lower chest closer to ground';
        } else {
          feedback = 'Lower body slowly with control';
        }
        break;
      }

      case 'bicep_curls': {
        measuredAngle = calculateAngle(shoulder, elbow, wrist);
        const torsoSwing = Math.abs((elbow.x ?? 0) - (shoulder.x ?? 0));
        isInGoodForm = torsoSwing < 0.16;
        if (!isInGoodForm) {
          feedback = 'Pin elbows close to your sides';
        } else if (measuredAngle <= thresholds.targetAngle + 4) {
          feedback = '💪 Squeeze peak bicep!';
        } else if (measuredAngle < 105) {
          feedback = 'Keep curling toward shoulder';
        } else {
          feedback = 'Curl forearm up smoothly';
        }
        break;
      }

      case 'jumping_jacks': {
        measuredAngle = calculateAngle(hip, shoulder, wrist);
        // Require wrists at or above shoulder height for true top reach
        lockoutPoseValid = wrist.y <= shoulder.y + 0.05;
        isInGoodForm = Math.abs((landmarks[15]?.y ?? 0) - (landmarks[16]?.y ?? 0)) < 0.22;
        if (measuredAngle >= thresholds.targetAngle && lockoutPoseValid) {
          feedback = '⚡ Hands high! Jump back down';
        } else {
          feedback = 'Jump outward & raise arms overhead';
        }
        break;
      }

      case 'shoulder_press': {
        measuredAngle = calculateAngle(shoulder, elbow, wrist);
        // Must have wrist above shoulder so resting arms at sides (175°) never triggers lockout!
        lockoutPoseValid = wrist.y < shoulder.y - 0.05;
        isInGoodForm = Math.abs((elbow.x ?? 0) - (shoulder.x ?? 0)) < 0.25;
        if (!lockoutPoseValid && measuredAngle > 140) {
          feedback = 'Raise hands to shoulder level to start';
        } else if (measuredAngle >= thresholds.targetAngle - 5 && lockoutPoseValid) {
          feedback = '⚡ Locked out overhead! Lower smoothly';
        } else if (measuredAngle > 120 && lockoutPoseValid) {
          feedback = 'Press all the way overhead';
        } else {
          feedback = 'Press straight up from shoulders';
        }
        break;
      }

      case 'plank': {
        const endPt = this.areVisible([ankle], 0.35) ? ankle : knee;
        measuredAngle = calculateAngle(shoulder, hip, endPt);
        isInGoodForm = measuredAngle >= 152;
        feedback = isInGoodForm
          ? '🔥 Rock-solid plank! Hold core tight!'
          : 'Align hips with shoulders & legs';
        break;
      }

      case 'lunge': {
        const lOk = this.areVisible([landmarks[23], landmarks[25], landmarks[27]]);
        const rOk = this.areVisible([landmarks[24], landmarks[26], landmarks[28]]);
        const lKnee = lOk ? calculateAngle(landmarks[23], landmarks[25], landmarks[27]) : 180;
        const rKnee = rOk ? calculateAngle(landmarks[24], landmarks[26], landmarks[28]) : 180;
        measuredAngle = Math.min(lKnee, rKnee);
        isInGoodForm = Math.abs((shoulder.x ?? 0) - (hip.x ?? 0)) < 0.16;
        if (!isInGoodForm) {
          feedback = 'Keep torso tall over hips';
        } else if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '🔥 Great lunge depth! Push up!';
        } else {
          feedback = 'Step & bend front knee to ~90°';
        }
        break;
      }

      case 'deadlift': {
        measuredAngle = calculateAngle(shoulder, hip, knee);
        isInGoodForm = measuredAngle >= 70;
        if (!isInGoodForm) {
          feedback = 'Avoid rounding too low — brace core';
        } else if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '🔥 Strong hinge! Drive hips forward!';
        } else {
          feedback = 'Hinge hips back with flat spine';
        }
        break;
      }

      case 'burpee': {
        measuredAngle = calculateAngle(hip, knee, ankle);
        isInGoodForm = measuredAngle >= 45;
        if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '🔥 Kick back, then jump up!';
        } else {
          feedback = 'Drop into deep squat position';
        }
        break;
      }

      case 'crunch': {
        measuredAngle = calculateAngle(shoulder, hip, knee);
        isInGoodForm = measuredAngle >= 55 && measuredAngle <= 178;
        if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '💪 Squeeze upper abs!';
        } else {
          feedback = 'Curl shoulders toward knees';
        }
        break;
      }

      case 'mountain_climber': {
        const lOk = this.areVisible([landmarks[11], landmarks[23], landmarks[25]]);
        const rOk = this.areVisible([landmarks[12], landmarks[24], landmarks[26]]);
        const lHip = lOk ? calculateAngle(landmarks[11], landmarks[23], landmarks[25]) : 180;
        const rHip = rOk ? calculateAngle(landmarks[12], landmarks[24], landmarks[26]) : 180;
        measuredAngle = Math.min(lHip, rHip);
        isInGoodForm = (hip.y ?? 0.5) > (shoulder.y ?? 0.5) - 0.12;
        if (!isInGoodForm) {
          feedback = 'Keep hips low in high plank';
        } else if (measuredAngle <= thresholds.targetAngle + 5) {
          feedback = '⚡ Fast knee drive! Switch legs!';
        } else {
          feedback = 'Drive knee toward chest';
        }
        break;
      }

      case 'glute_bridge': {
        measuredAngle = calculateAngle(shoulder, hip, knee);
        isInGoodForm = measuredAngle <= 185;
        if (measuredAngle >= thresholds.targetAngle - 4) {
          feedback = '🔥 Squeeze glutes at top!';
        } else {
          feedback = 'Lift hips toward ceiling';
        }
        break;
      }
    }

    // Exponential smoothing to eliminate camera flutter
    this.smoothedAngle = this.smoothedAngle * 0.62 + measuredAngle * 0.38;
    const angle = Math.round(this.smoothedAngle);

    let progressPercent = 0;
    const startA = thresholds.startAngle;
    const targetA = thresholds.targetAngle;
    const nowMs = Date.now();

    if (this.exercise === 'plank') {
      // Isometric hold: every 3 seconds of solid form counts as 1 interval/rep
      progressPercent = Math.min(100, Math.max(0, Math.round(((angle - 130) / 50) * 100)));
      if (angle >= 152) {
        if (this.plankHoldStartMs === 0) {
          this.plankHoldStartMs = nowMs;
        } else if (nowMs - this.plankHoldStartMs >= 3000) {
          this.repCount++;
          this.plankHoldStartMs = nowMs;
          feedback = `🔥 ${this.repCount * 3}s Plank Hold!`;
        }
      } else {
        this.plankHoldStartMs = 0;
      }
    } else if (!this.isLowToHighExercise(this.exercise)) {
      const totalRange = Math.max(10, startA - targetA);
      progressPercent = Math.min(100, Math.max(0, Math.round(((startA - angle) / totalRange) * 100)));

      if (this.state === 'up' && angle <= targetA + 5) {
        this.state = 'down';
      } else if (this.state === 'down' && angle >= startA - 12) {
        if (nowMs - this.lastRepAtMs >= 380) {
          this.state = 'up';
          this.repCount++;
          this.lastRepAtMs = nowMs;
          feedback = `🎉 Rep ${this.repCount} Complete!`;
        }
      }
    } else {
      const totalRange = Math.max(10, targetA - startA);
      progressPercent = Math.min(100, Math.max(0, Math.round(((angle - startA) / totalRange) * 100)));

      if (this.state === 'down' && angle >= targetA - 5 && lockoutPoseValid) {
        this.state = 'up';
      } else if (this.state === 'up' && angle <= startA + 15) {
        if (nowMs - this.lastRepAtMs >= 380) {
          this.state = 'down';
          this.repCount++;
          this.lastRepAtMs = nowMs;
          feedback = `🎉 Rep ${this.repCount} Complete!`;
        }
      }
    }

    this.goodFormHistory.push(isInGoodForm);
    if (this.goodFormHistory.length > 50) this.goodFormHistory.shift();
    const formScore = Math.round(
      (this.goodFormHistory.filter(Boolean).length / Math.max(1, this.goodFormHistory.length)) * 100
    );

    return {
      currentAngle: angle,
      targetAngle: targetA,
      progressPercent,
      state: this.state,
      reps: this.repCount,
      feedback,
      formScore,
      isInGoodForm
    };
  }
}

export interface GymSoundOption {
  id: string;
  label: string;
  url: string | null; // null = built-in Web Audio / Speech
}

export interface GymSoundPack {
  id: string;
  name: string;
  badge: string;
  repSoundId: string;
  motivationSoundId: string;
}

export const PERMANENT_SET_COMPLETE_SOUND = {
  id: 'respect',
  label: 'Respect+ Mission Passed (Permanent)',
  url: '/audio/gym/respect-mission.mp3'
};

export const GYM_REP_SOUND_OPTIONS: GymSoundOption[] = [
  { id: 'yes-whip', label: 'Yes! Whip Snap', url: '/audio/gym/yes-whip.mp3' },
  { id: 'rizz', label: 'Rizz Chime', url: '/audio/rizz-rep.mp3' },
  { id: 'dramatic-sting', label: 'Dramatic Sting', url: '/audio/gym/dramatic-sting.mp3' },
  { id: 'rena-alaap', label: 'Re Na Alaap', url: '/audio/gym/rena-alaap.mp3' },
  { id: 'synth', label: 'Clean Synth Ding', url: null }
];

export const GYM_MOTIVATION_SOUND_OPTIONS: GymSoundOption[] = [
  { id: 'soya-kyun-hai-tu', label: 'Soya Kyun Hai Tu (Uth Ja!)', url: '/audio/gym/soya-kyun-hai-tu.mp3' },
  { id: 'shabaash-beta', label: 'Shabaash Beta!', url: '/audio/shabaash-beta.mp3' },
  { id: 'dramatic-sting', label: 'Dramatic Sting', url: '/audio/gym/dramatic-sting.mp3' },
  { id: 'rena-alaap', label: 'Re Na Alaap', url: '/audio/gym/rena-alaap.mp3' },
  { id: 'yes-whip', label: 'Yes! Whip Snap', url: '/audio/gym/yes-whip.mp3' },
  { id: 'speech', label: 'AI Voice Coach Only', url: null }
];

export const GYM_SOUND_PACKS: GymSoundPack[] = [
  {
    id: 'meme-mode',
    name: 'Meme Grind Pack',
    badge: 'Viral',
    repSoundId: 'yes-whip',
    motivationSoundId: 'soya-kyun-hai-tu'
  },
  {
    id: 'desi-hype',
    name: 'Desi Hype Pack',
    badge: 'Rizz + Shabaash',
    repSoundId: 'rizz',
    motivationSoundId: 'shabaash-beta'
  },
  {
    id: 'drama-alaap',
    name: 'Cinema Drama Pack',
    badge: 'Dramatic',
    repSoundId: 'dramatic-sting',
    motivationSoundId: 'rena-alaap'
  },
  {
    id: 'clean-pro',
    name: 'Clean Gym Pro',
    badge: 'Minimal',
    repSoundId: 'synth',
    motivationSoundId: 'speech'
  }
];

// Web Audio API Synth Sound Generator, Sound Packs & Voice Coach
class FitnessAudioCoach {
  private audioCtx: AudioContext | null = null;
  private voiceEnabled: boolean = true;
  private customAudioMap: Map<string, HTMLAudioElement> = new Map();
  private presetAudioCache: Map<string, HTMLAudioElement> = new Map();
  private activePlaybackEl: HTMLAudioElement | null = null;
  private lastSpokenTime: number = 0;

  private activePackId: string = 'meme-mode';
  private activeRepSoundId: string = 'yes-whip';
  private activeMotivationSoundId: string = 'soya-kyun-hai-tu';

  constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      try {
        const saved = localStorage.getItem('omnivision_gym_sfx_prefs');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.packId) this.activePackId = parsed.packId;
          if (parsed.repSoundId) this.activeRepSoundId = parsed.repSoundId;
          if (parsed.motivationSoundId) this.activeMotivationSoundId = parsed.motivationSoundId;
        }
      } catch {
        // ignore storage errors
      }

      // Preload permanent Respect+ set completion audio and built-in pack options
      this.getOrLoadAudio(PERMANENT_SET_COMPLETE_SOUND.url);
      GYM_REP_SOUND_OPTIONS.forEach((opt) => {
        if (opt.url) this.getOrLoadAudio(opt.url);
      });
      GYM_MOTIVATION_SOUND_OPTIONS.forEach((opt) => {
        if (opt.url) this.getOrLoadAudio(opt.url);
      });
    }
  }

  private persistPrefs() {
    try {
      localStorage.setItem(
        'omnivision_gym_sfx_prefs',
        JSON.stringify({
          packId: this.activePackId,
          repSoundId: this.activeRepSoundId,
          motivationSoundId: this.activeMotivationSoundId
        })
      );
    } catch {
      // ignore
    }
  }

  private getOrLoadAudio(url: string): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    let el = this.presetAudioCache.get(url);
    if (!el) {
      el = new Audio(url);
      el.preload = 'auto';
      this.presetAudioCache.set(url, el);
    }
    return el;
  }

  private playAudioElement(el: HTMLAudioElement | null, interruptCurrent: boolean = true) {
    if (!el) return;
    try {
      if (interruptCurrent && this.activePlaybackEl && this.activePlaybackEl !== el) {
        this.activePlaybackEl.pause();
        this.activePlaybackEl.currentTime = 0;
      }
      el.currentTime = 0;
      this.activePlaybackEl = el;
      el.play().catch(() => {});
    } catch {
      // ignore
    }
  }

  public stopAllAudio() {
    if (this.activePlaybackEl) {
      try {
        this.activePlaybackEl.pause();
        this.activePlaybackEl.currentTime = 0;
      } catch {}
      this.activePlaybackEl = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  public getSelectionState() {
    return {
      packId: this.activePackId,
      repSoundId: this.activeRepSoundId,
      motivationSoundId: this.activeMotivationSoundId
    };
  }

  public applySoundPack(packId: string) {
    const pack = GYM_SOUND_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    this.activePackId = pack.id;
    this.activeRepSoundId = pack.repSoundId;
    this.activeMotivationSoundId = pack.motivationSoundId;
    this.customAudioMap.delete('rep');
    this.customAudioMap.delete('motivation');
    this.persistPrefs();
  }

  public setRepSoundId(soundId: string) {
    this.activeRepSoundId = soundId;
    this.activePackId = 'custom';
    this.customAudioMap.delete('rep');
    this.persistPrefs();
  }

  public setMotivationSoundId(soundId: string) {
    this.activeMotivationSoundId = soundId;
    this.activePackId = 'custom';
    this.customAudioMap.delete('motivation');
    this.persistPrefs();
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Play selected rep completion SFX (or uploaded override)
  public playRepDing() {
    const custom = this.customAudioMap.get('rep');
    if (custom) {
      this.playAudioElement(custom, false);
      return;
    }

    const opt = GYM_REP_SOUND_OPTIONS.find((o) => o.id === this.activeRepSoundId);
    if (opt?.url) {
      this.playAudioElement(this.getOrLoadAudio(opt.url), false);
      return;
    }

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // ignore
    }
  }

  // Play selected milestone cheer SFX / motivation clip
  public playMilestoneMotivation(repNumber?: number) {
    const custom = this.customAudioMap.get('motivation');
    if (custom) {
      this.playAudioElement(custom, true);
      return;
    }

    const opt = GYM_MOTIVATION_SOUND_OPTIONS.find((o) => o.id === this.activeMotivationSoundId);
    if (opt?.url) {
      this.playAudioElement(this.getOrLoadAudio(opt.url), true);
      return;
    }

    this.speakMotivation(repNumber ? `Rep ${repNumber}! Keep pushing!` : "Let's go! Keep pushing!");
  }

  // Permanent "Respect+" set completion celebration fanfare
  public playCelebrationFanfare() {
    const respectAudio = this.getOrLoadAudio(PERMANENT_SET_COMPLETE_SOUND.url);
    if (respectAudio) {
      this.playAudioElement(respectAudio, true);
      return;
    }

    const ctx = this.getAudioContext();
    if (!ctx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);

        gain.gain.setValueAtTime(0.35, ctx.currentTime + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.1);
        osc.stop(ctx.currentTime + idx * 0.1 + 0.4);
      });
    } catch {
      // ignore
    }
  }

  // Speak motivational cheer using speech synthesis
  public speakMotivation(message: string) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;

    const now = Date.now();
    if (now - this.lastSpokenTime < 1800) return; // Throttle voice triggers
    this.lastSpokenTime = now;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 1.15;
    utterance.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha')));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    window.speechSynthesis.speak(utterance);
  }

  // Set custom uploaded MP3 audio (rep or motivation; set complete stays Respect+)
  public setCustomAudio(type: 'rep' | 'motivation' | 'complete', file: File) {
    if (type === 'complete') return; // Permanent Respect+ for set completion
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    this.customAudioMap.set(type, audio);
    this.activePackId = 'custom';
    this.persistPrefs();
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
  }
}

export const fitnessAudioCoach = new FitnessAudioCoach();
