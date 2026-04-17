import React, { useState, useMemo } from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { Sword, Shield, Trophy, ChevronRight, Info } from 'lucide-react';
import { BOSSES, EX, RC } from '../data/constants';
import { motion, AnimatePresence } from 'motion/react';
import { ExerciseAnim } from './ExerciseAnim';

export const Boss: React.FC = () => {
  const { state, attackBoss, claimBossReward } = useHunter();
  const [isFighting, setIsFighting] = useState(false);
  const [openExIdx, setOpenExIdx] = useState<number | null>(null);
  const [showVictory, setShowVictory] = useState(false);

  const boss = BOSSES[Math.min(state.rankIdx, BOSSES.length - 1)];
  
  const bossExList = useMemo(() => {
    const today = new Date().toDateString();
    const seed = today + 'boss' + state.rankIdx;
    
    const hsh = (str: string) => {
      let h = 0;
      for (let i = 0; i < str.length; i++) {
        h = ((h << 5) - h) + str.charCodeAt(i);
        h |= 0;
      }
      return Math.abs(h);
    };

    const shufl = (arr: any[], s: number) => {
      const r = [...arr];
      let seedVal = s;
      for (let i = r.length - 1; i > 0; i--) {
        seedVal = (seedVal * 1664525 + 1013904223) & 0xffffffff;
        const j = Math.abs(seedVal) % (i + 1);
        [r[i], r[j]] = [r[j], r[i]];
      }
      return r;
    };

    const eqOk = (ex: any) => {
      if (state.equip === 'gym') return true;
      if (state.equip === 'home') return ex.eq === 'none' || ex.eq === 'home';
      return ex.eq === 'none';
    };

    const pool = EX.filter(ex => eqOk(ex) && ex.lv <= state.level);
    const shuffled = shufl(pool, hsh(seed));
    
    return shuffled.slice(0, boss.hp).map((ex, i) => {
      const t = Math.floor(boss.hp / 3);
      return { ...ex, bPhase: i < t ? 0 : i < t * 2 ? 1 : 2 };
    });
  }, [state.rankIdx, state.equip, state.level, boss.hp]);

  const currentHp = boss.hp - state.bossDoneIds.length;
  const phaseIdx = Math.min(Math.floor(state.bossDoneIds.length / Math.max(1, Math.floor(boss.hp / 3))), 2);
  const currentPhase = boss.phases[phaseIdx] || 'Final Phase';

  const handleAttack = (idx: number) => {
    attackBoss(idx);
    if (state.bossDoneIds.length + 1 >= boss.hp) {
      setTimeout(() => {
        setIsFighting(false);
        setShowVictory(true);
      }, 500);
    }
  };

  const handleClaim = () => {
    claimBossReward();
    setShowVictory(false);
  };

  if (showVictory) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-8 text-center">
        <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[5px] text-red-500 uppercase mb-4">System Alert</p>
        <h2 className="font-['Rajdhani'] text-5xl font-bold text-red-500 leading-tight animate-[redPulse_1.5s_infinite]">BOSS<br />DEFEATED!</h2>
        <p className="text-sm text-slate-400 mt-4">{boss.n} has been slain!</p>
        <p className="font-['Rajdhani'] text-4xl font-bold text-amber-400 mt-6">+{boss.rew.toLocaleString()} EXP</p>
        <button 
          onClick={handleClaim}
          className="mt-10 bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-xl px-10 py-3.5 text-[#38bdf8] font-bold tracking-wider uppercase hover:bg-[#38bdf8]/20 transition-all"
        >
          Claim Reward
        </button>
      </div>
    );
  }

  if (isFighting) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#050002]/98 flex flex-col overflow-hidden">
        <div className="p-5 bg-gradient-to-b from-red-900/30 to-transparent flex-shrink-0">
          <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[5px] text-red-500 uppercase mb-1.5">Boss Battle — Solo Leveling System</p>
          <h2 className="font-['Rajdhani'] text-3xl font-bold text-white drop-shadow-[0_0_20px_rgba(248,113,113,0.4)]">{boss.n}</h2>
          <p className="text-[11px] text-slate-400 italic mt-1 mb-4">{boss.sub}</p>
          
          <div className="h-3 bg-black/60 rounded-full border border-red-500/20 overflow-hidden mb-1.5">
            <motion.div 
              className="h-full bg-gradient-to-r from-red-900 via-red-500 to-red-400"
              initial={{ width: '100%' }}
              animate={{ width: `${(currentHp / boss.hp) * 100}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          
          <div className="flex justify-between items-center font-['Rajdhani'] text-xs font-bold">
            <span className="text-red-500">{currentHp} HP</span>
            <span className="text-slate-600">{boss.hp} HP MAX</span>
          </div>
          
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
            {boss.phases.map((p, i) => (
              <div key={i} className="flex flex-col gap-1 min-w-[100px]">
                <div className={cn(
                  "h-1 rounded-full transition-all duration-500",
                  i < phaseIdx ? "bg-emerald-500" :
                  i === phaseIdx ? "bg-red-500 animate-pulse" :
                  "bg-white/10"
                )} />
                <div className="flex flex-col">
                  <span className={cn(
                    "font-['Rajdhani'] text-[8px] font-bold uppercase tracking-tighter",
                    i < phaseIdx ? "text-emerald-500" :
                    i === phaseIdx ? "text-red-500" :
                    "text-slate-600"
                  )}>
                    {i < phaseIdx ? 'Completed' : i === phaseIdx ? 'Current Phase' : 'Upcoming'}
                  </span>
                  <span className={cn(
                    "text-[10px] font-bold truncate",
                    i < phaseIdx ? "text-emerald-400/70" :
                    i === phaseIdx ? "text-white" :
                    "text-slate-500"
                  )}>
                    {p}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
          {bossExList.map((ex, i) => {
            const isDone = state.bossDoneIds.includes(i);
            const isOpen = openExIdx === i;
            
            return (
              <div 
                key={i}
                className={cn(
                  "rounded-xl border transition-all duration-300",
                  isDone ? "opacity-30 border-emerald-500/15 bg-emerald-500/05" : "border-red-500/15 bg-red-500/05"
                )}
              >
                <div className="flex items-center gap-3.5 p-3.5">
                  <div 
                    onClick={() => setOpenExIdx(isOpen ? null : i)}
                    className="flex-1 min-w-0 cursor-pointer"
                  >
                    <h4 className={cn("font-semibold text-sm truncate", isDone && "line-through")}>{ex.n}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">{ex.s} sets × {ex.r}</p>
                    <p className="text-[9px] text-slate-600 mt-0.5 truncate">{ex.m.slice(0, 3).join(' · ')}</p>
                    {!isDone && <p className="text-[8px] text-sky-400/40 mt-1 tracking-wider uppercase">Tap to view guide</p>}
                  </div>
                  
                  <div className="text-right flex-shrink-0 flex flex-col items-end gap-2">
                    <span className="font-['Rajdhani'] text-[10px] font-bold text-red-500">{isDone ? 'DONE' : '-1 HP'}</span>
                    {!isDone && (
                      <button 
                        onClick={() => handleAttack(i)}
                        className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-1.5 text-red-500 font-bold text-[10px] tracking-wider uppercase hover:bg-red-500/20 transition-all"
                      >
                        Attack
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-red-500/10 p-4"
                    >
                      <ExerciseAnim exerciseId={ex.id} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <div className="h-20" />
        </div>

        <button 
          onClick={() => setIsFighting(false)}
          className="absolute bottom-5 right-5 bg-black/80 border border-slate-700 rounded-lg px-5 py-2.5 text-slate-400 font-medium text-xs hover:bg-black transition-all"
        >
          Retreat
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-red-500/20 bg-red-500/05 p-3">
        <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[3px] text-red-400 uppercase mb-1">Boss Fight System</p>
        <p className="text-[11px] text-slate-400">An extra challenge beyond daily quests. Complete all phases to defeat the boss and claim massive EXP.</p>
      </div>

      {state.bossDefeatedToday ? (
        <div className="rounded-2xl border border-white/5 bg-black/40 p-6 text-center opacity-60">
          <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[5px] text-slate-500 uppercase mb-2">Boss Defeated Today</p>
          <h3 className="font-['Rajdhani'] text-2xl font-bold text-white mb-2">{boss.n}</h3>
          <p className="text-xs text-slate-500 italic mb-6">Victory claimed. A new boss awaits tomorrow.</p>
          <p className="font-['Rajdhani'] text-xl font-bold text-emerald-500">+{boss.rew.toLocaleString()} EXP Earned</p>
        </div>
      ) : (
        <div 
          onClick={() => setIsFighting(true)}
          className="relative overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-[#0f0308]/95 to-[#0c0212]/95 p-5 cursor-pointer hover:border-red-500/40 transition-all group"
        >
          <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_60px,rgba(248,113,113,0.012)_60px,rgba(248,113,113,0.012)_120px)] pointer-events-none" />
          
          <div className="flex justify-between items-start mb-2">
            <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[5px] text-red-500 uppercase">{boss.rank}-Rank Boss · {boss.hp} HP</p>
            <Sword size={16} className="text-red-500 group-hover:scale-110 transition-transform" />
          </div>
          
          <h3 className="font-['Rajdhani'] text-2xl font-bold text-white mb-1.5">{boss.n}</h3>
          <p className="text-xs text-slate-400 italic mb-4 line-clamp-2">{boss.q}</p>
          
          <div className="space-y-1.5 mb-4">
            <div className="h-2 bg-black/60 rounded-full border border-red-500/10 overflow-hidden">
              <div className="h-full bg-red-500/40" style={{ width: `${(currentHp / boss.hp) * 100}%` }} />
            </div>
            <div className="flex justify-between text-[9px] text-slate-600 font-bold uppercase tracking-widest">
              <span>{currentHp} HP Remaining</span>
              <span>{state.bossDoneIds.length}/{boss.hp}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {boss.phases.map((p, i) => (
              <span key={i} className={cn(
                "text-[8px] font-bold px-2 py-0.5 rounded border uppercase tracking-tighter",
                i < phaseIdx ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" :
                i === phaseIdx ? "bg-red-500/10 border-red-500/30 text-red-500" :
                "bg-white/5 border-white/10 text-slate-600"
              )}>
                {p}
              </span>
            ))}
          </div>

          <p className="font-['Rajdhani'] text-base font-bold text-red-500 mb-4">Reward: +{boss.rew.toLocaleString()} EXP</p>
          
          <div className="w-full bg-red-500/10 border border-red-500/20 rounded-xl py-3 text-center font-['Rajdhani'] text-lg font-bold tracking-[4px] text-red-500 uppercase group-hover:bg-red-500/20 transition-all">
            Challenge Boss
          </div>
        </div>
      )}
    </div>
  );
};
