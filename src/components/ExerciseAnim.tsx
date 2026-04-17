import React, { useMemo } from 'react';
import { Exercise } from '../types/hunter';
import { useHunter } from '../hooks/useHunter';
import { motion, AnimatePresence } from 'motion/react';
import { EX } from '../data/constants';

interface ExerciseAnimProps {
  exerciseId: string;
}

export const ExerciseAnim: React.FC<ExerciseAnimProps> = ({ exerciseId }) => {
  const { state } = useHunter();
  const gender = state.gender || 'm';
  const isMale = gender !== 'f';
  
  const MU: Record<string, string> = {
    'Chest': 'chest', 'Upper Chest': 'chest', 'Inner Chest': 'chest', 'Outer Chest': 'chest',
    'Triceps': 'triceps', 'Tricep Long Head': 'triceps',
    'Shoulders': 'shoulders', 'Front Delt': 'shoulders', 'Side Delt': 'shoulders',
    'Rear Delt': 'shoulders', 'All Delt Heads': 'shoulders',
    'Biceps': 'biceps', 'Bicep Peak': 'biceps', 'Brachialis': 'biceps',
    'Forearms': 'forearms', 'Back': 'back', 'Upper Back': 'back', 'Lower Back': 'back',
    'Lats': 'back', 'Traps': 'back', 'Core': 'core', 'Abs': 'core', 'Obliques': 'core',
    'Deep Core': 'core', 'Full Core': 'core', 'Glutes': 'glutes', 'Hip Flexors': 'hip',
    'Quads': 'quads', 'Hamstrings': 'hamstrings', 'Calves': 'calves',
    'Full Body': 'full', 'Cardio': 'full'
  };

  const ex = EX.find((e) => e.id === exerciseId);
  if (!ex) return null;

  const active = [...new Set(ex.m.map((m: string) => MU[m] || '').filter(Boolean))];
  const isFull = active.includes('full');
  const isA = (...k: string[]) => isFull || k.some(x => active.includes(x));
  const needsBack = isA('back', 'glutes', 'hamstrings') && !isA('chest', 'core', 'biceps', 'quads');

  const hi = (...k: string[]) => isA(...k) 
    ? { fill: 'rgba(56, 189, 248, 0.7)', stroke: '#38bdf8', strokeWidth: 1 } 
    : { fill: 'rgba(255, 255, 255, 0.03)', stroke: 'rgba(255, 255, 255, 0.08)', strokeWidth: 0.5 };

  const glw = (...k: string[]) => isA(...k) ? { filter: 'url(#fireGlow)' } : {};

  const getPulseProps = (muscles: string[]) => {
    if (!isA(...muscles)) return {};
    return {
      animate: { opacity: [0.4, 1, 0.4] },
      transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
    };
  };

  const FireFilter = () => (
    <defs>
      <filter id="fireGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
        <feColorMatrix in="blur" type="matrix" values="0 0 0 0 0.22  0 0 0 0 0.74  0 0 0 0 0.97  0 0 0 1.5 0" result="glow" />
        <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="3" seed="1">
          <animate attributeName="seed" from="1" to="100" dur="1.5s" repeatCount="indefinite" />
        </feTurbulence>
        <feDisplacementMap in="glow" scale="6" xChannelSelector="R" yChannelSelector="G" result="fire" />
        <feMerge>
          <feMergeNode in="fire" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );

  const FrontDiagram = () => (
    <g transform="translate(5, 5) scale(0.95)">
      <FireFilter />
      <motion.line 
        x1="0" y1="0" x2="120" y2="0" 
        stroke="rgba(56, 189, 248, 0.3)" 
        strokeWidth="2"
        animate={{ y: [0, 220, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
      {/* Head */}
      <path d="M50 15 Q50 5 60 5 Q70 5 70 15 Q70 25 60 25 Q50 25 50 15" {...hi()} />
      {/* Torso */}
      <motion.path d="M40 30 Q60 25 80 30 L85 80 Q60 85 35 80 Z" {...hi('chest', 'core')} {...glw('chest', 'core')} {...getPulseProps(['chest', 'core'])} />
      {/* Chest Details */}
      <motion.path d="M45 35 Q60 32 75 35 L72 50 Q60 52 48 50 Z" {...hi('chest')} {...glw('chest')} opacity="0.8" {...getPulseProps(['chest'])} />
      {/* Abs Details */}
      <motion.path d="M50 55 Q60 55 70 55 L68 75 Q60 78 52 75 Z" {...hi('core')} {...glw('core')} opacity="0.6" {...getPulseProps(['core'])} />
      {/* Shoulders */}
      <motion.path d="M30 30 Q40 25 45 35 L35 45 Z" {...hi('shoulders')} {...glw('shoulders')} {...getPulseProps(['shoulders'])} />
      <motion.path d="M90 30 Q80 25 75 35 L85 45 Z" {...hi('shoulders')} {...glw('shoulders')} {...getPulseProps(['shoulders'])} />
      {/* Arms */}
      <motion.path d="M35 45 L25 75" {...hi('biceps', 'triceps')} {...glw('biceps', 'triceps')} strokeWidth="8" {...getPulseProps(['biceps', 'triceps'])} />
      <motion.path d="M85 45 L95 75" {...hi('biceps', 'triceps')} {...glw('biceps', 'triceps')} strokeWidth="8" {...getPulseProps(['biceps', 'triceps'])} />
      <motion.path d="M25 75 L20 105" {...hi('forearms')} {...glw('forearms')} strokeWidth="6" {...getPulseProps(['forearms'])} />
      <motion.path d="M95 75 L100 105" {...hi('forearms')} {...glw('forearms')} strokeWidth="6" {...getPulseProps(['forearms'])} />
      {/* Legs */}
      <motion.path d="M40 85 L30 140" {...hi('quads')} {...glw('quads')} strokeWidth="12" {...getPulseProps(['quads'])} />
      <motion.path d="M80 85 L90 140" {...hi('quads')} {...glw('quads')} strokeWidth="12" {...getPulseProps(['quads'])} />
      <motion.path d="M30 140 L35 200" {...hi('calves')} {...glw('calves')} strokeWidth="9" {...getPulseProps(['calves'])} />
      <motion.path d="M90 140 L85 200" {...hi('calves')} {...glw('calves')} strokeWidth="9" {...getPulseProps(['calves'])} />
    </g>
  );

  const BackDiagram = () => (
    <g transform="translate(5, 5) scale(0.95)">
      <FireFilter />
      <motion.line 
        x1="0" y1="0" x2="120" y2="0" 
        stroke="rgba(56, 189, 248, 0.3)" 
        strokeWidth="2"
        animate={{ y: [0, 220, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
      {/* Head */}
      <path d="M50 15 Q50 5 60 5 Q70 5 70 15 Q70 25 60 25 Q50 25 50 15" {...hi()} />
      {/* Back */}
      <motion.path d="M40 30 Q60 25 80 30 L85 80 Q60 85 35 80 Z" {...hi('back')} {...glw('back')} {...getPulseProps(['back'])} />
      {/* Lats/Traps Details */}
      <motion.path d="M45 32 Q60 28 75 32 L80 55 Q60 60 40 55 Z" {...hi('back')} {...glw('back')} opacity="0.8" {...getPulseProps(['back'])} />
      {/* Lower Back */}
      <motion.path d="M50 60 Q60 62 70 60 L68 80 Q60 82 52 80 Z" {...hi('back')} {...glw('back')} opacity="0.6" {...getPulseProps(['back'])} />
      {/* Shoulders */}
      <motion.path d="M30 30 Q40 25 45 35 L35 45 Z" {...hi('shoulders')} {...glw('shoulders')} {...getPulseProps(['shoulders'])} />
      <motion.path d="M90 30 Q80 25 75 35 L85 45 Z" {...hi('shoulders')} {...glw('shoulders')} {...getPulseProps(['shoulders'])} />
      {/* Arms */}
      <motion.path d="M35 45 L25 75" {...hi('triceps')} {...glw('triceps')} strokeWidth="8" {...getPulseProps(['triceps'])} />
      <motion.path d="M85 45 L95 75" {...hi('triceps')} {...glw('triceps')} strokeWidth="8" {...getPulseProps(['triceps'])} />
      {/* Glutes */}
      <motion.path d="M35 80 Q60 75 85 80 L80 105 Q60 110 40 105 Z" {...hi('glutes')} {...glw('glutes')} {...getPulseProps(['glutes'])} />
      {/* Legs */}
      <motion.path d="M40 105 L30 150" {...hi('hamstrings')} {...glw('hamstrings')} strokeWidth="12" {...getPulseProps(['hamstrings'])} />
      <motion.path d="M80 105 L90 150" {...hi('hamstrings')} {...glw('hamstrings')} strokeWidth="12" {...getPulseProps(['hamstrings'])} />
      <motion.path d="M30 150 L35 210" {...hi('calves')} {...glw('calves')} strokeWidth="9" {...getPulseProps(['calves'])} />
      <motion.path d="M90 150 L85 210" {...hi('calves')} {...glw('calves')} strokeWidth="9" {...getPulseProps(['calves'])} />
    </g>
  );

  // Movement Animation Figure
  const MovementFigure = () => {
    const n = ex.n.toLowerCase();
    const isPush = n.includes('push-up') || n.includes('push up') || (n.includes('bench') && n.includes('press'));
    const isSquat = n.includes('squat') || n.includes('wall sit') || n.includes('lunge');
    const isPull = n.includes('pull-up') || n.includes('chin-up') || n.includes('row') || n.includes('pulldown');
    const isAbs = n.includes('crunch') || n.includes('leg raise') || n.includes('plank') || n.includes('sit up');
    const isCurl = n.includes('curl');

    const color = isMale ? '#38bdf8' : '#f472b6';
    const strokeWidth = 6;

    // Animation Variants
    const variants = {
      pushup: {
        y: [0, 40, 0],
        scaleY: [1, 0.9, 1],
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
      },
      squat: {
        y: [0, 60, 0],
        scaleY: [1, 0.8, 1],
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
      },
      pullup: {
        y: [40, 0, 40],
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
      },
      abs: {
        rotate: [0, -30, 0],
        y: [0, -10, 0],
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
      },
      curl: {
        armRotate: [0, -110, 0],
        transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const }
      },
      jumping: {
        y: [0, -40, 0],
        scaleY: [1, 1.1, 1],
        transition: { duration: 0.8, repeat: Infinity, ease: "easeOut" as const }
      }
    };

    let type: keyof typeof variants | 'idle' = 'idle';
    if (isPush) type = 'pushup';
    else if (isSquat) type = 'squat';
    else if (isPull) type = 'pullup';
    else if (isAbs) type = 'abs';
    else if (isCurl) type = 'curl';
    else if (n.includes('jump') || n.includes('burpee')) type = 'jumping';

    const animation = type !== 'idle' ? variants[type] : {};

    return (
      <svg width="140" height="240" viewBox="0 0 140 240" className="mx-auto">
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={color} stopOpacity="0.2" />
          </linearGradient>
        </defs>
        
        <motion.g 
          animate={type !== 'idle' && type !== 'curl' ? animation : {}}
          style={{ originX: '70px', originY: '120px' }}
        >
          {/* Head */}
          <circle cx="70" cy="40" r="12" fill="none" stroke={color} strokeWidth="2" />
          
          {/* Torso */}
          <line x1="70" y1="52" x2="70" y2="110" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          
          {/* Arms */}
          <motion.g 
            animate={type === 'curl' ? { rotate: variants.curl.armRotate } : {}}
            transition={type === 'curl' ? variants.curl.transition : {}}
            style={{ originX: '70px', originY: '55px' }}
          >
            <line x1="70" y1="55" x2="45" y2="85" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <line x1="45" y1="85" x2="40" y2="115" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          </motion.g>
          <motion.g 
            animate={type === 'curl' ? { rotate: variants.curl.armRotate.map(v => -v) } : {}}
            transition={type === 'curl' ? variants.curl.transition : {}}
            style={{ originX: '70px', originY: '55px' }}
          >
            <line x1="70" y1="55" x2="95" y2="85" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <line x1="95" y1="85" x2="100" y2="115" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          </motion.g>

          {/* Legs */}
          <g>
            <line x1="70" y1="110" x2="55" y2="160" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <line x1="55" y1="160" x2="50" y2="210" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          </g>
          <g>
            <line x1="70" y1="110" x2="85" y2="160" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
            <line x1="85" y1="160" x2="90" y2="210" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          </g>

          {/* Equipment Overlay */}
          {isPush && n.includes('bench') && (
            <line x1="30" y1="115" x2="110" y2="115" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          )}
          {isPull && n.includes('pull-up') && (
            <line x1="20" y1="20" x2="120" y2="20" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          )}
        </motion.g>

        {/* Ground Line */}
        <line x1="20" y1="220" x2="120" y2="220" stroke="rgba(56,189,248,0.2)" strokeWidth="1" />
      </svg>
    );
  };

  const muscleLabel = active.map(a => a.charAt(0).toUpperCase() + a.slice(1)).join(' · ') || ex.m.join(' · ');
  const viewLbl = needsBack ? 'Back View' : 'Front View';

  return (
    <div className="bg-[#040816]/97 border border-[#38bdf8]/15 rounded-2xl overflow-hidden shadow-2xl">
      <div className="px-4 py-3 border-b border-[#38bdf8]/10 flex items-center justify-between bg-black/20">
        <div>
          <div className="font-['Rajdhani'] text-[10px] font-bold tracking-[4px] text-[#38bdf8] uppercase">Technical Protocol</div>
          <div className="text-xs text-slate-400 mt-0.5">{ex.n}</div>
        </div>
        <span className="text-[10px] text-slate-500 bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-md px-2 py-1 uppercase font-bold">
          {isMale ? 'Male' : 'Female'} · {viewLbl}
        </span>
      </div>
      
      <div className="flex h-[280px]">
        {/* Muscle Map Side */}
        <div className="flex-1 p-4 border-r border-[#38bdf8]/10 text-center relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.08)_0%,transparent_70%)]" />
          <div className="text-[9px] font-bold tracking-[3px] text-slate-600 uppercase mb-4 relative z-10">Anatomy Scan</div>
          <svg width="120" height="220" viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg" className="mx-auto relative z-10">
            {needsBack ? <BackDiagram /> : <FrontDiagram />}
          </svg>
        </div>

        {/* Movement Side */}
        <div className="flex-1 p-4 text-center relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.05)_0%,transparent_70%)]" />
          <div className="text-[9px] font-bold tracking-[3px] text-slate-600 uppercase mb-4 relative z-10">Movement Pattern</div>
          <div className="relative z-10">
            <MovementFigure />
            {/* Energy Particles */}
            <AnimatePresence>
              {isA('full', 'chest', 'back', 'quads') && [1, 2, 3, 4, 5].map(i => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ 
                    opacity: [0, 0.8, 0], 
                    scale: [0, 1.5, 0],
                    x: (Math.random() - 0.5) * 100,
                    y: (Math.random() - 0.5) * 100
                  }}
                  transition={{ 
                    duration: 1 + Math.random(), 
                    repeat: Infinity, 
                    delay: i * 0.2 
                  }}
                  className="absolute top-1/2 left-1/2 w-1 h-1 bg-[#38bdf8] rounded-full blur-[1px]"
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-black/30 border-t border-[#38bdf8]/10">
        <div className="text-[9px] font-bold tracking-[3px] text-[#38bdf8]/40 uppercase mb-1">Primary Activation</div>
        <div className="text-xs text-[#38bdf8] font-semibold tracking-wide">{muscleLabel}</div>
      </div>
    </div>
  );
};
