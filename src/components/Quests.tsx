import React, { useState } from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { Check, Clock, Info, Trophy } from 'lucide-react';
import { ExerciseAnim } from './ExerciseAnim';
import { motion, AnimatePresence } from 'motion/react';
import { BONUS } from '../data/constants';

export const Quests: React.FC = () => {
  const { state, getDailyQuests, completeQuest } = useHunter();
  const [openId, setOpenId] = useState<string | null>(null);
  
  const quests = getDailyQuests();
  const completedCount = quests.filter(q => state.doneTodayIds.includes(q.id)).length;
  const progress = (completedCount / quests.length) * 100;
  const allCompleted = completedCount === quests.length;

  return (
    <div className="space-y-3">
      {state.missedY && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/05 p-3">
          <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[3px] text-red-400 uppercase mb-1">System Warning — Streak Lost</p>
          <p className="text-[11px] text-slate-400">Yesterday's quests were not completed. Do not fail again, Hunter.</p>
        </div>
      )}

      {!state.injuries.includes('none') && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/05 p-3">
          <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[3px] text-amber-400 uppercase mb-1">Protocol Modified</p>
          <p className="text-[11px] text-slate-400">Exercises adjusted for: {state.injuries.join(', ')}. Train smart.</p>
        </div>
      )}

      <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-['Rajdhani'] text-[10px] font-bold tracking-[4px] text-[#38bdf8] uppercase">Daily Quests</span>
          <div className="flex items-center gap-1 text-red-500 font-['Rajdhani'] text-xs font-bold">
            <Clock size={12} />
            <span>00:00:00</span>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mb-2">{completedCount} / {quests.length} Complete</p>
        <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-violet-600 to-sky-400"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        {quests.map((ex) => {
          const isDone = state.doneTodayIds.includes(ex.id);
          const isOpen = openId === ex.id;

          return (
            <div 
              key={ex.id}
              className={cn(
                "rounded-xl border transition-all duration-300 overflow-hidden",
                isDone ? "opacity-40 border-emerald-500/15 bg-black/20" : "border-[#38bdf8]/10 bg-[#0c1328]/85"
              )}
            >
              <div 
                onClick={() => setOpenId(isOpen ? null : ex.id)}
                className="flex items-center gap-3.5 p-3.5 cursor-pointer"
              >
                <div className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                  isDone ? "bg-emerald-500 border-emerald-500" : "border-sky-400/30"
                )}>
                  {isDone && <Check size={12} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={cn("font-semibold text-sm truncate", isDone && "line-through")}>{ex.n}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{ex.s} sets × {ex.r} · {ex.m[0]}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-['Rajdhani'] text-sm font-bold text-amber-400">+{ex.e}</p>
                  <p className="text-[9px] text-slate-600 uppercase tracking-tighter">EXP</p>
                </div>
              </div>

              <AnimatePresence>
                {isOpen && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-[#38bdf8]/10"
                  >
                    <div className="p-4 space-y-3">
                      <ExerciseAnim exerciseId={ex.id} />
                      
                      <div className="flex flex-wrap gap-1.5">
                        {ex.m.map(m => (
                          <span key={m} className="text-[9px] font-bold bg-[#38bdf8]/07 border border-[#38bdf8]/14 rounded px-2 py-0.5 text-[#38bdf8] uppercase">
                            {m}
                          </span>
                        ))}
                      </div>
                      
                      <p className="text-xs text-slate-400 leading-relaxed">{ex.d}</p>
                      
                      <div className="bg-amber-400/05 border-l-2 border-amber-400/30 rounded-r py-2 px-3">
                        <p className="text-[11px] text-amber-400 leading-relaxed">
                          <span className="font-bold">Tip:</span> {ex.tip}
                        </p>
                      </div>

                      {!isDone ? (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            completeQuest(ex.id, ex.e);
                          }}
                          className="w-full bg-emerald-500/10 border border-emerald-500/25 rounded-lg py-2.5 text-emerald-400 font-bold text-xs tracking-wider uppercase hover:bg-emerald-500/20 transition-all"
                        >
                          Mark as Complete
                        </button>
                      ) : (
                        <div className="text-center py-1">
                          <span className="text-[10px] font-bold text-emerald-500 tracking-widest uppercase">Completed</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {allCompleted && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/10 to-sky-400/5 p-6 text-center"
          >
            <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[4px] text-amber-400 uppercase mb-1.5">All Quests Complete</p>
            <p className="text-[11px] text-slate-400 mb-2">Daily Completion Bonus</p>
            <p className="font-['Rajdhani'] text-4xl font-bold text-amber-400">+{BONUS[state.rankIdx]} EXP</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
