export interface YogaAsana {
  id: number;
  name: string;
  sanskritName: string;
  meaning: string;
  durationMinutes: number;
  category: 'Warm-up' | 'Standing' | 'Prone' | 'Seated' | 'Supine' | 'Pranayama' | 'Relaxation';
  description: string;
  breathingRule: string; // Saans ka niyam
  benefits: string[];
  precautions: string[]; // Savdhani
  videoQuery: string;
  fallbackEmbedUrl: string;
  youtubeSearchUrl: string;
}

export interface PranayamaPractice {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  breathingRatio: {
    inhaleSec: number;
    holdSec?: number;
    exhaleSec: number;
  };
  technique: string[];
  benefits: string[];
  cautions: string[];
  videoQuery: string;
}

export interface DanceStepItem {
  id: string;
  style: 'Bhangra' | 'Garba' | 'Dandiya Raas' | 'Bollywood Basics' | 'Kathak Basics';
  title: string;
  origin: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Energetic';
  countsBreakdown: string[];
  cues: string;
  videoQuery: string;
}

export interface WorkoutSessionLog {
  id: string;
  timestamp: number;
  type: 'fitness' | 'yoga' | 'dance' | 'music';
  title: string;
  durationMinutes: number;
  caloriesBurned: number;
  repsOrScore?: number;
  formScore?: number;
}

export interface ProgressSummary {
  totalMinutes: number;
  totalCalories: number;
  totalSessions: number;
  streakDays: number;
  lastActiveDate: string;
  logs: WorkoutSessionLog[];
}
