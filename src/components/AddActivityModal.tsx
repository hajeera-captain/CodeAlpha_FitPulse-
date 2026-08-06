import React, { useState, useEffect } from 'react';
import { Activity, ExerciseType, UserProfile } from '../types';
import { estimateCaloriesAndSteps, getTodayStr } from '../lib/storage';
import {
  X,
  Footprints,
  Flame,
  Clock,
  MapPin,
  Calendar,
  FileText,
  Sparkles,
  Dumbbell,
  CheckCircle2,
  Bike,
  Heart,
  Waves,
  Zap,
} from 'lucide-react';

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Omit<Activity, 'id' | 'createdAt'> & { id?: string }) => void;
  editingActivity?: Activity | null;
  userProfile: UserProfile;
}

const EXERCISE_TYPES: { id: ExerciseType; label: string; icon: React.ElementType; color: string }[] = [
  { id: 'Walking', label: 'Walking', icon: Footprints, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
  { id: 'Running', label: 'Running', icon: Zap, color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30' },
  { id: 'Cycling', label: 'Cycling', icon: Bike, color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30' },
  { id: 'Gym', label: 'Gym', icon: Dumbbell, color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30' },
  { id: 'Yoga', label: 'Yoga', icon: Heart, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  { id: 'Swimming', label: 'Swimming', icon: Waves, color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30' },
  { id: 'Other', label: 'Other', icon: Sparkles, color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30' },
];

const PRESETS = [
  { title: 'Morning Jog', type: 'Running' as ExerciseType, duration: 30 },
  { title: 'Brisk Walk', type: 'Walking' as ExerciseType, duration: 45 },
  { title: 'Strength Workout', type: 'Gym' as ExerciseType, duration: 50 },
  { title: 'Vinyasa Yoga', type: 'Yoga' as ExerciseType, duration: 40 },
  { title: 'Outdoor Cycling', type: 'Cycling' as ExerciseType, duration: 60 },
];

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingActivity,
  userProfile,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ExerciseType>('Walking');
  const [durationMinutes, setDurationMinutes] = useState<number | ''>(30);
  const [caloriesBurned, setCaloriesBurned] = useState<number | ''>(150);
  const [steps, setSteps] = useState<number | ''>('');
  const [distanceKm, setDistanceKm] = useState<number | ''>('');
  const [date, setDate] = useState(getTodayStr());
  const [time, setTime] = useState('08:00');
  const [notes, setNotes] = useState('');
  const [autoCalculate, setAutoCalculate] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingActivity) {
      setTitle(editingActivity.title);
      setType(editingActivity.type);
      setDurationMinutes(editingActivity.durationMinutes);
      setCaloriesBurned(editingActivity.caloriesBurned);
      setSteps(editingActivity.steps ?? '');
      setDistanceKm(editingActivity.distanceKm ?? '');
      setDate(editingActivity.date);
      setTime(editingActivity.time || '08:00');
      setNotes(editingActivity.notes || '');
      setAutoCalculate(false);
    } else {
      resetForm();
    }
  }, [editingActivity, isOpen]);

  // Auto calculate calories and steps when duration or exercise type changes
  useEffect(() => {
    if (autoCalculate && typeof durationMinutes === 'number' && durationMinutes > 0) {
      const estimated = estimateCaloriesAndSteps(type, durationMinutes, userProfile.weightKg);
      setCaloriesBurned(estimated.calories);
      if (type === 'Walking' || type === 'Running') {
        setSteps(estimated.steps);
        setDistanceKm(estimated.distanceKm);
      } else if (type === 'Cycling' || type === 'Swimming') {
        setDistanceKm(estimated.distanceKm);
      }
    }
  }, [type, durationMinutes, autoCalculate, userProfile.weightKg]);

  const resetForm = () => {
    setTitle('');
    setType('Walking');
    setDurationMinutes(30);
    setCaloriesBurned(150);
    setSteps('');
    setDistanceKm('');
    setDate(getTodayStr());
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setTime(`${hours}:${minutes}`);
    setNotes('');
    setAutoCalculate(true);
    setErrors({});
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setType(preset.type);
    setDurationMinutes(preset.duration);
    setAutoCalculate(true);
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!title.trim()) {
      errs.title = 'Exercise title is required.';
    }
    if (typeof durationMinutes !== 'number' || durationMinutes <= 0) {
      errs.durationMinutes = 'Please enter a valid duration in minutes.';
    }
    if (typeof caloriesBurned !== 'number' || caloriesBurned < 0) {
      errs.caloriesBurned = 'Please enter valid calories burned.';
    }
    if (!date) {
      errs.date = 'Date is required.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: editingActivity ? editingActivity.id : undefined,
      title: title.trim(),
      type,
      durationMinutes: Number(durationMinutes),
      caloriesBurned: Number(caloriesBurned),
      steps: steps ? Number(steps) : undefined,
      distanceKm: distanceKm ? Number(distanceKm) : undefined,
      date,
      time,
      notes: notes.trim(),
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 dark:bg-black/80 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#0d0d0d] border border-slate-200 dark:border-white/15 rounded-[32px] max-w-lg w-full shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-5 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10 text-slate-900 dark:text-white flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium flex items-center gap-2.5">
              <Dumbbell className="w-5 h-5 text-lime-600 dark:text-[#D4FF00]" />
              <span>{editingActivity ? 'Edit Activity' : 'Log New Activity'}</span>
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-white/40 mt-0.5">Record your workout stats and details</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Presets */}
        {!editingActivity && (
          <div className="px-6 pt-3 pb-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-white/40">Quick Presets:</span>
            <div className="flex gap-2 overflow-x-auto py-2 no-scrollbar">
              {PRESETS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-lime-500 dark:hover:border-[#D4FF00] text-xs font-mono text-slate-700 dark:text-white/80 hover:text-lime-600 dark:hover:text-[#D4FF00] flex-shrink-0 transition-colors"
                >
                  {p.title} ({p.duration}m)
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Exercise Type Selection Grid */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-white/50 mb-2">
              Select Exercise Type *
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {EXERCISE_TYPES.map((item) => {
                const Icon = item.icon;
                const isSelected = type === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setType(item.id);
                      if (!title || PRESETS.some((p) => p.title === title)) {
                        setTitle(`${item.label} Session`);
                      }
                    }}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#D4FF00] dark:text-black dark:border-[#D4FF00] shadow-sm font-bold scale-105'
                        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-white/70 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-mono leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title input */}
          <div>
            <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1">Activity Title *</label>
            <input
              type="text"
              placeholder="e.g. Morning Walk, Leg Day Workout"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border ${
                errors.title ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00]'
              } bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none`}
            />
            {errors.title && <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.title}</p>}
          </div>

          {/* Duration & Calories Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00D1FF]" />
                <span>Duration (min) *</span>
              </label>
              <input
                type="number"
                min="1"
                placeholder="30"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${
                  errors.durationMinutes ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00]'
                } bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none`}
              />
              {errors.durationMinutes && <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.durationMinutes}</p>}
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                <span>Calories (kcal) *</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="200"
                value={caloriesBurned}
                onChange={(e) => {
                  setCaloriesBurned(e.target.value === '' ? '' : Number(e.target.value));
                  setAutoCalculate(false);
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl border ${
                  errors.caloriesBurned ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00]'
                } bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none`}
              />
              {errors.caloriesBurned && <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{errors.caloriesBurned}</p>}
            </div>
          </div>

          {/* Auto Calculate toggle button */}
          <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-white/60 bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-200 dark:border-white/10">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-lime-600 dark:text-[#D4FF00]" />
              Auto-estimate ({userProfile.weightKg}kg profile)
            </span>
            <button
              type="button"
              onClick={() => setAutoCalculate(!autoCalculate)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors ${
                autoCalculate ? 'bg-slate-900 text-white dark:bg-[#D4FF00] dark:text-black' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-white/60'
              }`}
            >
              {autoCalculate ? 'Auto ON' : 'Manual'}
            </button>
          </div>

          {/* Steps & Distance Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5 text-lime-600 dark:text-[#D4FF00]" />
                <span>Steps (optional)</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="e.g. 3500"
                value={steps}
                onChange={(e) => setSteps(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00] bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>Distance (km)</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 4.2"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00] bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none"
              />
            </div>
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00D1FF]" />
                <span>Date *</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00] bg-slate-50 dark:bg-[#141414] text-slate-900 dark:text-white text-xs font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Time</span>
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00] bg-slate-50 dark:bg-[#141414] text-slate-900 dark:text-white text-xs font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-mono text-slate-700 dark:text-white/70 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-white/40" />
              <span>Notes / Reflection</span>
            </label>
            <textarea
              rows={2}
              placeholder="Felt energetic, kept pace high..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 focus:border-lime-500 dark:focus:border-[#D4FF00] bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white text-xs font-mono hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-[#D4FF00] dark:text-black hover:bg-slate-800 dark:hover:bg-[#c2eb00] text-xs font-mono font-bold transition-all active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{editingActivity ? 'Update Activity' : 'Save Activity'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
