export type ExerciseType = 
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Gym'
  | 'Yoga'
  | 'Swimming'
  | 'Other';

export interface Activity {
  id: string;
  title: string;
  type: ExerciseType;
  durationMinutes: number;
  caloriesBurned: number;
  steps?: number;
  distanceKm?: number;
  date: string; // ISO string 'YYYY-MM-DD'
  time: string; // 'HH:MM'
  notes?: string;
  createdAt: number;
}

export interface UserGoals {
  dailySteps: number;
  dailyCalories: number;
  dailyWorkoutMinutes: number;
  dailyWaterMl: number;
}

export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  heightCm: number;
  weightKg: number;
  targetWeightKg?: number;
  fitnessLevel: FitnessLevel;
  goals: UserGoals;
}

export interface WeightLog {
  id: string;
  date: string; // 'YYYY-MM-DD'
  weightKg: number;
  notes?: string;
}

export interface WaterLog {
  date: string; // 'YYYY-MM-DD'
  amountMl: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlockedAt?: string;
  category: 'streak' | 'steps' | 'calories' | 'workouts' | 'water';
  progress: number; // 0 to 100
  unlocked: boolean;
}

export interface DailySummary {
  date: string;
  totalSteps: number;
  totalCalories: number;
  totalDurationMinutes: number;
  workoutCount: number;
  waterMl: number;
}

export interface ExerciseRecommendation {
  id: string;
  title: string;
  category: ExerciseType;
  duration: string;
  intensity: 'Low' | 'Moderate' | 'High';
  caloriesEstimate: number;
  description: string;
  forFitnessLevel: FitnessLevel[];
  suitableForBmi: ('Underweight' | 'Normal' | 'Overweight' | 'Obese')[];
}
