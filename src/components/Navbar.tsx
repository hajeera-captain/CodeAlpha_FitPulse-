import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  LineChart,
  Target,
  User,
  Moon,
  Sun,
  Flame,
  Activity as ActivityIcon,
  Droplet,
} from 'lucide-react';

export type NavTab = 'dashboard' | 'add' | 'history' | 'progress' | 'goals' | 'profile';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currentStreak: number;
  userName: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  darkMode,
  onToggleDarkMode,
  currentStreak,
  userName,
}) => {
  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add' as NavTab, label: 'Add Activity', icon: PlusCircle },
    { id: 'history' as NavTab, label: 'History', icon: History },
    { id: 'progress' as NavTab, label: 'Progress', icon: LineChart },
    { id: 'goals' as NavTab, label: 'Goals', icon: Target },
    { id: 'profile' as NavTab, label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Desktop Navigation Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white/80 dark:bg-black/30 backdrop-blur-md border-r border-slate-200 dark:border-white/10 p-5 min-h-screen sticky top-0 transition-colors duration-200 z-20">
        {/* App Brand Header */}
        <div className="flex items-center gap-3.5 mb-8 pb-5 border-b border-slate-200 dark:border-white/10">
          <div className="w-11 h-11 bg-slate-900 text-lime-400 dark:bg-[#D4FF00] rounded-2xl flex items-center justify-center dark:text-black shadow-md flex-shrink-0">
            <ActivityIcon className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-medium tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              FitPulse
            </h1>
            <p className="text-[11px] font-mono text-slate-500 dark:text-white/40 uppercase tracking-wider">Fitness Suite</p>
          </div>
        </div>

        {/* User Info & Streak Badge */}
        <div className="p-3 mb-6 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between backdrop-blur-sm">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-full border border-slate-300 dark:border-white/20 bg-slate-200 dark:bg-gradient-to-br dark:from-white/10 dark:to-transparent flex items-center justify-center text-slate-900 dark:text-white font-bold text-xs flex-shrink-0 shadow-xs">
              {userName ? userName.slice(0, 2).toUpperCase() : 'JD'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{userName}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 dark:bg-[#D4FF00] rounded-full shadow-xs" />
                <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono">ONLINE</span>
              </div>
            </div>
          </div>
          <div
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:bg-[#D4FF00]/10 dark:text-[#D4FF00] text-xs font-mono font-bold border border-amber-500/30 dark:border-[#D4FF00]/30 shadow-xs"
            title={`${currentStreak} day fitness streak!`}
          >
            <Flame className="w-3.5 h-3.5 fill-amber-500 dark:fill-[#D4FF00] text-amber-500 dark:text-[#D4FF00] animate-pulse" />
            <span>{currentStreak}d</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-[#D4FF00] dark:text-black font-semibold shadow-md dark:shadow-[0_0_18px_rgba(212,255,0,0.3)]'
                    : 'text-slate-600 dark:text-white/50 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent hover:border-slate-200 dark:hover:border-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-lime-400 dark:text-black' : 'text-slate-400 dark:text-white/40'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme Toggle & Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
          <button
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white/80 text-xs font-mono tracking-wide transition-colors"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="w-4 h-4 text-[#D4FF00]" /> : <Moon className="w-4 h-4 text-slate-700" />}
              <span>{darkMode ? 'DARK THEME' : 'LIGHT THEME'}</span>
            </span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#D4FF00] shadow-xs" />
          </button>

          <div className="text-center text-[10px] font-mono text-slate-400 dark:text-white/30 pt-1">
            FITPULSE • IMMERSIVE v2.4
          </div>
        </div>
      </aside>

      {/* Top Header for Mobile & Tablet */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/90 dark:bg-black/60 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-3 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-[#D4FF00] text-lime-400 dark:text-black flex items-center justify-center font-bold shadow-xs">
            <ActivityIcon className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">FitPulse</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Streak badge */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:bg-[#D4FF00]/10 dark:text-[#D4FF00] text-xs font-mono font-bold border border-amber-500/30 dark:border-[#D4FF00]/30">
            <Flame className="w-3.5 h-3.5 fill-amber-500 dark:fill-[#D4FF00] text-amber-500 dark:text-[#D4FF00]" />
            <span>{currentStreak}d</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 hover:text-slate-900 dark:hover:text-white transition-colors"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#D4FF00]" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-black/80 backdrop-blur-2xl border-t border-slate-200 dark:border-white/10 px-2 py-2 flex items-center justify-around transition-colors shadow-2xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                isActive ? 'text-slate-900 dark:text-[#D4FF00] font-bold scale-105' : 'text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-white/70'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-slate-900 dark:text-[#D4FF00]' : ''}`} />
              <span className="text-[10px] font-mono leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
