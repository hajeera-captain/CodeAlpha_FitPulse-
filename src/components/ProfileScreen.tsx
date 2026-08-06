import React, { useState } from 'react';
import { UserProfile, WeightLog, FitnessLevel, Activity, ExerciseType } from '../types';
import { calculateBMI, formatDateLabel, getTodayStr } from '../lib/storage';
import { exportActivitiesToCSV, printFitnessSummaryPDF } from '../lib/export';
import {
  User,
  Activity as ActivityIcon,
  Scale,
  Sparkles,
  Download,
  Printer,
  Moon,
  Sun,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  Heart,
  TrendingDown,
  Dumbbell,
  Shield,
  FileSpreadsheet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

interface ProfileScreenProps {
  profile: UserProfile;
  onUpdateProfile: (newProfile: UserProfile) => void;
  weightLogs: WeightLog[];
  onAddWeightLog: (weightKg: number, notes?: string) => void;
  activities: Activity[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetAllData: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  onUpdateProfile,
  weightLogs,
  onAddWeightLog,
  activities,
  darkMode,
  onToggleDarkMode,
  onResetAllData,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [ageInput, setAgeInput] = useState(profile.age);
  const [genderInput, setGenderInput] = useState(profile.gender);
  const [heightInput, setHeightInput] = useState(profile.heightCm);
  const [weightInput, setWeightInput] = useState(profile.weightKg);
  const [targetWeightInput, setTargetWeightInput] = useState(profile.targetWeightKg || profile.weightKg);
  const [fitnessLevelInput, setFitnessLevelInput] = useState<FitnessLevel>(profile.fitnessLevel);

  // New weight entry modal state
  const [newWeightVal, setNewWeightVal] = useState<string>(String(profile.weightKg));
  const [newWeightNotes, setNewWeightNotes] = useState<string>('');
  const [showWeightModal, setShowWeightModal] = useState(false);

  // BMI Info
  const bmiInfo = calculateBMI(profile.heightCm, profile.weightKg);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: nameInput.trim() || 'Alex Morgan',
      age: Number(ageInput),
      gender: genderInput,
      heightCm: Number(heightInput),
      weightKg: Number(weightInput),
      targetWeightKg: Number(targetWeightInput),
      fitnessLevel: fitnessLevelInput,
    });
    setIsEditingProfile(false);
  };

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(newWeightVal);
    if (w > 20 && w < 300) {
      onAddWeightLog(w, newWeightNotes);
      // Also update current weight in profile
      onUpdateProfile({ ...profile, weightKg: w });
      setShowWeightModal(false);
      setNewWeightNotes('');
    }
  };

  // Recommendations based on fitness level and BMI category
  const exerciseRecommendations: { title: string; type: ExerciseType; desc: string; duration: string; intensity: string }[] = [
    {
      title: 'Interval Treadmill / Running Session',
      type: 'Running',
      desc: 'Alternate 2 mins jog and 1 min fast sprint to boost cardiovascular endurance and burn fat.',
      duration: '30 mins',
      intensity: 'High',
    },
    {
      title: 'Full Body Resistance Workout',
      type: 'Gym',
      desc: 'Perform compound movements: Dumbbell Squats, Push-ups, Lat Pulldowns, and Core Planks.',
      duration: '45 mins',
      intensity: 'Moderate',
    },
    {
      title: 'Low-Impact Power Yoga',
      type: 'Yoga',
      desc: 'Focus on flexibility, mobility, hip openers, and abdominal core stability.',
      duration: '40 mins',
      intensity: 'Low',
    },
    {
      title: 'Zone-2 Steady Outdoor Cycling',
      type: 'Cycling',
      desc: 'Maintain a steady, conversational pace to build aerobic capacity and leg strength.',
      duration: '50 mins',
      intensity: 'Moderate',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Profile Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-blue-500/20 flex-shrink-0">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name}</h2>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50">
                {profile.fitnessLevel} Fitness
              </span>
              <span>•</span>
              <span>{profile.age} years old</span>
              <span>•</span>
              <span className="capitalize">{profile.gender}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            {isEditingProfile ? 'Cancel Editing' : 'Edit Profile'}
          </button>

          <button
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>
        </div>
      </div>

      {/* Profile Edit Form Drawer if active */}
      {isEditingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-xs space-y-4 animate-fade-in"
        >
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Edit Health Profile</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Age</label>
              <input
                type="number"
                value={ageInput}
                onChange={(e) => setAgeInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
              <select
                value={genderInput}
                onChange={(e) => setGenderInput(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Height (cm)</label>
              <input
                type="number"
                value={heightInput}
                onChange={(e) => setHeightInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Target Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={targetWeightInput}
                onChange={(e) => setTargetWeightInput(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Fitness Level</label>
              <select
                value={fitnessLevelInput}
                onChange={(e) => setFitnessLevelInput(e.target.value as FitnessLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white font-medium"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* BMI Calculation & Body Metrics Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* BMI Card */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500" />
                <span>BMI Health Status</span>
              </h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${bmiInfo.color} bg-emerald-500/10`}>
                {bmiInfo.category}
              </span>
            </div>

            <div className="text-center py-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="text-4xl font-black text-slate-900 dark:text-white">{bmiInfo.bmi}</div>
              <p className="text-xs font-bold text-slate-400 mt-1">Body Mass Index</p>
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Healthy Weight Range:</span>
                <span className="font-bold">{bmiInfo.minHealthyWeight} kg – {bmiInfo.maxHealthyWeight} kg</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {bmiInfo.suggestion}
              </p>
            </div>
          </div>
        </div>

        {/* Weight Tracker & History Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-500" />
                <span>Weight Progress Tracker</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Current: {profile.weightKg} kg • Target: {profile.targetWeightKg || profile.weightKg} kg</p>
            </div>

            <button
              onClick={() => setShowWeightModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Weight</span>
            </button>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightLogs} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val} kg`, 'Weight']}
                />
                <Line type="monotone" dataKey="weightKg" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Personal Exercise Recommendations */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">Recommended Workout Plan</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exerciseRecommendations.map((rec) => (
            <div
              key={rec.title}
              className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-blue-500/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{rec.title}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {rec.duration}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{rec.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data Management & Export Tools */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs transition-colors space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Export & Backup Fitness History</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Download your records or reset local data</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => exportActivitiesToCSV(activities, profile.name)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV Spreadsheet</span>
          </button>

          <button
            onClick={() => printFitnessSummaryPDF(activities, profile)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            <Printer className="w-4 h-4 text-blue-600" />
            <span>Print / PDF Summary Report</span>
          </button>

          <button
            onClick={onResetAllData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors ml-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Log Weight Modal */}
      {showWeightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Record Today's Weight</h3>

            <form onSubmit={handleAddWeight} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newWeightVal}
                  onChange={(e) => setNewWeightVal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Notes (optional)</label>
                <input
                  type="text"
                  placeholder="Morning measurement..."
                  value={newWeightNotes}
                  onChange={(e) => setNewWeightNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWeightModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
