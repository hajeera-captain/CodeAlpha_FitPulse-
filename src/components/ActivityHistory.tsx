import React, { useState, useMemo } from 'react';
import { Activity, ExerciseType } from '../types';
import { formatDateLabel, getTodayStr } from '../lib/storage';
import {
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  Footprints,
  Flame,
  Clock,
  MapPin,
  Calendar,
  Dumbbell,
  FileText,
  Plus,
  Bike,
  Heart,
  Waves,
  Zap,
  Sparkles,
} from 'lucide-react';

interface ActivityHistoryProps {
  activities: Activity[];
  onEditActivity: (activity: Activity) => void;
  onDeleteRequest: (activity: Activity) => void;
  onOpenAddModal: () => void;
}

type SortOption = 'newest' | 'oldest' | 'calories_desc' | 'duration_desc';

export const ActivityHistory: React.FC<ActivityHistoryProps> = ({
  activities,
  onEditActivity,
  onDeleteRequest,
  onOpenAddModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const exerciseTypesList: string[] = [
    'All',
    'Walking',
    'Running',
    'Cycling',
    'Gym',
    'Yoga',
    'Swimming',
    'Other',
  ];

  // Filter and sort logic
  const filteredActivities = useMemo(() => {
    return activities
      .filter((a) => {
        // Search query check
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          !q ||
          a.title.toLowerCase().includes(q) ||
          (a.notes && a.notes.toLowerCase().includes(q)) ||
          a.type.toLowerCase().includes(q);

        // Type check
        const matchesType = selectedType === 'All' || a.type === selectedType;

        // Date filter check
        let matchesDate = true;
        if (dateFilter !== 'all') {
          if (dateFilter === 'today') {
            matchesDate = a.date === getTodayStr();
          } else {
            const today = new Date();
            const actDate = new Date(a.date);
            const diffDays = Math.floor((today.getTime() - actDate.getTime()) / (1000 * 3600 * 24));
            if (dateFilter === 'week') {
              matchesDate = diffDays <= 7;
            } else if (dateFilter === 'month') {
              matchesDate = diffDays <= 30;
            }
          }
        }

        return matchesQuery && matchesType && matchesDate;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.date).getTime() - new Date(a.date).getTime() || b.createdAt - a.createdAt;
        }
        if (sortBy === 'oldest') {
          return new Date(a.date).getTime() - new Date(b.date).getTime() || a.createdAt - b.createdAt;
        }
        if (sortBy === 'calories_desc') {
          return b.caloriesBurned - a.caloriesBurned;
        }
        if (sortBy === 'duration_desc') {
          return b.durationMinutes - a.durationMinutes;
        }
        return 0;
      });
  }, [activities, searchQuery, selectedType, dateFilter, sortBy]);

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
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header & Main Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs transition-colors">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Activity History</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            View, search, filter and manage your past fitness logs
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log New Activity</span>
        </button>
      </div>

      {/* Search, Date Filter & Sorting Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-xs space-y-4 transition-colors">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by title, notes or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Date Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
            </select>
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Sort by: Newest First</option>
              <option value="oldest">Sort by: Oldest First</option>
              <option value="calories_desc">Sort by: Highest Calories</option>
              <option value="duration_desc">Sort by: Longest Duration</option>
            </select>
          </div>
        </div>

        {/* Exercise Type Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5" /> Type:
          </span>
          {exerciseTypesList.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                selectedType === t
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Filter Summary */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
        <span>Showing {filteredActivities.length} of {activities.length} activity records</span>
        {(searchQuery || selectedType !== 'All' || dateFilter !== 'all') && (
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedType('All');
              setDateFilter('all');
            }}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Activity Cards List */}
      {filteredActivities.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <Dumbbell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3 stroke-[1.5]" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No activities found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or filter selections, or log a new workout session now.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredActivities.map((act) => {
            const Icon = getExerciseIcon(act.type);
            return (
              <div
                key={act.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-blue-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Left info */}
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50 flex-shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 dark:text-white text-base">{act.title}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                        {act.type}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        {formatDateLabel(act.date)} {act.time ? `at ${act.time}` : ''}
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        {act.durationMinutes} min
                      </span>
                      <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                        <Flame className="w-3.5 h-3.5" />
                        {act.caloriesBurned} kcal
                      </span>
                      {act.steps ? (
                        <span className="flex items-center gap-1 font-medium">
                          <Footprints className="w-3.5 h-3.5 text-emerald-500" />
                          {act.steps.toLocaleString()} steps
                        </span>
                      ) : null}
                      {act.distanceKm ? (
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-purple-500" />
                          {act.distanceKm} km
                        </span>
                      ) : null}
                    </div>

                    {act.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic mt-2 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80">
                        "{act.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center justify-end gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => onEditActivity(act)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors"
                    title="Edit Activity"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteRequest(act)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 transition-colors"
                    title="Delete Activity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
