import React from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { Trophy, CheckCircle2, Sword, Utensils, ChevronRight, Zap, MessageSquare } from 'lucide-react';
import { RN, RC, RK, RX, BOSSES, INSIGHTS } from '../data/constants';
import { motion } from 'motion/react';

export const Dashboard: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { state, getDailyQuests, cheerChibi } = useHunter();
  const rankColor = RC[state.rankIdx];
  const rankLetter = RK[state.rankIdx];
  
  const nextRankIdx = Math.min(state.rankIdx + 1, RK.length - 1);
  const expToNext = state.rankIdx >= RK.length - 1 ? 0 : RX[nextRankIdx] - state.totalExp;
  const progress = state.rankIdx >= RK.length - 1 ? 100 : ((state.totalExp - RX[state.rankIdx]) / (RX[nextRankIdx] - RX[state.rankIdx])) * 100;

  const quests = getDailyQuests();
  const completedQuests = quests.filter(q => state.doneTodayIds.includes(q.id)).length;
  const boss = BOSSES[Math.min(state.rankIdx, BOSSES.length - 1)];

  const insight = INSIGHTS[Math.abs(new Date().getDate() + state.totalWk) % INSIGHTS.length];

  return (
    <div className={cn("space-y-4 relative pb-10", state.streak > 0 && completedQuests < quests.length && "before:fixed before:inset-0 before:bg-amber-500/[0.02] before:pointer-events-none before:animate-[pulse_4s_infinite]")}>
      {/* Streak Warning */}
      {state.streak > 0 && completedQuests < quests.length && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="group relative overflow-hidden rounded-xl border border-amber-500/30 bg-[#0a0500] p-4"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent pointer-events-none" />
          <motion.div 
            className="absolute top-0 left-0 w-full h-[1px] bg-amber-500/30"
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          
          <div className="flex items-start gap-4">
            <div className="relative">
              <div className="w-11 h-11 rounded-lg border border-amber-500/40 flex items-center justify-center bg-amber-500/10">
                <Zap size={20} className="text-amber-500 animate-pulse" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full blur-[2px] animate-ping" />
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[3px] text-amber-500 uppercase">Streak Protection Active</p>
                <span className="text-[9px] text-amber-500/50 font-mono">Day {state.streak}</span>
              </div>
              <h3 className="font-['Rajdhani'] text-lg font-bold text-white leading-tight mt-0.5">Daily Protocol Incomplete</h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Complete {quests.length - completedQuests} more quests to reach Day {state.streak + 1}.
              </p>
              
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-amber-500 shadow-[0_0_10px_#f59e0b]"
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedQuests / quests.length) * 100}%` }}
                  />
                </div>
                <button 
                  onClick={() => onNavigate('quests')}
                  className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1 hover:text-white transition-colors"
                >
                  Start Training <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Hero Card - Sovereign Identity Panel */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-[2rem] border border-white/5 bg-[#020617]/50 backdrop-blur-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_0_80px_rgba(255,255,255,0.02)]"
      >
        {/* Animated Background Pulse */}
        <div className="absolute -top-1/2 -right-1/4 w-72 h-72 rounded-full bg-sky-500/10 blur-[100px] pointer-events-none animate-pulse" />
        
        <div className="flex items-center gap-6 mb-6">
          <div className="relative">
             <div 
               className="w-20 h-20 rounded-2xl border-2 flex items-center justify-center font-mono text-4xl font-black italic transition-all duration-700 relative z-10"
               style={{ color: rankColor, borderColor: `${rankColor}44`, textShadow: `0 0 15px ${rankColor}` }}
             >
               {rankLetter}
             </div>
             {/* Dynamic Rank Glow */}
             <div className="absolute inset-0 blur-2xl opacity-20" style={{ background: rankColor }} />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
               <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping" />
               <span className="text-[10px] font-mono font-bold text-sky-400 tracking-[0.2em] uppercase italic">Authentication: Valid</span>
            </div>
            <h2 className="text-3xl font-sans font-black text-white italic tracking-tighter leading-none">{state.hunterName.toUpperCase()}</h2>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-[9px] font-mono font-black border border-white/10 bg-white/5 rounded px-2.5 py-1 text-sky-100 uppercase tracking-widest">
                Class: {RN[state.rankIdx]}
              </span>
              <span className="text-[9px] font-mono font-black border border-sky-400/20 bg-sky-400/5 rounded px-2.5 py-1 text-sky-400 uppercase tracking-widest">
                Tier: {['I', 'II', 'III'][state.level]}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 relative z-10">
          <div className="flex justify-between items-end">
            <span className="text-[9px] font-mono font-black uppercase tracking-[0.3em] text-white/40 italic">Exp Progression</span>
            <div className="flex items-baseline gap-1">
               <span className="text-[14px] font-mono font-black text-white">{state.totalExp.toLocaleString()}</span>
               <span className="text-[9px] font-mono font-bold text-white/20 italic">/ {state.rankIdx >= RK.length - 1 ? 'MAX' : RX[nextRankIdx].toLocaleString()}</span>
            </div>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden relative">
            <motion.div 
              className="h-full rounded-full relative z-10 shadow-[0_0_10px_rgba(255,255,255,0.3)]"
              style={{ background: `linear-gradient(90deg, ${rankColor}22, ${rankColor}, #fff)` }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
            {/* Background progress track indicator */}
            <div className="absolute inset-0 bg-white/5" />
          </div>
        </div>
      </motion.div>

      {/* Alert Banners :: Protocol Status */}
      <div className="grid gap-3">
        <AlertBanner 
          onClick={() => onNavigate('quests')}
          icon={<CheckCircle2 size={18} className="text-sky-400" />}
          title="Daily Quests"
          subtitle={completedQuests === quests.length ? "Protocol Efficiency: 100%" : `Remaining Targets: ${quests.length - completedQuests}`}
          badge={quests.length - completedQuests}
          color="sky"
        />
        <AlertBanner 
          onClick={() => onNavigate('diet')}
          icon={<Utensils size={18} className="text-amber-400" />}
          title="Nutritional Sync"
          subtitle={`Fuel Target: ${state.tdee.toLocaleString()} cal`}
          color="amber"
        />
        <AlertBanner 
          onClick={() => onNavigate('boss')}
          icon={<Sword size={18} className="text-red-500" />}
          title="Boss Suppression"
          subtitle={state.bossDefeatedToday ? "Threat Neutralized" : "Sector Unstable"}
          color="red"
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatBox label="Total EXP" value={state.totalExp.toLocaleString()} color={rankColor} />
        <StatBox label="Workouts" value={state.totalWk.toString()} sub="completed" />
        <StatBox label="Rank" value={rankLetter} sub={RN[state.rankIdx]} valueClass="text-3xl" color={rankColor} />
        <StatBox label="Best Streak" value={state.bestStreak.toString()} sub="days" />
      </div>

      {/* Next Rank */}
      <div className="bg-[#0c1328]/90 border border-[#38bdf8]/10 rounded-xl p-4 flex items-center gap-4">
        <div 
          className="font-['Rajdhani'] text-4xl font-bold w-10 text-center leading-none"
          style={{ color: RC[nextRankIdx] }}
        >
          {RK[nextRankIdx]}
        </div>
        <div>
          <p className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">EXP Required</p>
          <p className="font-['Rajdhani'] text-lg font-bold text-white leading-none">
            {state.rankIdx >= RK.length - 1 ? 'MAX RANK' : `${expToNext.toLocaleString()} EXP`}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">{state.rankIdx >= RK.length - 1 ? 'You are the strongest hunter.' : `${RN[nextRankIdx]} awaits`}</p>
        </div>
      </div>

      {/* Boss Teaser */}
      <div 
        onClick={() => onNavigate('boss')}
        className={cn(
          "relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 cursor-pointer",
          state.bossDefeatedToday 
            ? "opacity-40 pointer-events-none border-white/5 bg-black" 
            : "border-red-500/20 bg-gradient-to-br from-[#0f0308]/95 to-[#0c0212]/95 hover:border-red-500/40"
        )}
      >
        <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_60px,rgba(248,113,113,0.012)_60px,rgba(248,113,113,0.012)_120px)] pointer-events-none" />
        <p className="font-['Rajdhani'] text-[9px] font-semibold tracking-[5px] text-red-500 uppercase mb-1">System Alert — Special Mission</p>
        <h3 className="font-['Rajdhani'] text-xl font-bold text-white leading-tight">{boss.n}</h3>
        <p className="text-[10px] text-slate-400 italic mt-1 line-clamp-2">{boss.q}</p>
        <p className="font-['Rajdhani'] text-sm font-bold text-red-500 mt-3">Reward: +{boss.rew.toLocaleString()} EXP</p>
      </div>

      {/* Hunter Insight */}
      <div className="relative overflow-hidden rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-sky-500/5 p-4">
        <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-violet-500/15 blur-xl pointer-events-none" />
        <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-violet-400 uppercase mb-2">Hunter Insight</p>
        <p className="text-sm text-slate-200 leading-relaxed italic">{insight.t}</p>
        <p className="text-[10px] text-slate-500 mt-2">— {insight.s}</p>
      </div>

      {/* Chibi Interaction */}
      <button 
        onClick={cheerChibi}
        className="w-full py-3 rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 flex items-center justify-center gap-2 text-[#38bdf8] hover:bg-[#38bdf8]/10 transition-all group"
      >
        <MessageSquare size={16} className="group-hover:scale-110 transition-transform" />
        <span className="font-['Rajdhani'] text-xs font-bold uppercase tracking-widest">Interact with Companion</span>
      </button>
    </div>
  );
};

