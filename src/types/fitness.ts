export type ExerciseType =
  | 'squats'
  | 'pushups'
  | 'bicep_curls'
  | 'plank'
  | 'lunge'
  | 'deadlift'
  | 'burpee'
  | 'shoulder_press'
  | 'crunch'
  | 'jumping_jacks'
  | 'mountain_climber'
  | 'glute_bridge';

export interface ExerciseInfo {
  id: ExerciseType;
  name: string;
  badge: string;
  category?: 'Legs' | 'Chest' | 'Arms' | 'Core' | 'Full Body' | 'Cardio';
  equipment?: 'Bodyweight' | 'Dumbbells';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  primaryMuscles: string[];
  caloriesPerRep: number; // or per second for isometric exercises like plank
  description: string;
  howToSteps: string[];
  commonMistakes: string[];
  setsAndReps?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  hasLiveTracker?: boolean; // squats, pushups, bicep_curls
  targetAngleThresholds?: {
    startAngle: number;
    targetAngle: number;
    hysteresis: number;
  };
}

export interface RepAnalysis {
  currentAngle: number;
  targetAngle: number;
  progressPercent: number; // 0 to 100% through the rep movement
  state: 'up' | 'down' | 'transition';
  reps: number;
  feedback: string;
  formScore: number; // 0 to 100
  isInGoodForm: boolean;
}

export interface CustomAudioTrack {
  id: string;
  name: string;
  url: string;
  type: 'rep' | 'motivation' | 'complete';
}
