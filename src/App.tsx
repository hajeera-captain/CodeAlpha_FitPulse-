import React, { useState, useEffect } from 'react';
import {
  Activity,
  UserProfile,
  WeightLog,
  WaterLog,
  UserGoals,
} from './types';
import {
  getStoredActivities,
  saveActivities,
  getStoredProfile,
  saveProfile,
  getStoredWeightLogs,
  saveWeightLogs,
  getStoredWaterLogs,
  saveWaterLogs,
  calculateFitnessStreak,
  getTodayStr,
  generateSeedActivities,
  generateSeedWeightLogs,
  generateSeedWaterLogs,
  DEFAULT_PROFILE,
} from './lib/storage';
import { Navbar, NavTab } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AddActivityModal } from './components/AddActivityModal';
import { ActivityHistory } from './components/ActivityHistory';
import { ProgressScreen } from './components/ProgressScreen';
import { GoalsScreen } from './components/GoalsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ToastContainer, ToastMessage } from './components/Toast';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import confetti from 'canvas-confetti';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Dark Mode State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('fitpulse_theme');
    if (saved !== null) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fitpulse_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fitpulse_theme', 'light');
    }
  }, [darkMode]);

  // Core Persistent State
  const [activities, setActivities] = useState<Activity[]>(() => getStoredActivities());
  const [profile, setProfile] = useState<UserProfile>(() => getStoredProfile());
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>(() => getStoredWeightLogs(profile.weightKg));
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>(() => getStoredWaterLogs());

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const newToast: ToastMessage = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      text,
      type,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Add / Edit Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  // Delete Modal state
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);

  // Streak
  const streakInfo = calculateFitnessStreak(activities);

  // Handlers
  const handleSaveActivity = (activityData: Omit<Activity, 'id' | 'createdAt'> & { id?: string }) => {
    let updated: Activity[];

    if (activityData.id) {
      // Editing existing activity
      updated = activities.map((a) =>
        a.id === activityData.id
          ? {
              ...a,
              ...activityData,
            }
          : a
      );
      addToast(`Activity "${activityData.title}" updated successfully!`);
    } else {
      // Creating new activity
      const newActivity: Activity = {
        ...activityData,
        id: `act-${Date.now()}`,
        createdAt: Date.now(),
      };
      updated = [newActivity, ...activities];
      addToast(`Logged "${activityData.title}" (${activityData.durationMinutes}m, ${activityData.caloriesBurned} kcal)!`);

      // Check if goal was met today and celebrate!
      const todayStr = getTodayStr();
      const todayActs = updated.filter((a) => a.date === todayStr);
      const todayCalories = todayActs.reduce((sum, a) => sum + a.caloriesBurned, 0);

      if (todayCalories >= profile.goals.dailyCalories) {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });
        addToast('🎯 Daily calorie goal achieved! Great work!', 'info');
      }
    }

    setActivities(updated);
    saveActivities(updated);
    setEditingActivity(null);
  };

  const handleDeleteActivity = () => {
    if (!activityToDelete) return;

    const updated = activities.filter((a) => a.id !== activityToDelete.id);
    setActivities(updated);
    saveActivities(updated);
    addToast(`Deleted activity "${activityToDelete.title}"`, 'info');
    setActivityToDelete(null);
  };

  const handleUpdateWater = (newAmountMl: number) => {
    const todayStr = getTodayStr();
    const existingIndex = waterLogs.findIndex((w) => w.date === todayStr);
    let updated: WaterLog[];

    if (existingIndex >= 0) {
      updated = [...waterLogs];
      updated[existingIndex] = { ...updated[existingIndex], amountMl: newAmountMl };
    } else {
      updated = [{ date: todayStr, amountMl: newAmountMl }, ...waterLogs];
    }

    setWaterLogs(updated);
    saveWaterLogs(updated);

    if (newAmountMl >= profile.goals.dailyWaterMl && (!waterLogs[existingIndex] || waterLogs[existingIndex].amountMl < profile.goals.dailyWaterMl)) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
      addToast('💧 Daily water intake goal reached!', 'success');
    }
  };

  const handleUpdateProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    saveProfile(newProfile);
    addToast('Profile updated successfully!');
  };

  const handleUpdateGoals = (newGoals: UserGoals) => {
    const updated = { ...profile, goals: newGoals };
    setProfile(updated);
    saveProfile(updated);
    addToast('Daily fitness targets updated!');
  };

  const handleAddWeightLog = (weightKg: number, notes?: string) => {
    const newLog: WeightLog = {
      id: `wlog-${Date.now()}`,
      date: getTodayStr(),
      weightKg,
      notes,
    };
    const updated = [newLog, ...weightLogs];
    setWeightLogs(updated);
    saveWeightLogs(updated);
    addToast(`Recorded weight: ${weightKg} kg`);
  };

  const handleResetAllData = () => {
    const seedActs = generateSeedActivities();
    const seedWeight = generateSeedWeightLogs(DEFAULT_PROFILE.weightKg);
    const seedWater = generateSeedWaterLogs();

    setActivities(seedActs);
    saveActivities(seedActs);

    setProfile(DEFAULT_PROFILE);
    saveProfile(DEFAULT_PROFILE);

    setWeightLogs(seedWeight);
    saveWeightLogs(seedWeight);

    setWaterLogs(seedWater);
    saveWaterLogs(seedWater);

    addToast('Reset demo fitness data to default state!', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050505] text-slate-900 dark:text-white font-sans relative overflow-x-hidden transition-colors duration-200">
      {/* Subtle Background Accent */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30 dark:opacity-20">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-lime-400/20 dark:bg-[#D4FF00]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-400/20 dark:bg-[#00D1FF]/10 rounded-full blur-3xl" />
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="flex flex-col lg:flex-row min-h-screen relative z-10">
        {/* Navigation Sidebar & Header */}
        <Navbar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (tab === 'add') {
              setEditingActivity(null);
              setIsAddModalOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          currentStreak={streakInfo.currentStreak}
          userName={profile.name}
        />

        {/* Main Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <Dashboard
              activities={activities}
              userProfile={profile}
              waterLogs={waterLogs}
              onUpdateWater={handleUpdateWater}
              onOpenAddModal={() => {
                setEditingActivity(null);
                setIsAddModalOpen(true);
              }}
              onNavigateTab={setActiveTab}
              currentStreak={streakInfo.currentStreak}
            />
          )}

          {activeTab === 'history' && (
            <ActivityHistory
              activities={activities}
              onEditActivity={(act) => {
                setEditingActivity(act);
                setIsAddModalOpen(true);
              }}
              onDeleteRequest={(act) => setActivityToDelete(act)}
              onOpenAddModal={() => {
                setEditingActivity(null);
                setIsAddModalOpen(true);
              }}
            />
          )}

          {activeTab === 'progress' && <ProgressScreen activities={activities} />}

          {activeTab === 'goals' && (
            <GoalsScreen
              goals={profile.goals}
              onUpdateGoals={handleUpdateGoals}
              activities={activities}
              waterLogs={waterLogs}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              weightLogs={weightLogs}
              onAddWeightLog={handleAddWeightLog}
              activities={activities}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Activity Modal */}
      <AddActivityModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingActivity(null);
        }}
        onSave={handleSaveActivity}
        editingActivity={editingActivity}
        userProfile={profile}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!activityToDelete}
        title="Delete Workout Session"
        message={
          activityToDelete
            ? `Are you sure you want to delete "${activityToDelete.title}" (${activityToDelete.durationMinutes} mins, ${activityToDelete.caloriesBurned} kcal)?`
            : undefined
        }
        onConfirm={handleDeleteActivity}
        onCancel={() => setActivityToDelete(null)}
      />
    </div>
  );
}