const AlertBanner: React.FC<{ onClick: () => void; icon: React.ReactNode; title: string; subtitle: string; badge?: number; color: 'sky' | 'amber' | 'red' }> = ({ onClick, icon, title, subtitle, badge, color }) => {
  const colors = {
    sky: { bg: 'bg-sky-500/05', border: 'border-sky-500/20', iconBg: 'bg-sky-500/10', iconColor: 'text-sky-400', badgeBg: 'bg-sky-500', accent: 'before:bg-sky-400' },
    amber: { bg: 'bg-amber-500/05', border: 'border-amber-500/20', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-400', badgeBg: 'bg-amber-500', accent: 'before:bg-amber-400' },
    red: { bg: 'bg-red-500/05', border: 'border-red-500/20', iconBg: 'bg-red-500/10', iconColor: 'text-red-400', badgeBg: 'bg-red-500', accent: 'before:bg-red-400' }
  };
  const c = colors[color];

  return (
    <button 
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:translate-x-1",
        c.bg, c.border, "before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:rounded-r-full", c.accent
      )}
    >
      <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", c.iconBg, c.iconColor)}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("font-['Rajdhani'] text-[10px] font-bold tracking-[3px] uppercase", c.iconColor)}>{title}</p>
        <p className="text-[11px] text-slate-400 truncate mt-0.5">{subtitle}</p>
      </div>
      {badge !== undefined && badge > 0 && (
        <div className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-[#020510]", c.badgeBg)}>
          {badge}
        </div>
      )}
      <ChevronRight size={14} className="text-slate-700" />
    </button>
  );
};

const StatBox: React.FC<{ label: string; value: string; sub?: string; color?: string; valueClass?: string }> = ({ label, value, sub, color, valueClass }) => (
  <div className="relative overflow-hidden rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-3.5">
    {color && <div className="absolute top-0 left-0 right-0 h-0.5 opacity-60" style={{ backgroundColor: color }} />}
    <p className="text-[9px] font-semibold tracking-[2px] text-slate-600 uppercase mb-1">{label}</p>
    <p className={cn("font-['Rajdhani'] text-2xl font-bold text-white leading-none", valueClass)} style={{ color }}>{value}</p>
    {sub && <p className="text-[10px] text-slate-500 mt-1">{sub}</p>}
  </div>
);
