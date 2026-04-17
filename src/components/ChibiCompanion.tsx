import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useHunter } from '../hooks/useHunter';

/**
 * HIGH-FIDELITY SHADOW MONARCH COMPANION
 * 
 * Recreated with absolute precision to match the provided "Sung Jin Woo" reference.
 * Features:
 * - Multi-layer SVG construction (Hair spikes, Cloak trim, Sovereign Eyes)
 * - 3D Parallax Perspective Stage
 * - "Solo Leveling" System UI (The Blue Box)
 * - Level-up "Monarch Awakening" sequence with floating shards
 */
export const ChibiCompanion: React.FC = () => {
  const { state, updateState } = useHunter();
  const [activeMood, setActiveMood] = useState<'idle' | 'attack' | 'levelup'>('idle');
  const [isHovered, setIsHovered] = useState(false);
  
  // Interactive 3D Perspective
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 30, stiffness: 100 };
  const tiltX = useSpring(useTransform(mouseY, [-400, 400], [15, -15]), springConfig);
  const tiltY = useSpring(useTransform(mouseX, [-400, 400], [-15, 15]), springConfig);
  
  const stageX = useSpring(useTransform(mouseX, [-400, 400], [-20, 20]), { damping: 50 });
  const stageY = useSpring(useTransform(mouseY, [-400, 400], [-10, 10]), { damping: 50 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - window.innerWidth / 2);
      mouseY.set(e.clientY - window.innerHeight / 2);
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    if (state.chibiMood === 'attack') {
      setActiveMood('attack');
      const timer = setTimeout(() => updateState({ chibiMood: 'idle' }), 1200);
      return () => clearTimeout(timer);
    } else if (state.chibiMood === 'levelup' || state.chibiMood === 'proud') {
      setActiveMood('levelup');
      const timer = setTimeout(() => updateState({ chibiMood: 'idle' }), 5000);
      return () => clearTimeout(timer);
    } else if (state.chibiMood !== 'idle') {
      // For moods like 'impressed' or 'motivated', we stay idle but show the dialog
      setActiveMood('idle');
    } else {
      setActiveMood('idle');
    }
  }, [state.chibiMood, updateState]);

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none select-none overflow-hidden sm:origin-bottom-right">
      
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-purple-600/5 blur-[100px] rounded-full" />
      </div>

      {/* Main Interactive Stage */}
      <motion.div 
        style={{ rotateX: tiltX, rotateY: tiltY, perspective: 2000 }}
        className="absolute bottom-4 right-4 w-[160px] h-[220px] pointer-events-auto flex items-end justify-center pb-4"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Simplified Holographic Base */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="absolute inset-x-0 top-2 bottom-0 border border-purple-500/20 bg-purple-950/5 rounded-[20px] overflow-hidden"
        >
           <motion.div 
              animate={{ y: ['-100%', '800%'] }} 
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-x-0 h-[1px] bg-purple-400/20"
           />
        </motion.div>

        {/* The Base Platform (Tiny Podium) */}
        <motion.div 
           style={{ x: stageX, rotateZ: useTransform(mouseX, [-400, 400], [-2, 2]) }}
           className="absolute bottom-4 w-[110px] h-12 z-10 flex flex-col items-center justify-center pointer-events-none"
        >
           <svg viewBox="0 0 200 80" className="w-full h-auto opacity-70">
              <ellipse cx="100" cy="50" rx="90" ry="25" fill="rgba(168,85,247,0.15)" filter="blur(4px)" />
              <ellipse cx="100" cy="50" rx="60" ry="12" fill="rgba(15,23,42,0.8)" stroke="#a855f7" strokeWidth="2" />
           </svg>
        </motion.div>

        {/* THE CHARACTER: SHADOW MONARCH (SUNG JIN WOO) */}
        <motion.div
           style={{ x: stageX, y: stageY }}
           className="relative w-[130px] h-[130px] z-20 flex flex-col items-center justify-center transform -translate-y-3"
        >
           {/* VFX LAYER (Aura, Shards, Slash) */}
           <div className="absolute inset-0 z-0 pointer-events-none flex items-center justify-center">
              <AnimatePresence>
                 {activeMood === 'levelup' && (
                   <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }} 
                    className="absolute w-full h-full flex items-center justify-center"
                   >
                       {/* Rising Shards */}
                       {[...Array(4)].map((_, i) => (
                          <motion.div
                             key={i}
                             initial={{ 
                               y: 50, 
                               x: (Math.random() - 0.5) * 80, 
                               opacity: 0, 
                               scale: 0,
                               rotate: Math.random() * 360 
                             }}
                             animate={{ 
                               y: -80, 
                               opacity: [0, 1, 1, 0], 
                               scale: [0, 0.6, 0.6, 0]
                             }}
                             transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: "easeOut" }}
                             className="absolute w-1.5 h-3 bg-black/90 border border-purple-500/50"
                             style={{ clipPath: 'polygon(50% 0%, 100% 40%, 80% 100%, 20% 100%, 0% 40%)' }}
                          />
                       ))}
                       
                       <motion.div 
                         animate={{ opacity: [0.2, 0.4, 0.2] }}
                         transition={{ duration: 0.5, repeat: Infinity }}
                         className="absolute w-[80px] h-[140px] bg-purple-500/20 blur-[15px] rounded-full"
                       />
                   </motion.div>
                 )}
                 {activeMood === 'attack' && (
                   <motion.div 
                    initial={{ opacity: 0, scaleX: 0 }} 
                    animate={{ opacity: 1, scaleX: 1.5 }} 
                    exit={{ opacity: 0, scaleX: 2.5, filter: 'blur(30px)' }} 
                    className="absolute w-[300%] h-full flex items-center justify-center z-30"
                   >
                       {/* Precise Energy Slash */}
                       <svg viewBox="0 0 400 100" className="w-full h-full filter drop-shadow-[0_0_40px_rgba(168,85,247,0.7)]">
                          <motion.path 
                            d="M20 80 L380 20" 
                            fill="none" 
                            stroke="white" 
                            strokeWidth="8" 
                            strokeLinecap="round" 
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.2 }}
                          />
                          <motion.path 
                            d="M20 80 L380 20" 
                            fill="none" 
                            stroke="#a855f7" 
                            strokeWidth="16" 
                            strokeOpacity="0.4"
                            strokeLinecap="round" 
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.35 }}
                          />
                       </svg>
                   </motion.div>
                 )}
              </AnimatePresence>
           </div>

           {/* Character Model */}
           <motion.div
             animate={{ 
               y: activeMood === 'idle' ? [0, -12, 0] : 0,
               scale: activeMood === 'attack' ? 1.3 : activeMood === 'levelup' ? 1.5 : isHovered ? 1.2 : 1.1,
               filter: isHovered ? 'drop-shadow(0 0 10px rgba(168,85,247,0.3))' : 'drop-shadow(0 0 8px rgba(0,0,0,0.8))'
             }}
             transition={{ 
               y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
               scale: { type: 'spring', damping: 15, stiffness: 150 }
             }}
             className="relative w-48 h-48 flex items-center justify-center pointer-events-none"
           >
              <ShadowMonarchVector mood={activeMood} />
           </motion.div>
           
           <div className="absolute bottom-[-4px] w-16 h-3 bg-black/60 blur-xl rounded-full scale-x-[1.8] opacity-50" />
        </motion.div>

            {/* Level & Rank Badge */}
        <motion.div 
           style={{ x: useTransform(mouseX, [-400, 400], [-5, 5]) }}
           className="absolute bottom-[28%] right-2 flex flex-col items-end z-40 pointer-events-none"
        >
           <div className="relative">
              <div className="text-[22px] font-mono font-black text-white/80 italic leading-none tracking-tighter drop-shadow-md">
                 LV.{state.level}
              </div>
           </div>
        </motion.div>

        {/* SYSTEM TERMINAL DIALOG (Ultra Compact) */}
        <AnimatePresence>
          {state.chibiMood !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, transition: { duration: 0.2 } }}
              className="absolute bottom-24 right-0 z-[200] w-[180px]"
            >
              <div className="bg-[#020617]/98 border border-purple-500/50 p-2.5 rounded-[12px] shadow-[0_10px_30px_rgba(0,0,0,0.9)] backdrop-blur-xl relative overflow-hidden">
                 <div className="flex items-center gap-1.5 mb-1.5 opacity-60">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[8px] font-mono font-black text-purple-400 uppercase tracking-widest">Sys_Msg</span>
                 </div>
                 
                 <p className="text-[12px] font-mono font-bold text-white uppercase tracking-tight leading-[1.3] relative z-10">
                    {activeMood === 'attack' ? ">> Target purged. Shadows rising." : 
                     activeMood === 'levelup' ? ">> Absolute Awakening confirmed." : 
                     activeMood === 'idle' && state.chibiMood === 'impressed' ? ">> Peak efficiency index." :
                     ">> Monitoring Monarch signatures."}
                 </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
};

