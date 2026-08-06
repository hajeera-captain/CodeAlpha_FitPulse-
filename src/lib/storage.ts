import { Activity, UserProfile, UserGoals, WeightLog, WaterLog, AchievementBadge, DailySummary, ExerciseType } from '../types';

const STORAGE_KEYS = {
  ACTIVITIES: 'fitpulse_activities',
  PROFILE: 'fitpulse_profile',
  WEIGHT_LOGS: 'fitpulse_weight_logs',
  WATER_LOGS: 'fitpulse_water_logs',
  THEME: 'fitpulse_theme',
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Morgan',
  age: 28,
  gender: 'female',
  heightCm: 172,
  weightKg: 68,
  targetWeightKg: 64,
  fitnessLevel: 'Intermediate',
  goals: {
    dailySteps: 10000,
    dailyCalories: 2200,
    dailyWorkoutMinutes: 45,
    dailyWaterMl: 2500,
  },
};

// Helper to format Date to local YYYY-MM-DD string
export function toLocalDateStr(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Calculate today ISO string YYYY-MM-DD in local timezone
export function getTodayStr(): string {
  return toLocalDateStr(new Date());
}

export function formatDateLabel(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDayOfWeek(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

// Generate realistic initial seed data for 14 days
export function generateSeedActivities(): Activity[] {
  const today = new Date();
  const activities: Activity[] = [];

  const typesMap: { type: ExerciseType; title: string; minDur: number; minCal: number; rateSteps?: number; distRate?: number }[] = [
    { type: 'Walking', title: 'Morning Neighborhood Walk', minDur: 30, minCal: 140, rateSteps: 110, distRate: 0.08 },
    { type: 'Running', title: 'Evening Jog in Park', minDur: 25, minCal: 280, rateSteps: 160, distRate: 0.18 },
    { type: 'Cycling', title: 'Outdoor Bike Ride', minDur: 45, minCal: 350, distRate: 0.35 },
    { type: 'Gym', title: 'Strength Training Session', minDur: 50, minCal: 320 },
    { type: 'Yoga', title: 'Power Vinyasa Flow', minDur: 40, minCal: 180 },
    { type: 'Swimming', title: 'Freestyle Lap Swimming', minDur: 30, minCal: 300, distRate: 0.05 },
  ];

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateStr(d);

    // Create 1 to 2 activities per day except day 3
    if (i === 3) continue; // Rest day

    const firstType = typesMap[i % typesMap.length];
    const dur1 = firstType.minDur + (i * 3) % 20;
    const cal1 = Math.round(firstType.minCal * (dur1 / firstType.minDur));
    const steps1 = firstType.rateSteps ? Math.round(firstType.rateSteps * dur1) : undefined;
    const dist1 = firstType.distRate ? Number((firstType.distRate * dur1).toFixed(2)) : undefined;

    activities.push({
      id: `seed-${i}-1`,
      title: firstType.title,
      type: firstType.type as ExerciseType,
      durationMinutes: dur1,
      caloriesBurned: cal1,
      steps: steps1,
      distanceKm: dist1,
      date: dateStr,
      time: '08:30',
      notes: i === 0 ? 'Felt great! Pushed hard on the last stretch.' : 'Consistent pace and stable heart rate.',
      createdAt: d.getTime() - 8000000,
    });

    if (i % 2 === 0) {
      const secondType = typesMap[(i + 2) % typesMap.length];
      const dur2 = 25 + (i * 5) % 15;
      const cal2 = Math.round(secondType.minCal * (dur2 / secondType.minDur));
      const steps2 = secondType.rateSteps ? Math.round(secondType.rateSteps * dur2) : undefined;
      const dist2 = secondType.distRate ? Number((secondType.distRate * dur2).toFixed(2)) : undefined;

      activities.push({
        id: `seed-${i}-2`,
        title: secondType.title,
        type: secondType.type as ExerciseType,
        durationMinutes: dur2,
        caloriesBurned: cal2,
        steps: steps2,
        distanceKm: dist2,
        date: dateStr,
        time: '18:15',
        notes: 'Good session after work.',
        createdAt: d.getTime() - 3000000,
      });
    }
  }

  return activities;
}

export function generateSeedWeightLogs(currentWeight: number): WeightLog[] {
  const today = new Date();
  const logs: WeightLog[] = [];
  let w = currentWeight + 1.8;

  for (let i = 12; i >= 0; i -= 2) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateStr(d);
    w = Number((w - 0.25 - (Math.random() * 0.1 - 0.05)).toFixed(1));
    logs.push({
      id: `wlog-${i}`,
      date: dateStr,
      weightKg: Math.max(w, 50),
      notes: i === 12 ? 'Initial baseline check' : 'Steady progress',
    });
  }

  return logs;
}

export function generateSeedWaterLogs(): WaterLog[] {
  const today = new Date();
  const logs: WaterLog[] = [];

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateStr(d);
    const amount = i === 0 ? 2000 : 2200 + ((i * 350) % 800);
    logs.push({ date: dateStr, amountMl: amount });
  }

  return logs;
}

