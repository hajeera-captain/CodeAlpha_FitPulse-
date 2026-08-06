import React, { useState } from 'react';
import { Droplets, Plus, Minus, Check, RefreshCw } from 'lucide-react';

interface WaterTrackerProps {
  currentWaterMl: number;
  targetWaterMl: number;
  onUpdateWater: (newAmountMl: number) => void;
}

export const WaterTracker: React.FC<WaterTrackerProps> = ({ currentWaterMl, targetWaterMl, onUpdateWater }) => {
  const [customMl, setCustomMl] = useState<string>('250');
  const percentage = Math.min(100, Math.round((currentWaterMl / targetWaterMl) * 100));

  const addWater = (amount: number) => {
    onUpdateWater(Math.max(0, currentWaterMl + amount));
  };

  const setWaterDirect = (amount: number) => {
    onUpdateWater(Math.max(0, amount));
  };

  return (
    <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-[32px] p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between h-full shadow-sm hover:shadow-md transition-all">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-[#00D1FF] border border-cyan-500/20 shadow-xs">
              <Droplets className="w-5 h-5 fill-cyan-500/20" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white text-base">Water Hydration</h3>
              <p className="text-xs font-mono text-slate-500 dark:text-white/40">Daily goal: {targetWaterMl} ml</p>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-2xl font-light text-cyan-600 dark:text-[#00D1FF]">
              {(currentWaterMl / 1000).toFixed(2)}
            </span>
            <span className="text-xs text-slate-500 dark:text-white/40 ml-1">L</span>
            <p className="text-[10px] text-slate-500 dark:text-white/40">{percentage}% achieved</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-5">
          <div className="w-full h-2.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-white/5">
            <div
              className="h-full bg-cyan-500 dark:bg-gradient-to-r dark:from-[#00D1FF] dark:to-[#0099FF] rounded-full transition-all duration-500 shadow-xs"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Quick Add / Subtract Buttons */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <button
            onClick={() => addWater(250)}
            className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-cyan-500/10 hover:border-cyan-500/40 text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-[#00D1FF] text-xs font-mono font-semibold transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00D1FF]" />
            <span>+250ml</span>
          </button>

          <button
            onClick={() => addWater(500)}
            className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-cyan-500/10 hover:border-cyan-500/40 text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-[#00D1FF] text-xs font-mono font-semibold transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-600 dark:text-[#00D1FF]" />
            <span>+500ml</span>
          </button>

          <button
            onClick={() => addWater(-250)}
            className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-amber-500/10 hover:border-amber-500/40 text-slate-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 text-xs font-mono font-semibold transition-all active:scale-95"
            title="Subtract 250ml"
          >
            <Minus className="w-3.5 h-3.5 text-amber-500" />
            <span>-250ml</span>
          </button>

          <button
            onClick={() => setWaterDirect(0)}
            className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-mono font-semibold transition-colors active:scale-95"
            title="Reset today's water"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Custom Amount Form */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
        <input
          type="number"
          min="50"
          step="50"
          value={customMl}
          onChange={(e) => setCustomMl(e.target.value)}
          placeholder="e.g. 350"
          className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-xs text-slate-900 dark:text-white font-mono placeholder-slate-400 dark:placeholder-white/30 focus:outline-none focus:border-cyan-500"
        />
        <span className="text-xs font-mono text-slate-500 dark:text-white/40">ml</span>
        <button
          onClick={() => {
            const val = Number(customMl);
            if (val > 0) addWater(val);
          }}
          className="flex-1 py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 dark:bg-[#00D1FF] dark:hover:bg-[#00b2dc] text-white dark:text-black text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 shadow-xs active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom</span>
        </button>
      </div>
    </div>
  );
};
