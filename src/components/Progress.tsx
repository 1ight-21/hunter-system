import React, { useState, useMemo } from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { Calendar as CalendarIcon, Trophy, BookOpen, ChevronRight, Lock, Search } from 'lucide-react';
import { RK, RN, RX, RC, RQ, BOSSES, EX } from '../data/constants';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isFuture, isPast } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { ExerciseAnim } from './ExerciseAnim';

export const Progress: React.FC = () => {
  const { state } = useHunter();
  const [tab, setTab] = useState<'cal' | 'road' | 'lib'>('cal');
  const [libCat, setLibCat] = useState('all');
  const [libEq, setLibEq] = useState('available');
  const [libLevel, setLibLevel] = useState('all');
  const [openExId, setOpenExId] = useState<string | null>(null);
  const [openRankIdx, setOpenRankIdx] = useState<number | null>(state.rankIdx);

  const [search, setSearch] = useState('');

  const filteredLibrary = useMemo(() => {
    return EX.filter(ex => {
      if (search && !ex.n.toLowerCase().includes(search.toLowerCase())) return false;
      if (libCat !== 'all' && ex.cat !== libCat) return false;
      if (libLevel !== 'all' && ex.lv.toString() !== libLevel) return false;
      if (libEq === 'available') {
        if (state.equip === 'none' && ex.eq !== 'none') return false;
        if (state.equip === 'home' && ex.eq === 'gym') return false;
      } else if (libEq !== 'all' && ex.eq !== libEq) return false;
      return true;
    });
  }, [libCat, libEq, libLevel, state.equip]);

  return (
    <div className="space-y-4">
      <div className="flex bg-[#0c1328]/90 border border-[#38bdf8]/10 rounded-xl p-1 gap-1">
        <TabButton active={tab === 'cal'} onClick={() => setTab('cal')} label="Calendar" icon={<CalendarIcon size={14} />} />
        <TabButton active={tab === 'road'} onClick={() => setTab('road')} label="Rank Road" icon={<Trophy size={14} />} />
        <TabButton active={tab === 'lib'} onClick={() => setTab('lib')} label="Library" icon={<BookOpen size={14} />} />
      </div>

      {tab === 'cal' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <CalendarView state={state} />
          
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-4 text-center">
              <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">Current Streak</p>
              <p className="font-['Rajdhani'] text-3xl font-bold text-amber-400 leading-none">{state.streak}</p>
              <p className="text-[10px] text-slate-500 mt-1.5">🔥 days</p>
            </div>
            <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-4 text-center">
              <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">Best Streak</p>
              <p className="font-['Rajdhani'] text-3xl font-bold text-white leading-none">{state.bestStreak}</p>
              <p className="text-[10px] text-slate-500 mt-1.5">days ever</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 py-2">
            <LegendItem label="Done" color="bg-emerald-500/20 border-emerald-500/40 text-emerald-400" icon="✓" />
            <LegendItem label="Missed" color="bg-red-500/10 border-red-500/20 text-red-400" icon="✗" />
            <LegendItem label="Today" color="bg-sky-500/10 border-sky-500/40 text-sky-400" icon="·" />
          </div>
        </div>
      )}

      {tab === 'road' && (
        <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {RK.map((r, i) => (
            <RankCard 
              key={r} 
              idx={i} 
              rank={r} 
              currentIdx={state.rankIdx} 
              isOpen={openRankIdx === i}
              onToggle={() => setOpenRankIdx(openRankIdx === i ? null : i)}
              totalExp={state.totalExp}
            />
          ))}
        </div>
      )}

      {tab === 'lib' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input 
              type="text"
              placeholder="Search exercises..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0c1328]/90 border border-[#38bdf8]/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white outline-none focus:border-[#38bdf8]/30 transition-all placeholder:text-slate-600"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {['all', '0', '1', '2'].map(l => (
              <button 
                key={l}
                onClick={() => setLibLevel(l)}
                className={cn(
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                  libLevel === l ? "bg-violet-500/10 border-violet-500/40 text-violet-400" : "bg-[#0c1328]/90 border-[#38bdf8]/10 text-slate-500"
                )}
              >
                {l === 'all' ? 'All Levels' : l === '0' ? 'Beginner' : l === '1' ? 'Intermediate' : 'Advanced'}
              </button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {['all', 'chest', 'back', 'shoulders', 'arms', 'abs', 'legs', 'fullbody'].map(c => (
              <button 
                key={c}
                onClick={() => setLibCat(c)}
                className={cn(
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                  libCat === c ? "bg-sky-500/10 border-sky-500/40 text-sky-400" : "bg-[#0c1328]/90 border-[#38bdf8]/10 text-slate-500"
                )}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {['available', 'all', 'none', 'home', 'gym'].map(e => (
              <button 
                key={e}
                onClick={() => setLibEq(e)}
                className={cn(
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                  libEq === e ? "bg-amber-500/10 border-amber-500/40 text-amber-400" : "bg-[#0c1328]/90 border-[#38bdf8]/10 text-slate-500"
                )}
              >
                {e === 'available' ? 'Compatible' : e === 'none' ? 'Bodyweight' : e === 'home' ? 'Home Gym' : e === 'gym' ? 'Full Gym' : 'All Equipment'}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredLibrary.map(ex => {
              const isLocked = ex.lv > state.level || (state.equip === 'none' && ex.eq !== 'none') || (state.equip === 'home' && ex.eq === 'gym');
              const isOpen = openExId === ex.id;
              const rankColor = RC[Math.min(ex.lv, RC.length - 1)];

              return (
                <div 
                  key={ex.id}
                  className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 overflow-hidden"
                >
                  <div 
                    onClick={() => setOpenExId(isOpen ? null : ex.id)}
                    className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-sky-400/05 transition-all"
                  >
                    <div className="flex-1 min-w-0 flex items-center gap-3">
                      <span className={cn("font-semibold text-sm truncate", isLocked && "opacity-40")}>
                        {isLocked && <Lock size={12} className="inline mr-1.5 mb-0.5" />}
                        {ex.n}
                      </span>
                      <span 
                        className="text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-tighter"
                        style={{ color: rankColor, borderColor: rankColor + '44', backgroundColor: rankColor + '0f' }}
                      >
                        {['BEG', 'INT', 'ADV'][ex.lv]}
                      </span>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-['Rajdhani'] text-xs font-bold text-amber-400">+{ex.e} EXP</p>
                    </div>
                  </div>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="border-t border-[#38bdf8]/05 p-4 space-y-3"
                      >
                        <ExerciseAnim exerciseId={ex.id} />
                        <div className="flex flex-wrap gap-1.5">
                          {ex.m.map(m => (
                            <span key={m} className="text-[9px] font-bold bg-[#38bdf8]/07 border border-[#38bdf8]/14 rounded px-2 py-0.5 text-[#38bdf8] uppercase">
                              {m}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{ex.d}</p>
                        <p className="text-[10px] text-slate-600 uppercase tracking-widest">Equipment: {ex.eq === 'none' ? 'Bodyweight' : ex.eq === 'home' ? 'Home Gym' : 'Full Gym'}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all",
      active ? "bg-sky-500/10 text-sky-400" : "text-slate-600 hover:text-slate-400"
    )}
  >
    {icon}
    {label}
  </button>
);

const CalendarView: React.FC<{ state: any }> = ({ state }) => {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = monthStart.getDay();
  
  const completedDays = state.completedDays || [];
  const createdDate = state.createdDate || format(now, 'yyyy-MM-dd');

  return (
    <div className="rounded-2xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-5">
      <h3 className="font-['Rajdhani'] text-xl font-bold text-white mb-1">{format(now, 'MMMM yyyy')}</h3>
      <p className="text-[10px] text-slate-500 mb-6 uppercase tracking-widest">Training History</p>
      
      <div className="grid grid-cols-7 gap-1">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={`${d}-${i}`} className="text-center text-[9px] font-bold text-slate-600 py-1 uppercase">{d}</div>
        ))}
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isToday = isSameDay(day, now);
          const isFutureDay = isFuture(day);
          const isBeforeCreated = isPast(day) && dateStr < createdDate && !isToday;
          const isDone = completedDays.includes(dateStr) || (isToday && state.doneTodayIds.length >= 5 && state.bonusGot);
          
          let dayClass = "bg-white/05 text-slate-600";
          let mark = "·";

          if (isToday) {
            dayClass = isDone ? "bg-emerald-500/20 border-2 border-emerald-500/60 text-emerald-400" : "bg-sky-500/10 border-2 border-sky-500/40 text-sky-400";
            mark = isDone ? "✓" : "·";
          } else if (isFutureDay || isBeforeCreated) {
            dayClass = "bg-white/02 text-slate-800";
            mark = "·";
          } else if (isDone) {
            dayClass = "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500";
            mark = "✓";
          } else {
            dayClass = "bg-red-500/05 border border-red-500/20 text-red-500/60";
            mark = "✗";
          }

          return (
            <div 
              key={dateStr} 
              className={cn("aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all", dayClass)}
            >
              <span className="text-[11px] font-bold">{format(day, 'd')}</span>
              <span className="text-[8px] absolute bottom-1 opacity-70">{mark}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const LegendItem: React.FC<{ label: string; color: string; icon: string }> = ({ label, color, icon }) => (
  <div className={cn("flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-tighter", color)}>
    <span>{icon}</span>
    <span>{label}</span>
  </div>
);

const RankCard: React.FC<{ idx: number; rank: string; currentIdx: number; isOpen: boolean; onToggle: () => void; totalExp: number }> = ({ idx, rank, currentIdx, isOpen, onToggle, totalExp }) => {
  const isReached = idx <= currentIdx;
  const isCurrent = idx === currentIdx;
  const color = RC[idx];
  const boss = BOSSES[idx];
  
  const status = isCurrent ? 'NOW' : isReached ? 'CLEARED' : 'LOCKED';
  const statusColor = isCurrent ? color : isReached ? '#10b981' : '#475569';

  return (
    <div className={cn(
      "rounded-xl border transition-all duration-300 overflow-hidden",
      isCurrent ? "border-[#38bdf8]/30 bg-[#0c1328]/95 shadow-[0_0_20px_rgba(56,189,248,0.07)]" : "border-[#38bdf8]/10 bg-[#0c1328]/85"
    )}>
      <div 
        onClick={onToggle}
        className="flex items-center gap-4 p-4 cursor-pointer"
      >
        <div 
          className="font-['Rajdhani'] text-3xl font-bold w-10 text-center leading-none"
          style={{ color: isReached ? color : '#334155', textShadow: isCurrent ? `0 0 14px ${color}` : 'none' }}
        >
          {rank}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={cn("font-semibold text-sm", isReached ? "text-white" : "text-slate-600")}>{RN[idx]}</h4>
          <p className="text-[10px] text-slate-500 mt-0.5">{RX[idx].toLocaleString()} – {idx < RK.length - 1 ? (RX[idx+1] - 1).toLocaleString() : '∞'} EXP</p>
        </div>
        <div className="text-right flex-shrink-0">
          <span className="font-['Rajdhani'] text-[10px] font-bold tracking-widest" style={{ color: statusColor }}>{status}</span>
        </div>
      </div>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-[#38bdf8]/10 px-4 pb-4"
          >
            <div className="pt-4 space-y-4">
              {isCurrent && (
                <div>
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1.5 font-bold uppercase tracking-widest">
                    <span>Progress to next rank</span>
                    <span>{totalExp.toLocaleString()} / {idx < RK.length - 1 ? RX[idx+1].toLocaleString() : 'MAX'} EXP</span>
                  </div>
                  <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ 
                        width: `${idx >= RK.length - 1 ? 100 : ((totalExp - RX[idx]) / (RX[idx+1] - RX[idx])) * 100}%`,
                        background: `linear-gradient(90deg, ${color}66, ${color})`
                      }} 
                    />
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-red-500/15 bg-red-500/05 p-3.5">
                <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[3px] text-red-500 uppercase mb-1.5">Rank Boss</p>
                <h5 className="font-bold text-sm text-white">{boss.n}</h5>
                <p className="text-[10px] text-slate-500 mt-0.5">{boss.sub}</p>
                <p className="text-[10px] text-violet-400 italic mt-2 leading-relaxed">"{boss.q}"</p>
                <p className="text-[9px] text-slate-600 mt-3 font-medium">HP: {boss.hp} phases · Reward: +{boss.rew.toLocaleString()} EXP</p>
              </div>

              <div>
                <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-2">Exercises Unlocked</p>
                <div className="flex flex-wrap gap-1.5">
                  {EX.filter(ex => ex.lv === Math.min(idx, 2)).slice(0, 8).map(ex => (
                    <span key={ex.id} className="text-[9px] font-bold bg-[#38bdf8]/07 border border-[#38bdf8]/14 rounded px-2 py-0.5 text-slate-400 uppercase">
                      {ex.n}
                    </span>
                  ))}
                  {EX.filter(ex => ex.lv === Math.min(idx, 2)).length > 8 && (
                    <span className="text-[9px] font-bold bg-[#38bdf8]/07 border border-[#38bdf8]/14 rounded px-2 py-0.5 text-slate-500 uppercase">
                      +{EX.filter(ex => ex.lv === Math.min(idx, 2)).length - 8} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
