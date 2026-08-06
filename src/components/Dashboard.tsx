import React from 'react';
import { Activity, UserProfile, WaterLog } from '../types';
import { getTodayStr, formatDateLabel, toLocalDateStr } from '../lib/storage';
import { WaterTracker } from './WaterTracker';
import {
  Footprints,
  Flame,
  Clock,
  Dumbbell,
  TrendingUp,
  Plus,
  ArrowRight,
  Sparkles,
  Calendar,
  Award,
  ChevronRight,
  Zap,
  Target,
  Bike,
  Heart,
  Waves,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardProps {
  activities: Activity[];
  userProfile: UserProfile;
  waterLogs: WaterLog[];
  onUpdateWater: (newAmountMl: number) => void;
  onOpenAddModal: () => void;
  onNavigateTab: (tab: 'history' | 'progress' | 'goals' | 'add' | 'profile') => void;
  currentStreak: number;
}

export const Dashboard: React.FC<DashboardProps> = ({
  activities,
  userProfile,
  waterLogs,
  onUpdateWater,
  onOpenAddModal,
  onNavigateTab,
  currentStreak,
}) => {
  const todayStr = getTodayStr();
  const todayActivities = activities.filter((a) => a.date === todayStr);

  const todaySteps = todayActivities.reduce((acc, a) => acc + (a.steps || 0), 0);
  const todayCalories = todayActivities.reduce((acc, a) => acc + a.caloriesBurned, 0);
  const todayMinutes = todayActivities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const todayWorkoutCount = todayActivities.length;

  const todayWaterLog = waterLogs.find((w) => w.date === todayStr);
  const todayWaterMl = todayWaterLog ? todayWaterLog.amountMl : 0;

  // Goals percentage calculations
  const stepsGoalPct = Math.min(100, Math.round((todaySteps / userProfile.goals.dailySteps) * 100));
  const caloriesGoalPct = Math.min(100, Math.round((todayCalories / userProfile.goals.dailyCalories) * 100));
  const minutesGoalPct = Math.min(100, Math.round((todayMinutes / userProfile.goals.dailyWorkoutMinutes) * 100));

  // Overall Goal Progress Average
  const overallGoalProgress = Math.round((stepsGoalPct + caloriesGoalPct + minutesGoalPct) / 3);

  // Weekly data prep for bar chart (last 7 days)
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateStr(d);
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });

    const dayActs = activities.filter((a) => a.date === dateStr);
    const dayCal = dayActs.reduce((sum, a) => sum + a.caloriesBurned, 0);
    const dayMin = dayActs.reduce((sum, a) => sum + a.durationMinutes, 0);

    weeklyData.push({
      day: dayLabel,
      date: dateStr,
      calories: dayCal,
      minutes: dayMin,
    });
  }

  // Pie chart workout breakdown by category
  const categoryCounts: Record<string, number> = {};
  activities.forEach((a) => {
    categoryCounts[a.type] = (categoryCounts[a.type] || 0) + a.durationMinutes;
  });

  const pieData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const CATEGORY_COLORS: Record<string, string> = {
    Walking: '#10b981',
    Running: '#3b82f6',
    Cycling: '#06b6d4',
    Gym: '#a855f7',
    Yoga: '#f59e0b',
    Swimming: '#14b8a6',
    Other: '#6366f1',
  };

  const getExerciseIcon = (type: string) => {
    switch (type) {
      case 'Walking':
        return Footprints;
      case 'Running':
        return Zap;
      case 'Cycling':
        return Bike;
      case 'Yoga':
        return Heart;
      case 'Swimming':
        return Waves;
      default:
        return Dumbbell;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Header Section */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-slate-500 dark:text-white/40 font-mono text-xs uppercase tracking-widest mb-1">
            {formatDateLabel(todayStr)} • Good Day, {userProfile.name.split(' ')[0]}
          </p>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-slate-900 dark:text-white">
            Dashboard <span className="text-slate-400 dark:text-white/20">/ Summary</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAddModal}
            className="px-5 py-2.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-white/10 transition-all text-slate-900 dark:text-white text-sm font-medium active:scale-95 shadow-xs group"
          >
            <Plus className="w-4 h-4 text-lime-600 dark:text-[#D4FF00] group-hover:rotate-90 transition-transform duration-300" />
            <span>Add Activity</span>
          </button>
          <button
            onClick={() => onNavigateTab('goals')}
            className="px-4 py-2.5 bg-slate-900 text-white dark:bg-[#D4FF00] dark:text-black rounded-xl flex items-center gap-2 hover:bg-slate-800 dark:hover:bg-[#c2eb00] transition-all text-sm font-semibold active:scale-95 shadow-xs"
          >
            <Target className="w-4 h-4" />
            <span>Goals</span>
          </button>
        </div>
      </header>

      {/* Metric Grid (4 Immersive Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Steps Card */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden transition-all shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-lime-500/10 text-lime-600 dark:text-[#D4FF00] border border-lime-500/20 rounded-xl">
              <Footprints className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-400 dark:text-white/30 uppercase tracking-widest">STEPS</span>
          </div>
          <div className="text-3xl font-light mb-1 text-slate-900 dark:text-white tracking-tight">
            {todaySteps.toLocaleString()}
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-lime-500 dark:bg-[#D4FF00] rounded-full transition-all duration-700"
              style={{ width: `${stepsGoalPct}%` }}
            />
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 mt-3">
            {stepsGoalPct}% of your {userProfile.goals.dailySteps.toLocaleString()} daily target
          </p>
        </div>

        {/* Calories Card */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden transition-all shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-orange-500/10 rounded-xl text-orange-500 dark:text-orange-400 border border-orange-500/20">
              <Flame className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-400 dark:text-white/30 uppercase tracking-widest">CALORIES</span>
          </div>
          <div className="text-3xl font-light mb-1 text-slate-900 dark:text-white tracking-tight">
            {todayCalories.toLocaleString()} <span className="text-sm font-normal text-slate-400 dark:text-white/30">kcal</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-700"
              style={{ width: `${caloriesGoalPct}%` }}
            />
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 mt-3">
            {caloriesGoalPct}% of {userProfile.goals.dailyCalories} kcal daily target
          </p>
        </div>

        {/* Duration Card */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden transition-all shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-purple-500/10 rounded-xl text-purple-600 dark:text-purple-400 border border-purple-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-400 dark:text-white/30 uppercase tracking-widest">DURATION</span>
          </div>
          <div className="text-3xl font-light mb-1 text-slate-900 dark:text-white tracking-tight">
            {todayMinutes} <span className="text-sm font-normal text-slate-400 dark:text-white/30">min</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700"
              style={{ width: `${minutesGoalPct}%` }}
            />
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 mt-3">
            {minutesGoalPct >= 100 ? '✓ Daily target reached!' : `${minutesGoalPct}% of ${userProfile.goals.dailyWorkoutMinutes}m target`}
          </p>
        </div>

        {/* Water Card */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 relative overflow-hidden transition-all shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-600 dark:text-[#00D1FF] border border-cyan-500/20">
              <Waves className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-slate-400 dark:text-white/30 uppercase tracking-widest">WATER</span>
          </div>
          <div className="text-3xl font-light mb-1 text-slate-900 dark:text-white tracking-tight">
            {(todayWaterMl / 1000).toFixed(1)} <span className="text-sm font-normal text-slate-400 dark:text-white/30">liters</span>
          </div>
          <div className="flex gap-1.5 mt-3.5">
            {[20, 40, 60, 80, 100].map((step, idx) => {
              const waterPct = Math.round((todayWaterMl / userProfile.goals.dailyWaterMl) * 100);
              const isFilled = waterPct >= step;
              return (
                <div
                  key={idx}
                  className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                    isFilled
                      ? 'bg-cyan-500 dark:bg-[#00D1FF]'
                      : 'bg-slate-100 dark:bg-white/10'
                  }`}
                />
              );
            })}
          </div>
          <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 mt-3">
            Goal: {(userProfile.goals.dailyWaterMl / 1000).toFixed(1)}L ({Math.round((todayWaterMl / userProfile.goals.dailyWaterMl) * 100)}%)
          </p>
        </div>
      </div>

      {/* Middle Section: Weekly Statistics Chart & Hydration Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Bar Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[32px] p-6 sm:p-8 flex flex-col shadow-xs">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-lime-600 dark:text-[#D4FF00]" />
                <span>Weekly Energy Burn</span>
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-white/40 mt-0.5">Calories burned over the past 7 days</p>
            </div>
            <button
              onClick={() => onNavigateTab('progress')}
              className="text-xs font-mono text-lime-600 dark:text-[#D4FF00] hover:underline uppercase tracking-wider flex items-center gap-1 font-bold"
            >
              <span>Full Analytics</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  }}
                  formatter={(val: any) => [`${val} kcal`, 'Calories']}
                />
                <Bar dataKey="calories" fill="#84cc16" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Water Hydration Widget (1 col) */}
        <div className="lg:col-span-1">
          <WaterTracker
            currentWaterMl={todayWaterMl}
            targetWaterMl={userProfile.goals.dailyWaterMl}
            onUpdateWater={onUpdateWater}
          />
        </div>
      </div>

      {/* Bottom Section: Recent Workouts & Exercise Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Workouts List */}
        <div className="lg:col-span-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[32px] p-6 sm:p-8 flex flex-col shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Workouts</h3>
              <p className="text-xs font-mono text-slate-500 dark:text-white/40">Latest logged activity sessions</p>
            </div>
            <button
              onClick={() => onNavigateTab('history')}
              className="text-xs font-mono text-lime-600 dark:text-[#D4FF00] uppercase font-bold tracking-widest hover:underline flex items-center gap-1"
            >
              <span>See All ({activities.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {activities.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 dark:bg-white/5 rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
              <Dumbbell className="w-10 h-10 text-slate-300 dark:text-white/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500 dark:text-white/60">No activity sessions logged yet</p>
              <button
                onClick={onOpenAddModal}
                className="mt-4 px-5 py-2.5 bg-slate-900 text-white dark:bg-[#D4FF00] dark:text-black rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-[#c2eb00] transition-colors"
              >
                Log First Activity
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 4).map((act) => {
                const Icon = getExerciseIcon(act.type);
                return (
                  <div
                    key={act.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-white/10 border border-slate-300 dark:border-white/10 flex items-center justify-center text-lime-600 dark:text-[#D4FF00] group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{act.title}</h4>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-white/40 mt-0.5">
                          <span className="text-lime-600 dark:text-[#D4FF00] font-semibold">{act.type}</span>
                          <span>•</span>
                          <span>{formatDateLabel(act.date)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{act.caloriesBurned} <span className="text-lime-600 dark:text-[#D4FF00] text-xs">kcal</span></p>
                      <p className="text-xs text-slate-500 dark:text-white/40">{act.durationMinutes} min {act.steps ? `• ${act.steps} steps` : ''}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="lg:col-span-1 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[32px] p-6 sm:p-8 flex flex-col justify-between shadow-xs">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Exercise Category Mix</h3>
            <p className="text-xs font-mono text-slate-500 dark:text-white/40 mb-4">Total minutes per workout type</p>

            {pieData.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-white/30 py-12 text-center font-mono">No category data</p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={68}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#84cc16'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '11px',
                      }}
                      formatter={(val: any) => [`${val} mins`, 'Duration']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-200 dark:border-white/10">
            {pieData.slice(0, 4).map((p) => (
              <div key={p.name} className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-white/60 truncate">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[p.name] || '#84cc16' }}
                />
                <span className="truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Goals & Streak Banner Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 text-white dark:bg-gradient-to-r dark:from-[#D4FF00] dark:to-[#9DC200] dark:text-black rounded-2xl p-6 flex items-center justify-between font-sans shadow-xs">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-70">Current Streak</p>
            <h4 className="text-2xl font-black">{currentStreak} DAYS</h4>
          </div>
          <div className="w-12 h-12 bg-white/10 dark:bg-black/10 rounded-full flex items-center justify-center">
            <Flame className="w-7 h-7 text-amber-400 dark:text-black fill-amber-400 dark:fill-black animate-pulse" />
          </div>
        </div>

        <div className="md:col-span-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 border-4 border-slate-200 dark:border-white/10 border-t-lime-500 dark:border-t-[#D4FF00] rounded-full flex items-center justify-center text-xs font-mono font-bold text-lime-600 dark:text-[#D4FF00]">
              {overallGoalProgress}%
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Overall Fitness Goal Target</p>
              <p className="text-xs font-mono text-slate-500 dark:text-white/40">You're staying on track with your steps, workout & calorie limits.</p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('goals')}
            className="w-full sm:w-auto text-xs font-mono px-4 py-2.5 border border-slate-200 dark:border-white/20 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white transition-all whitespace-nowrap font-medium"
          >
            Adjust Goals
          </button>
        </div>
      </div>
    </div>
  );
};
