import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { ChevronRight, Check, User, Calendar, Ruler, Weight, Dumbbell, Target, AlertTriangle, Trophy } from 'lucide-react';
import { format } from 'date-fns';

const STEPS = [
  'Awakening', 'Name', 'Age', 'Gender', 'Height', 'Weight', 
  'Experience', 'Days', 'Equipment', 'Body Type', 'Focus', 'Injuries', 'Goal', 'Arise'
];

export const Onboarding: React.FC = () => {
  const { updateState } = useHunter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    hunterName: '',
    age: 22,
    gender: 'm' as 'm' | 'f',
    height: 175,
    weight: 70,
    level: 0,
    days: 4,
    equip: 'none' as 'none' | 'home' | 'gym',
    body: 'avg' as 'ecto' | 'meso' | 'endo' | 'avg',
    focus: ['fullbody'],
    injuries: ['none'],
    goal: 'fit' as 'bulk' | 'cut' | 'fit' | 'strength'
  });

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep(s => Math.max(s - 1, 0));

  const handleArise = () => {
    updateState({
      ...formData,
      lastDate: format(new Date(), 'yyyy-MM-dd'),
      createdDate: format(new Date(), 'yyyy-MM-dd'),
      rankHist: [{ rank: 'E', date: format(new Date(), 'yyyy-MM-dd'), exp: 0 }]
    });
  };

  const progress = (step / (STEPS.length - 1)) * 100;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#020510] overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/5 z-10">
        <motion.div 
          className="h-full bg-gradient-to-r from-violet-600 via-sky-400 to-emerald-400"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
        />
      </div>

      <div className="relative flex-1 flex flex-col items-center justify-start pt-16 px-6 pb-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div 
              key="s0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center text-center max-w-sm"
            >
              <div className="relative w-32 h-32 flex items-center justify-center mb-8">
                <div className="absolute inset-0 rounded-full border border-sky-400/30 animate-[ringPulse_2s_infinite]" />
                <div className="absolute inset-2 rounded-full border border-sky-400/15 animate-[ringPulse_2s_0.4s_infinite]" />
                <span className="font-['Rajdhani'] text-4xl font-bold text-[#38bdf8] drop-shadow-[0_0_20px_rgba(56,189,248,0.6)] z-10">HSS</span>
              </div>
              <h1 className="font-['Rajdhani'] text-4xl font-bold tracking-[4px] text-white mb-2 animate-[glow_3s_infinite]">HUNTER SYSTEM</h1>
              <p className="font-['Rajdhani'] text-xs tracking-[6px] text-[#38bdf8]/70 uppercase mb-8">Solo Leveling Protocol</p>
              <p className="text-sm text-slate-400 leading-relaxed mb-10">The System has detected your potential. Answer 12 queries to forge your personalised hunter training protocol.</p>
              <button 
                onClick={next}
                className="w-full max-w-[280px] bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-xl py-4 font-['Rajdhani'] text-lg font-bold tracking-[2px] text-[#38bdf8] uppercase hover:bg-[#38bdf8]/20 transition-all"
              >
                Initialize System
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <StepWrapper key="s1" title="Hunter Name" subtitle="This will be displayed on your hunter profile" current={1} total={12}>
              <input 
                autoFocus
                className="w-full bg-[#38bdf8]/5 border border-[#38bdf8]/20 rounded-xl py-4 px-6 text-2xl font-medium text-center outline-none focus:border-amber-400/60 transition-all placeholder:text-slate-700"
                placeholder="Enter your name..."
                value={formData.hunterName}
                onChange={e => setFormData({ ...formData, hunterName: e.target.value })}
              />
              <ConfirmButton disabled={formData.hunterName.length < 2} onClick={next} />
            </StepWrapper>
          )}

          {step === 2 && (
            <StepWrapper key="s2" title="Your Age" subtitle="Used to calculate your metabolic rate" current={2} total={12}>
              <input 
                type="number"
                className="w-full bg-[#38bdf8]/5 border border-[#38bdf8]/20 rounded-xl py-4 px-6 text-2xl font-medium text-center outline-none focus:border-amber-400/60 transition-all"
                value={formData.age}
                onChange={e => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
              />
              <ConfirmButton disabled={formData.age < 13 || formData.age > 80} onClick={next} />
            </StepWrapper>
          )}

          {step === 3 && (
            <StepWrapper key="s3" title="Biological Sex" subtitle="Used for accurate BMR calculation" current={3} total={12}>
              <div className="grid grid-cols-2 gap-3 w-full">
                <OptionCard 
                  selected={formData.gender === 'm'} 
                  onClick={() => { setFormData({ ...formData, gender: 'm' }); next(); }}
                  label="Male"
                  icon={<div className="text-[#38bdf8] text-2xl">♂</div>}
                />
                <OptionCard 
                  selected={formData.gender === 'f'} 
                  onClick={() => { setFormData({ ...formData, gender: 'f' }); next(); }}
                  label="Female"
                  icon={<div className="text-pink-400 text-2xl">♀</div>}
                />
              </div>
            </StepWrapper>
          )}

          {step === 4 && (
            <StepWrapper key="s4" title="Height (cm)" subtitle="Used to personalise your plan" current={4} total={12}>
              <input 
                type="number"
                className="w-full bg-[#38bdf8]/5 border border-[#38bdf8]/20 rounded-xl py-4 px-6 text-2xl font-medium text-center outline-none focus:border-amber-400/60 transition-all"
                value={formData.height}
                onChange={e => setFormData({ ...formData, height: parseInt(e.target.value) || 0 })}
              />
              <ConfirmButton disabled={formData.height < 120 || formData.height > 230} onClick={next} />
            </StepWrapper>
          )}

          {step === 5 && (
            <StepWrapper key="s5" title="Body Weight (kg)" subtitle="Used for intensity and diet targets" current={5} total={12}>
              <input 
                type="number"
                className="w-full bg-[#38bdf8]/5 border border-[#38bdf8]/20 rounded-xl py-4 px-6 text-2xl font-medium text-center outline-none focus:border-amber-400/60 transition-all"
                value={formData.weight}
                onChange={e => setFormData({ ...formData, weight: parseInt(e.target.value) || 0 })}
              />
              <ConfirmButton disabled={formData.weight < 30 || formData.weight > 250} onClick={next} />
            </StepWrapper>
          )}

          {step === 6 && (
            <StepWrapper key="s6" title="Training Experience" subtitle="Determines starting difficulty" current={6} total={12}>
              <div className="flex flex-col gap-3 w-full">
                <OptionCard 
                  selected={formData.level === 0} 
                  onClick={() => { setFormData({ ...formData, level: 0 }); next(); }}
                  label="Beginner"
                  sub="New to training, 0-6 months"
                />
                <OptionCard 
                  selected={formData.level === 1} 
                  onClick={() => { setFormData({ ...formData, level: 1 }); next(); }}
                  label="Intermediate"
                  sub="6 months to 2 years experience"
                />
                <OptionCard 
                  selected={formData.level === 2} 
                  onClick={() => { setFormData({ ...formData, level: 2 }); next(); }}
                  label="Advanced"
                  sub="2+ years, serious athlete"
                />
              </div>
            </StepWrapper>
          )}

          {step === 7 && (
            <StepWrapper key="s7" title="Training Days" subtitle="Commitment per week" current={7} total={12}>
              <div className="grid grid-cols-3 gap-3 w-full">
                {[3, 4, 5, 6, 7].map(d => (
                  <OptionCard 
                    key={d}
                    selected={formData.days === d} 
                    onClick={() => { setFormData({ ...formData, days: d }); next(); }}
                    label={d.toString()}
                    sub="days"
                    className={d === 7 ? "col-span-2" : ""}
                  />
                ))}
              </div>
            </StepWrapper>
          )}

          {step === 8 && (
            <StepWrapper key="s8" title="Equipment" subtitle="Determines exercise pool" current={8} total={12}>
              <div className="flex flex-col gap-3 w-full">
                <OptionCard 
                  selected={formData.equip === 'none'} 
                  onClick={() => { setFormData({ ...formData, equip: 'none' }); next(); }}
                  label="No Equipment"
                  sub="Bodyweight training at home"
                />
                <OptionCard 
                  selected={formData.equip === 'home'} 
                  onClick={() => { setFormData({ ...formData, equip: 'home' }); next(); }}
                  label="Home Gym"
                  sub="Dumbbells, bands, pull-up bar"
                />
                <OptionCard 
                  selected={formData.equip === 'gym'} 
                  onClick={() => { setFormData({ ...formData, equip: 'gym' }); next(); }}
                  label="Full Gym Access"
                  sub="Barbells, machines, free weights"
                />
              </div>
            </StepWrapper>
          )}

          {step === 9 && (
            <StepWrapper key="s9" title="Body Type" subtitle="Describe your current build" current={9} total={12}>
              <div className="grid grid-cols-2 gap-3 w-full">
                <OptionCard 
                  selected={formData.body === 'ecto'} 
                  onClick={() => { setFormData({ ...formData, body: 'ecto' }); next(); }}
                  label="Slim / Lean"
                  sub="Fast metabolism"
                />
                <OptionCard 
                  selected={formData.body === 'meso'} 
                  onClick={() => { setFormData({ ...formData, body: 'meso' }); next(); }}
                  label="Athletic"
                  sub="Responds well"
                />
                <OptionCard 
                  selected={formData.body === 'endo'} 
                  onClick={() => { setFormData({ ...formData, body: 'endo' }); next(); }}
                  label="Heavy / Stocky"
                  sub="Gains easily"
                />
                <OptionCard 
                  selected={formData.body === 'avg'} 
                  onClick={() => { setFormData({ ...formData, body: 'avg' }); next(); }}
                  label="Average"
                  sub="Typical build"
                />
              </div>
            </StepWrapper>
          )}

          {step === 10 && (
            <StepWrapper key="s10" title="Target Muscles" subtitle="Select areas to develop" current={10} total={12}>
              <div className="grid grid-cols-2 gap-3 w-full">
                {['chest', 'back', 'arms', 'abs', 'legs', 'shoulders'].map(f => (
                  <OptionCard 
                    key={f}
                    selected={formData.focus.includes(f)} 
                    onClick={() => {
                      const nextFocus = formData.focus.includes(f) 
                        ? formData.focus.filter(x => x !== f)
                        : [...formData.focus.filter(x => x !== 'fullbody'), f];
                      setFormData({ ...formData, focus: nextFocus.length ? nextFocus : ['fullbody'] });
                    }}
                    label={f.charAt(0).toUpperCase() + f.slice(1)}
                  />
                ))}
                <OptionCard 
                  className="col-span-2"
                  selected={formData.focus.includes('fullbody')} 
                  onClick={() => setFormData({ ...formData, focus: ['fullbody'] })}
                  label="Full Body — All Areas"
                />
              </div>
              <ConfirmButton onClick={next} />
            </StepWrapper>
          )}

          {step === 11 && (
            <StepWrapper key="s11" title="Injuries?" subtitle="Exercises will be adjusted" current={11} total={12}>
              <div className="grid grid-cols-2 gap-3 w-full">
                <OptionCard 
                  className="col-span-2"
                  selected={formData.injuries.includes('none')} 
                  onClick={() => setFormData({ ...formData, injuries: ['none'] })}
                  label="No Injuries"
                />
                {['knee', 'back', 'shoulder', 'wrist', 'ankle', 'neck'].map(i => (
                  <OptionCard 
                    key={i}
                    selected={formData.injuries.includes(i)} 
                    onClick={() => {
                      const nextInj = formData.injuries.includes(i) 
                        ? formData.injuries.filter(x => x !== i)
                        : [...formData.injuries.filter(x => x !== 'none'), i];
                      setFormData({ ...formData, injuries: nextInj.length ? nextInj : ['none'] });
                    }}
                    label={i.charAt(0).toUpperCase() + i.slice(1) + ' Pain'}
                  />
                ))}
              </div>
              <ConfirmButton onClick={next} />
            </StepWrapper>
          )}

          {step === 12 && (
            <StepWrapper key="s12" title="Primary Goal" subtitle="Your entire plan is built around this" current={12} total={12}>
              <div className="flex flex-col gap-3 w-full">
                <OptionCard 
                  selected={formData.goal === 'bulk'} 
                  onClick={() => { setFormData({ ...formData, goal: 'bulk' }); next(); }}
                  label="Build Muscle (Bulk)"
                  sub="Caloric surplus for size"
                />
                <OptionCard 
                  selected={formData.goal === 'cut'} 
                  onClick={() => { setFormData({ ...formData, goal: 'cut' }); next(); }}
                  label="Lose Fat (Cut)"
                  sub="Caloric deficit for definition"
                />
                <OptionCard 
                  selected={formData.goal === 'fit'} 
                  onClick={() => { setFormData({ ...formData, goal: 'fit' }); next(); }}
                  label="Get Fit / Athletic"
                  sub="Overall conditioning"
                />
                <OptionCard 
                  selected={formData.goal === 'strength'} 
                  onClick={() => { setFormData({ ...formData, goal: 'strength' }); next(); }}
                  label="Pure Strength"
                  sub="Maximum power output"
                />
              </div>
            </StepWrapper>
          )}

          {step === 13 && (
            <motion.div 
              key="s13"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center w-full max-w-sm"
            >
              <p className="font-['Rajdhani'] text-[10px] font-semibold tracking-[5px] text-[#38bdf8] uppercase mb-4 opacity-80">System Analysis Complete</p>
              <h2 className="font-['Rajdhani'] text-3xl font-bold text-white mb-6">Hunter Profile Confirmed</h2>
              
              <div className="w-full bg-[#38bdf8]/5 border border-[#38bdf8]/10 rounded-xl p-4 text-left mb-8 space-y-3">
                <SummaryRow label="Hunter Name" value={formData.hunterName} />
                <SummaryRow label="Age / Sex" value={`${formData.age} yrs · ${formData.gender === 'f' ? 'Female' : 'Male'}`} />
                <SummaryRow label="Height / Weight" value={`${formData.height}cm · ${formData.weight}kg`} />
                <SummaryRow label="Training Level" value={['Beginner', 'Intermediate', 'Advanced'][formData.level]} />
                <SummaryRow label="Equipment" value={formData.equip === 'none' ? 'Bodyweight' : formData.equip === 'home' ? 'Home Gym' : 'Full Gym'} />
                <SummaryRow label="Goal" value={formData.goal.charAt(0).toUpperCase() + formData.goal.slice(1)} />
              </div>

              <button 
                onClick={handleArise}
                className="w-full max-w-[300px] bg-gradient-to-br from-blue-700 to-violet-600 rounded-2xl py-6 font-['Rajdhani'] text-3xl font-bold tracking-[5px] text-white uppercase animate-[arPulse_2s_infinite] hover:scale-105 transition-transform"
              >
                ARISE
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const StepWrapper: React.FC<{ title: string; subtitle: string; current: number; total: number; children: React.ReactNode }> = ({ title, subtitle, current, total, children }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="flex flex-col items-center w-full max-w-sm text-center"
  >
    <p className="font-['Rajdhani'] text-[10px] font-semibold tracking-[5px] text-[#38bdf8] uppercase mb-2 opacity-80">Query {current} / {total}</p>
    <h2 className="font-['Rajdhani'] text-3xl font-bold text-white mb-1.5 leading-tight">{title}</h2>
    <p className="text-xs text-slate-400 mb-6 leading-relaxed">{subtitle}</p>
    {children}
  </motion.div>
);

const OptionCard: React.FC<{ label: string; sub?: string; icon?: React.ReactNode; selected: boolean; onClick: () => void; className?: string }> = ({ label, sub, icon, selected, onClick, className }) => (
  <button 
    onClick={onClick}
    className={cn(
      "relative flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200",
      selected 
        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
        : "bg-[#38bdf8]/5 border-[#38bdf8]/20 text-white hover:bg-[#38bdf8]/10 hover:border-[#38bdf8]/40",
      className
    )}
  >
    {selected && <div className="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500" />}
    {icon && <div className="mb-2">{icon}</div>}
    <span className="text-sm font-semibold">{label}</span>
    {sub && <span className={cn("text-[10px] mt-1", selected ? "text-emerald-400/70" : "text-slate-400")}>{sub}</span>}
  </button>
);

const ConfirmButton: React.FC<{ disabled?: boolean; onClick: () => void }> = ({ disabled, onClick }) => (
  <button 
    disabled={disabled}
    onClick={onClick}
    className="mt-6 w-full max-w-[280px] bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-xl py-3.5 font-['Rajdhani'] text-base font-bold tracking-[2px] text-[#38bdf8] uppercase hover:bg-[#38bdf8]/20 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
  >
    Confirm
  </button>
);

const SummaryRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-start py-1.5 border-b border-[#38bdf8]/10 last:border-0">
    <span className="text-[10px] text-slate-500 uppercase tracking-wider pt-0.5">{label}</span>
    <span className="font-['Rajdhani'] text-sm font-semibold text-white text-right max-w-[65%]">{value}</span>
  </div>
);