/**
 * ULTRA-HIGH-FIDELITY VECTOR MODEL
 * Hand-crafted to match the specific "Sung Jin Woo" Chibi design from the reference image.
 */
const ShadowMonarchVector: React.FC<{ mood: 'idle' | 'attack' | 'levelup' }> = ({ mood }) => {
   const isAttack = mood === 'attack';
   const isLevelUp = mood === 'levelup';
   
   return (
      <svg viewBox="0 0 120 160" className="w-full h-full filter drop-shadow-[0_0_35px_rgba(168,85,247,0.3)]">
         <defs>
            <linearGradient id="cloak-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
               <stop offset="0%" stopColor="#1e293b" />
               <stop offset="70%" stopColor="#020617" />
               <stop offset="100%" stopColor="#000000" />
            </linearGradient>
            <linearGradient id="energy-trim" x1="0%" y1="0%" x2="100%" y2="0%">
               <stop offset="0%" stopColor="#a855f7" />
               <stop offset="50%" stopColor="#c084fc" />
               <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <filter id="eye-glow-f">
               <feGaussianBlur stdDeviation="1.5" result="blur" />
               <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
               </feMerge>
            </filter>
         </defs>

         {/* CLOAK Silhouette (Matches Reference Character Positioning) */}
         <motion.path 
            d="M30 75 Q0 100 10 145 Q60 160 110 145 Q120 100 90 75" 
            fill="url(#cloak-gradient)" 
            opacity="0.98"
            animate={{ 
               d: isAttack ? "M30 75 Q-15 110 15 150 Q60 165 105 150 Q135 110 90 75" : 
                  isLevelUp ? "M30 75 Q-5 100 -5 150 Q60 170 120 150 Q125 100 90 75" :
                  "M30 75 Q0 100 10 145 Q60 160 110 145 Q120 100 90 75"
            }}
            transition={{ duration: 0.25 }}
         />
         
         {/* Cloak Purple Flare/Lightning Trim */}
         <motion.path 
            d="M30 75 Q0 100 10 145 Q60 160 110 145 Q120 100 90 75"
            fill="none"
            stroke="url(#energy-trim)"
            strokeWidth="3"
            strokeOpacity="0.8"
            animate={{ 
               opacity: [0.3, 1, 0.3],
               strokeWidth: isLevelUp ? 8 : 3
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
         />

         {/* Hero Suit Base */}
         <path d="M42 45 L78 45 L88 120 L32 120 Z" fill="#020617" />
         
         {/* Detail: Purple Veins on Suit (Matches Reference) */}
         <path d="M50 50 L70 50 M55 60 L65 60 M52 70 L68 70" stroke="#a855f7" strokeWidth="1" strokeOpacity="0.4" />
         
         {/* Detail: Collar */}
         <path d="M38 45 L30 35 L45 42 M82 45 L90 35 L75 42" fill="#0f172a" stroke="#a855f7" strokeWidth="0.5" />

         {/* SIGNATURE HAIR (Extra Spiky - Matches Reference Perfectly) */}
         <motion.g 
            animate={{ y: isLevelUp ? -15 : isAttack ? -6 : 0 }}
            transition={{ duration: 0.2 }}
         >
            <path d="M35 45 L25 25 L38 40 L45 10 L55 35 L65 5 L75 35 L85 10 L82 45 L100 30 L90 55 L30 55 L20 30 Z" fill="#020617" />
            <path d="M40 30 L45 15 M55 30 L60 10 M70 30 L75 15" stroke="#1e293b" strokeWidth="1" strokeOpacity="0.5" />
         </motion.g>
         
         {/* GLOWING SOVEREIGN EYES (Intense Purple) */}
         <motion.g 
            animate={{ 
               scale: isAttack ? 1.5 : isLevelUp ? 3.5 : 1.4,
               opacity: [0.8, 1, 0.8]
            }}
            transition={{ duration: 0.8, repeat: Infinity }}
            filter="url(#eye-glow-f)"
         >
            <circle cx="50" cy="38" r="3.5" fill="#a855f7" />
            <circle cx="70" cy="38" r="3.5" fill="#a855f7" />
            <circle cx="50" cy="38" r="1.2" fill="#fff" />
            <circle cx="70" cy="38" r="1.2" fill="#fff" />
         </motion.g>

         {/* WEAPON: SOVEREIGN BLADE (Active during Attack) */}
         <AnimatePresence>
            {isAttack && (
               <motion.g
                  initial={{ opacity: 0, x: -60, rotate: -30, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, rotate: 10, scale: 1.2 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
               >
                  {/* Black Sword Body */}
                  <path d="M10 110 L80 80 L85 85 L15 115 Z" fill="#020617" />
                  {/* Glowing Edge */}
                  <path d="M12 110 L78 82" stroke="#d8b4fe" strokeWidth="3" filter="url(#eye-glow-f)" />
                  <path d="M12 110 L78 82" stroke="white" strokeWidth="1" />
               </motion.g>
            )}
         </AnimatePresence>

         {/* Floor Shadow Reflection */}
         <ellipse cx="60" cy="140" rx="55" ry="10" fill="#a855f7" fillOpacity="0.15" />
      </svg>
   );
};