// Storage operations
export function getStoredActivities(): Activity[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    if (!raw) {
      const seed = generateSeedActivities();
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return generateSeedActivities();
  }
}

export function saveActivities(activities: Activity[]): void {
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

export function getStoredProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
      return DEFAULT_PROFILE;
    }
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
}

export function getStoredWeightLogs(currentWeight: number): WeightLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEIGHT_LOGS);
    if (!raw) {
      const seed = generateSeedWeightLogs(currentWeight);
      localStorage.setItem(STORAGE_KEYS.WEIGHT_LOGS, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return generateSeedWeightLogs(currentWeight);
  }
}

export function saveWeightLogs(logs: WeightLog[]): void {
  localStorage.setItem(STORAGE_KEYS.WEIGHT_LOGS, JSON.stringify(logs));
}

export function getStoredWaterLogs(): WaterLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WATER_LOGS);
    if (!raw) {
      const seed = generateSeedWaterLogs();
      localStorage.setItem(STORAGE_KEYS.WATER_LOGS, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return generateSeedWaterLogs();
  }
}

export function saveWaterLogs(logs: WaterLog[]): void {
  localStorage.setItem(STORAGE_KEYS.WATER_LOGS, JSON.stringify(logs));
}

export function getWaterIntakeForDate(dateStr: string, waterLogs: WaterLog[]): number {
  const found = waterLogs.find((w) => w.date === dateStr);
  return found ? found.amountMl : 0;
}

export function updateWaterIntakeForDate(dateStr: string, amountMl: number, waterLogs: WaterLog[]): WaterLog[] {
  const existingIndex = waterLogs.findIndex((w) => w.date === dateStr);
  let updated: WaterLog[];
  if (existingIndex >= 0) {
    updated = [...waterLogs];
    updated[existingIndex] = { ...updated[existingIndex], amountMl };
  } else {
    updated = [{ date: dateStr, amountMl }, ...waterLogs];
  }
  saveWaterLogs(updated);
  return updated;
}

// Calorie Burn & Steps Auto Estimator based on Exercise Type
export function estimateCaloriesAndSteps(
  type: ExerciseType,
  durationMin: number,
  weightKg: number
): { calories: number; steps: number; distanceKm: number } {
  // MET values for standard exercises
  const metMap: Record<ExerciseType, number> = {
    Walking: 3.8,
    Running: 9.8,
    Cycling: 7.5,
    Gym: 6.0,
    Yoga: 3.2,
    Swimming: 8.0,
    Other: 4.5,
  };

  const met = metMap[type] || 4.5;
  // Formula: Calories = MET * Weight(kg) * (Duration_min / 60)
  const calories = Math.round(met * weightKg * (durationMin / 60));

  let steps = 0;
  let distanceKm = 0;

  if (type === 'Walking') {
    steps = Math.round(durationMin * 115); // ~115 steps/min
    distanceKm = Number(((steps * 0.75) / 1000).toFixed(2));
  } else if (type === 'Running') {
    steps = Math.round(durationMin * 160); // ~160 steps/min
    distanceKm = Number(((steps * 1.0) / 1000).toFixed(2));
  } else if (type === 'Cycling') {
    distanceKm = Number(((durationMin * 0.35)).toFixed(2)); // ~21 km/h
  } else if (type === 'Swimming') {
    distanceKm = Number(((durationMin * 0.05)).toFixed(2)); // ~3 km/h
  }

  return { calories, steps, distanceKm };
}

// BMI Calculator & Category
export interface BmiInfo {
  bmi: number;
  category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese';
  color: string;
  minHealthyWeight: number;
  maxHealthyWeight: number;
  suggestion: string;
}

export function calculateBMI(heightCm: number, weightKg: number): BmiInfo {
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  let category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese' = 'Normal';
  let color = 'text-emerald-500';
  let suggestion = 'You are in a healthy weight range. Keep maintaining your balanced exercise routine!';

  if (bmi < 18.5) {
    category = 'Underweight';
    color = 'text-amber-500';
    suggestion = 'Focus on muscle building with strength exercises and calorie-dense nutritious foods.';
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    category = 'Normal';
    color = 'text-emerald-500';
    suggestion = 'Optimal fitness level! Keep up a mix of cardio and resistance training.';
  } else if (bmi >= 25 && bmi <= 29.9) {
    category = 'Overweight';
    color = 'text-orange-500';
    suggestion = 'Aim for 150+ minutes of aerobic activity per week and monitor daily calorie intake.';
  } else {
    category = 'Obese';
    color = 'text-rose-500';
    suggestion = 'Start with low-impact exercises like walking or swimming and consult a fitness coach.';
  }

  const minHealthyWeight = Number((18.5 * heightM * heightM).toFixed(1));
  const maxHealthyWeight = Number((24.9 * heightM * heightM).toFixed(1));

  return {
    bmi,
    category,
    color,
    minHealthyWeight,
    maxHealthyWeight,
    suggestion,
  };
}

