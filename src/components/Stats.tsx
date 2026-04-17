import React from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { User, Shield, Zap, Sword, RefreshCw, LogOut, Cloud, Trophy } from 'lucide-react';
import { RN, RK, RC } from '../data/constants';

export const Stats: React.FC<{ onShowAuth?: () => void }> = ({ onShowAuth }) => {
  const { state, user, resetProgress, updateState } = useHunter();
  
  const handleReset = () => {
    if (window.confirm('Reset all hunter progress? This cannot be undone.')) {
      resetProgress();
      window.location.reload();
    }
  };

  const goalLabels = { bulk: 'Build Muscle (Bulk)', cut: 'Lose Fat (Cut)', fit: 'Get Fit / Athletic', strength: 'Pure Strength' };
  const equipLabels = { none: 'Bodyweight', home: 'Home Gym', gym: 'Full Gym' };
  const levelLabels = ['Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="space-y-4">
      <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">Hunter Profile</p>
      <div className="rounded-2xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-5 space-y-3">
        <SummaryRow label="Hunter Name" value={state.hunterName} />
        <SummaryRow label="Age / Sex" value={`${state.age} yrs · ${state.gender === 'f' ? 'Female' : 'Male'}`} />
        <SummaryRow label="Height / Weight" value={`${state.height}cm · ${state.weight}kg`} />
        <SummaryRow label="Training Level" value={levelLabels[state.level]} />
        <SummaryRow label="Equipment" value={equipLabels[state.equip]} />
        <SummaryRow label="Primary Goal" value={goalLabels[state.goal]} />
        <SummaryRow label="TDEE" value={`${state.tdee.toLocaleString()} kcal/day`} />
        <SummaryRow label="Focus" value={state.focus.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')} />
        <SummaryRow label="Injuries" value={state.injuries.includes('none') ? 'None' : state.injuries.join(', ')} />
        <SummaryRow label="Training Days" value={`${state.days} days/week`} />
      </div>

      <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">System Status</p>
      <div className="rounded-2xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-5 flex items-center gap-4">
        <div className="w-12 h-12 bg-sky-500/10 rounded-xl flex items-center justify-center border border-sky-500/20">
           <div className="w-8 h-8 opacity-80"><JinWooIcon /></div>
        </div>
        <div>
          <h3 className="text-white font-bold text-sm">System Companion: Jin-Woo</h3>
          <p className="text-[10px] text-slate-500">The Shadow Monarch is active and monitoring your growth.</p>
        </div>
      </div>

      <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">Combat Record</p>
      <div className="grid grid-cols-2 gap-2">
        <StatBox label="Total EXP" value={state.totalExp.toLocaleString()} icon={<Zap size={14} className="text-amber-400" />} />
        <StatBox label="Workouts" value={state.totalWk.toString()} icon={<Shield size={14} className="text-sky-400" />} />
        <StatBox label="Current Streak" value={state.streak.toString()} sub="days" icon={<Zap size={14} className="text-orange-400" />} />
        <StatBox label="Best Streak" value={state.bestStreak.toString()} sub="days" icon={<Trophy size={14} className="text-emerald-400" />} />
      </div>

      <div className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-500/10 to-black/40 p-5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Sword size={80} className="rotate-45 text-red-500" />
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[4px] text-red-400 uppercase mb-1">Elite Achievement</p>
            <h3 className="text-xl font-bold text-white">Bosses Slain</h3>
            <p className="text-[10px] text-slate-500 mt-1">Total dungeon victories</p>
          </div>
          <div className="text-right">
            <p className="font-['Rajdhani'] text-4xl font-bold text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">{state.bossKills}</p>
            <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Victories</p>
          </div>
        </div>
      </div>

      <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">Cloud Sync</p>
      <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-4 flex items-center gap-4">
        <div className={cn(
          "w-10 h-10 rounded-full border flex items-center justify-center flex-shrink-0",
          user ? "border-emerald-500/30 bg-emerald-500/05 text-emerald-400" : "border-slate-700 bg-slate-800/50 text-slate-500"
        )}>
          <Cloud size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white truncate">{user ? user.displayName : 'Not signed in'}</p>
          <p className="text-[10px] text-slate-500 truncate">{user ? user.email : 'Progress saved on this device only'}</p>
        </div>
        <button 
          onClick={onShowAuth}
          className="bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-lg px-4 py-2 text-[#38bdf8] font-bold text-[10px] uppercase hover:bg-[#38bdf8]/20 transition-all"
        >
          {user ? 'Manage' : 'Sign In'}
        </button>
      </div>

      <div className="pt-4 flex flex-col items-center gap-4">
        <button 
          onClick={handleReset}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-red-500/20 text-red-500/40 text-xs font-semibold hover:text-red-500 hover:border-red-500/40 transition-all"
        >
          <RefreshCw size={14} />
          Reset All Progress
        </button>
      </div>
    </div>
  );
};

const SummaryRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-start py-2 border-b border-[#38bdf8]/05 last:border-0">
    <span className="text-[10px] text-slate-500 uppercase tracking-widest pt-0.5">{label}</span>
    <span className="font-['Rajdhani'] text-sm font-bold text-white text-right max-w-[65%]">{value}</span>
  </div>
);

const StatBox: React.FC<{ label: string; value: string; sub?: string; icon: React.ReactNode }> = ({ label, value, sub, icon }) => (
  <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-4">
    <div className="flex items-center gap-2 mb-1.5">
      {icon}
      <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase">{label}</p>
    </div>
    <p className="font-['Rajdhani'] text-2xl font-bold text-white leading-none">{value}</p>
    {sub && <p className="text-[10px] text-slate-500 mt-1">{sub}</p>}
  </div>
);

const JinWooIcon = () => (
  <svg width="32" height="32" viewBox="0 0 100 100">
    <path d="M35 55 L20 95 L80 95 L65 55 Z" fill="#0f172a" />
    <path d="M30 25 Q30 15 50 15 Q70 15 70 25 L70 58 Q50 68 30 58 Z" fill="#f5d0b0" />
    <path d="M25 35 Q25 5 50 2 Q75 5 75 35 L85 45 L75 40 L70 55 L60 45 L50 60 L40 45 L30 55 L25 40 L15 45 Z" fill="#020617" />
    <circle cx="42" cy="42" r="3" fill="#0f172a" />
    <circle cx="58" cy="42" r="3" fill="#0f172a" />
  </svg>
);
