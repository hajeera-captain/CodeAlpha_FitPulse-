import React, { useState } from 'react';
import { UserGoals, Activity, WaterLog, AchievementBadge } from '../types';
import { getTodayStr, evaluateBadges } from '../lib/storage';
import confetti from 'canvas-confetti';
import {
  Target,
  Footprints,
  Flame,
  Clock,
  Droplet,
  Award,
  CheckCircle2,
  Sparkles,
  Edit2,
  Save,
  Zap,
  Lock,
} from 'lucide-react';

interface GoalsScreenProps {
  goals: UserGoals;
  onUpdateGoals: (newGoals: UserGoals) => void;
  activities: Activity[];
  waterLogs: WaterLog[];
}

export const GoalsScreen: React.FC<GoalsScreenProps> = ({
  goals,
  onUpdateGoals,
  activities,
  waterLogs,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [stepsInput, setStepsInput] = useState(goals.dailySteps);
  const [caloriesInput, setCaloriesInput] = useState(goals.dailyCalories);
  const [minutesInput, setMinutesInput] = useState(goals.dailyWorkoutMinutes);
  const [waterInput, setWaterInput] = useState(goals.dailyWaterMl);

  const todayStr = getTodayStr();
  const todayActivities = activities.filter((a) => a.date === todayStr);

  const todaySteps = todayActivities.reduce((sum, a) => sum + (a.steps || 0), 0);
  const todayCalories = todayActivities.reduce((sum, a) => sum + a.caloriesBurned, 0);
  const todayMinutes = todayActivities.reduce((sum, a) => sum + a.durationMinutes, 0);

  const todayWaterLog = waterLogs.find((w) => w.date === todayStr);
  const todayWaterMl = todayWaterLog ? todayWaterLog.amountMl : 0;

  const stepsPct = Math.min(100, Math.round((todaySteps / goals.dailySteps) * 100));
  const caloriesPct = Math.min(100, Math.round((todayCalories / goals.dailyCalories) * 100));
  const minutesPct = Math.min(100, Math.round((todayMinutes / goals.dailyWorkoutMinutes) * 100));
  const waterPct = Math.min(100, Math.round((todayWaterMl / goals.dailyWaterMl) * 100));

  const badges = evaluateBadges(activities, waterLogs, goals);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals({
      dailySteps: Number(stepsInput),
      dailyCalories: Number(caloriesInput),
      dailyWorkoutMinutes: Number(minutesInput),
      dailyWaterMl: Number(waterInput),
    });
    setIsEditing(false);

    // Fire celebration confetti!
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs transition-colors">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Daily Fitness Targets & Achievements</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Customize daily targets and earn milestone badges as you stay active
          </p>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto"
        >
          {isEditing ? <CheckCircle2 className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          <span>{isEditing ? 'Cancel Editing' : 'Customize Goals'}</span>
        </button>
      </div>

      {/* Goal Edit Form Modal/Drawer if editing */}
      {isEditing && (
        <form
          onSubmit={handleSaveGoals}
          className="bg-blue-50/60 dark:bg-slate-800/60 border border-blue-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm space-y-4 animate-fade-in"
        >
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-sm mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Update Daily Targets</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Steps Goal</label>
              <input
                type="number"
                step="500"
                value={stepsInput}
                onChange={(e) => setStepsInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Calories Goal (kcal)</label>
              <input
                type="number"
                step="100"
                value={caloriesInput}
                onChange={(e) => setCaloriesInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Workout Duration (mins)</label>
              <input
                type="number"
                step="5"
                value={minutesInput}
                onChange={(e) => setMinutesInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Water Intake (ml)</label>
              <input
                type="number"
                step="250"
                value={waterInput}
                onChange={(e) => setWaterInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Goal Settings</span>
            </button>
          </div>
        </form>
      )}

      {/* Goal Cards Grid with Circular Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Steps Goal */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Footprints className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Daily Steps Target</h3>
                <p className="text-xs text-slate-400">Target: {goals.dailySteps.toLocaleString()} steps</p>
              </div>
            </div>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stepsPct}%</span>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            <span>{todaySteps.toLocaleString()} steps taken</span>
            <span>{Math.max(0, goals.dailySteps - todaySteps).toLocaleString()} steps remaining</span>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${stepsPct}%` }}
            />
          </div>
        </div>

        {/* Calories Goal */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Calorie Burn Target</h3>
                <p className="text-xs text-slate-400">Target: {goals.dailyCalories} kcal</p>
              </div>
            </div>
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{caloriesPct}%</span>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            <span>{todayCalories} kcal burned</span>
            <span>{Math.max(0, goals.dailyCalories - todayCalories)} kcal remaining</span>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${caloriesPct}%` }}
            />
          </div>
        </div>

        {/* Workout Duration Goal */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Workout Duration Target</h3>
                <p className="text-xs text-slate-400">Target: {goals.dailyWorkoutMinutes} minutes</p>
              </div>
            </div>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">{minutesPct}%</span>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            <span>{todayMinutes} mins exercised</span>
            <span>{Math.max(0, goals.dailyWorkoutMinutes - todayMinutes)} mins remaining</span>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${minutesPct}%` }}
            />
          </div>
        </div>

        {/* Water Goal */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                <Droplet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Water Hydration Target</h3>
                <p className="text-xs text-slate-400">Target: {goals.dailyWaterMl} ml</p>
              </div>
            </div>
            <span className="text-2xl font-black text-cyan-600 dark:text-cyan-400">{waterPct}%</span>
          </div>

          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            <span>{todayWaterMl} ml logged</span>
            <span>{Math.max(0, goals.dailyWaterMl - todayWaterMl)} ml remaining</span>
          </div>

          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/50 dark:border-slate-700/50">
            <div
              className="h-full bg-cyan-500 rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${waterPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Achievement Badges Showcase */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500" />
              <span>Achievement Badges</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Unlock milestones as you build consistent fitness habits
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20">
            {badges.filter((b) => b.unlocked).length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                badge.unlocked
                  ? 'bg-amber-500/5 border-amber-500/30 dark:bg-amber-500/10'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-700/60 opacity-75'
              }`}
            >
              <div
                className={`p-3 rounded-2xl flex-shrink-0 ${
                  badge.unlocked
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                }`}
              >
                {badge.unlocked ? <Award className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{badge.title}</h4>
                  {badge.unlocked && (
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                      Unlocked
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{badge.description}</p>

                {!badge.unlocked && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
                      <span>Progress</span>
                      <span>{badge.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${badge.progress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
