import React, { useState, useMemo } from 'react';
import { Activity } from '../types';
import { formatDateLabel, toLocalDateStr } from '../lib/storage';
import {
  LineChart as LineChartIcon,
  Flame,
  Clock,
  Dumbbell,
  Footprints,
  Award,
  TrendingUp,
  Sparkles,
  Calendar,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface ProgressScreenProps {
  activities: Activity[];
}

type TimeFrame = 'daily' | 'weekly' | 'monthly';

export const ProgressScreen: React.FC<ProgressScreenProps> = ({ activities }) => {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('weekly');

  // Filter activities based on timeframe
  const filteredActivities = useMemo(() => {
    const today = new Date();
    return activities.filter((a) => {
      const actDate = new Date(a.date);
      const diffDays = Math.floor((today.getTime() - actDate.getTime()) / (1000 * 3600 * 24));
      if (timeFrame === 'daily') return diffDays <= 7; // past 7 days for daily view
      if (timeFrame === 'weekly') return diffDays <= 30; // past 30 days
      return diffDays <= 90; // past 90 days for monthly view
    });
  }, [activities, timeFrame]);

  // Aggregate Key Statistics
  const totalCalories = filteredActivities.reduce((acc, a) => acc + a.caloriesBurned, 0);
  const totalMinutes = filteredActivities.reduce((acc, a) => acc + a.durationMinutes, 0);
  const totalSteps = filteredActivities.reduce((acc, a) => acc + (a.steps || 0), 0);
  const totalWorkouts = filteredActivities.length;
  const avgCalories = totalWorkouts > 0 ? Math.round(totalCalories / totalWorkouts) : 0;
  const totalHours = (totalMinutes / 60).toFixed(1);

  // Group trend data by date
  const trendDataMap: Record<string, { date: string; label: string; calories: number; steps: number; minutes: number }> = {};

  const daysToInclude = timeFrame === 'daily' ? 7 : timeFrame === 'weekly' ? 14 : 30;
  for (let i = daysToInclude - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = toLocalDateStr(d);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    trendDataMap[dateStr] = { date: dateStr, label, calories: 0, steps: 0, minutes: 0 };
  }

  filteredActivities.forEach((a) => {
    if (trendDataMap[a.date]) {
      trendDataMap[a.date].calories += a.caloriesBurned;
      trendDataMap[a.date].steps += a.steps || 0;
      trendDataMap[a.date].minutes += a.durationMinutes;
    }
  });

  const chartTrendData = Object.values(trendDataMap);

  // Exercise distribution pie chart
  const categoryCounts: Record<string, number> = {};
  filteredActivities.forEach((a) => {
    categoryCounts[a.type] = (categoryCounts[a.type] || 0) + a.durationMinutes;
  });

  const categoryPieData = Object.entries(categoryCounts).map(([name, value]) => ({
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

  // Find Personal Bests
  const maxCalorieWorkout = useMemo(() => {
    if (activities.length === 0) return null;
    return [...activities].sort((a, b) => b.caloriesBurned - a.caloriesBurned)[0];
  }, [activities]);

  const maxDurationWorkout = useMemo(() => {
    if (activities.length === 0) return null;
    return [...activities].sort((a, b) => b.durationMinutes - a.durationMinutes)[0];
  }, [activities]);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header & Timeframe Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs transition-colors">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <LineChartIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Fitness Analytics & Progress</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Deep insights into workout frequency, calorie trends, and exercise mix
          </p>
        </div>

        {/* Timeframe Selector Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl self-start sm:self-auto">
          {(['daily', 'weekly', 'monthly'] as TimeFrame[]).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeFrame(tf)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                timeFrame === tf
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tf === 'daily' ? 'Past 7 Days' : tf === 'weekly' ? 'Past 30 Days' : 'Past 90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Key Statistical Highlights Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Workout Hours */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Clock className="w-4 h-4 text-blue-500" />
            <span>Total Duration</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{totalHours}</span>
            <span className="text-xs text-slate-400 ml-1">hrs</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{totalMinutes} total workout mins</p>
        </div>

        {/* Calories Burned */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Calories Burned</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {totalCalories.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 ml-1">kcal</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">~{avgCalories} kcal per session</p>
        </div>

        {/* Workout Frequency */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Dumbbell className="w-4 h-4 text-purple-500" />
            <span>Workout Sessions</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{totalWorkouts}</span>
            <span className="text-xs text-slate-400 ml-1">sessions</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Logged in selected period</p>
        </div>

        {/* Total Steps */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-colors">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Footprints className="w-4 h-4 text-emerald-500" />
            <span>Total Steps</span>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {totalSteps.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 ml-1">steps</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">From walking/running logs</p>
        </div>
      </div>

      {/* Main Charts: Calorie & Steps Line Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              <span>Calorie Burn & Steps Trend</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Historical trend across the selected timeframe</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="calories"
                name="Calories (kcal)"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 3, fill: '#f59e0b' }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="steps"
                name="Steps"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 2, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two Columns: Workout Duration Bar Chart + Exercise Mix Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workout Duration Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors">
          <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Daily Workout Duration (Mins)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Minutes exercised per day</p>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val} mins`, 'Duration']}
                />
                <Bar dataKey="minutes" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition-colors flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Exercise Type Distribution</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Total workout minutes per exercise type</p>

            {categoryPieData.length === 0 ? (
              <p className="text-xs text-slate-400 py-12 text-center">No workout data available</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#6366f1'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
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

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {categoryPieData.map((p) => (
              <div key={p.name} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[p.name] || '#6366f1' }}
                />
                <span className="truncate">{p.name} ({p.value}m)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personal Records & Insights */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-blue-900 text-white rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-400" />
          <h3 className="text-lg font-bold">Personal Bests & Highlights</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {maxCalorieWorkout && (
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs text-indigo-200 uppercase tracking-wider font-semibold">Highest Calorie Session</span>
                <h4 className="text-base font-bold mt-1">{maxCalorieWorkout.title}</h4>
                <p className="text-xs text-indigo-200 mt-0.5">{formatDateLabel(maxCalorieWorkout.date)}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-amber-400">{maxCalorieWorkout.caloriesBurned}</span>
                <span className="text-xs text-indigo-200 block">kcal</span>
              </div>
            </div>
          )}

          {maxDurationWorkout && (
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs text-indigo-200 uppercase tracking-wider font-semibold">Longest Workout Session</span>
                <h4 className="text-base font-bold mt-1">{maxDurationWorkout.title}</h4>
                <p className="text-xs text-indigo-200 mt-0.5">{formatDateLabel(maxDurationWorkout.date)}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-blue-300">{maxDurationWorkout.durationMinutes}</span>
                <span className="text-xs text-indigo-200 block">mins</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