// Calculate Fitness Streak
export function calculateFitnessStreak(activities: Activity[]): { currentStreak: number; bestStreak: number } {
  if (activities.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const uniqueDatesSet = new Set(activities.map((a) => a.date));
  const sortedDates = Array.from(uniqueDatesSet).sort((a, b) => (a < b ? 1 : -1)); // Newest first

  const todayStr = getTodayStr();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = toLocalDateStr(yesterday);

  let currentStreak = 0;
  let checkDate = new Date();

  // Streak is only active if there is an activity today OR yesterday
  if (sortedDates.includes(todayStr) || sortedDates.includes(yesterdayStr)) {
    if (!sortedDates.includes(todayStr)) {
      checkDate = yesterday;
    }

    while (true) {
      const dateStr = toLocalDateStr(checkDate);
      if (sortedDates.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate best streak historically
  const ascDates = Array.from(uniqueDatesSet).sort();
  let maxStreak = 0;
  let tempStreak = 0;
  let lastDateMs: number | null = null;

  for (const dStr of ascDates) {
    const parts = dStr.split('-');
    if (parts.length !== 3) continue;
    const dMs = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getTime();
    if (lastDateMs === null) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((dMs - lastDateMs) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    lastDateMs = dMs;
    if (tempStreak > maxStreak) {
      maxStreak = tempStreak;
    }
  }

  return {
    currentStreak,
    bestStreak: Math.max(maxStreak, currentStreak),
  };
}

// Badges evaluator
export function evaluateBadges(activities: Activity[], waterLogs: WaterLog[], goals: UserGoals): AchievementBadge[] {
  const totalWorkouts = activities.length;
  const totalSteps = activities.reduce((acc, a) => acc + (a.steps || 0), 0);
  const totalCalories = activities.reduce((acc, a) => acc + a.caloriesBurned, 0);
  const streakInfo = calculateFitnessStreak(activities);
  const maxWaterDay = Math.max(0, ...waterLogs.map((w) => w.amountMl));

  const badges: AchievementBadge[] = [
    {
      id: 'first_step',
      title: 'First Step',
      description: 'Logged your very first workout activity.',
      iconName: 'Footprints',
      category: 'workouts',
      progress: Math.min(100, Math.round((totalWorkouts / 1) * 100)),
      unlocked: totalWorkouts >= 1,
      unlockedAt: totalWorkouts >= 1 ? 'Unlocked' : undefined,
    },
    {
      id: 'streak_3',
      title: 'Consistency Starter',
      description: 'Achieve a 3-day workout streak.',
      iconName: 'Flame',
      category: 'streak',
      progress: Math.min(100, Math.round((streakInfo.bestStreak / 3) * 100)),
      unlocked: streakInfo.bestStreak >= 3,
      unlockedAt: streakInfo.bestStreak >= 3 ? 'Unlocked' : undefined,
    },
    {
      id: 'streak_7',
      title: 'Weekly Warrior',
      description: 'Maintain a 7-day fitness streak!',
      iconName: 'Zap',
      category: 'streak',
      progress: Math.min(100, Math.round((streakInfo.bestStreak / 7) * 100)),
      unlocked: streakInfo.bestStreak >= 7,
      unlockedAt: streakInfo.bestStreak >= 7 ? 'Unlocked' : undefined,
    },
    {
      id: 'steps_50k',
      title: '50,000 Steps Club',
      description: 'Accumulate 50,000 total steps.',
      iconName: 'Activity',
      category: 'steps',
      progress: Math.min(100, Math.round((totalSteps / 50000) * 100)),
      unlocked: totalSteps >= 50000,
      unlockedAt: totalSteps >= 50000 ? 'Unlocked' : undefined,
    },
    {
      id: 'calories_5k',
      title: 'Calorie Burner',
      description: 'Burn 5,000 total kcal from exercises.',
      iconName: 'Dumbbell',
      category: 'calories',
      progress: Math.min(100, Math.round((totalCalories / 5000) * 100)),
      unlocked: totalCalories >= 5000,
      unlockedAt: totalCalories >= 5000 ? 'Unlocked' : undefined,
    },
    {
      id: 'hydration_hero',
      title: 'Hydration Hero',
      description: 'Reach your daily water intake goal (2,500+ ml).',
      iconName: 'Droplets',
      category: 'water',
      progress: Math.min(100, Math.round((maxWaterDay / goals.dailyWaterMl) * 100)),
      unlocked: maxWaterDay >= goals.dailyWaterMl,
      unlockedAt: maxWaterDay >= goals.dailyWaterMl ? 'Unlocked' : undefined,
    },
  ];

  return badges;
}
