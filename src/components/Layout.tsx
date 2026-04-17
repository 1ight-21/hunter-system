import React from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { LayoutGrid, CheckSquare, Sword, Utensils, BarChart2, User, ChevronLeft, Flame, Cloud } from 'lucide-react';
import { RN, RC, RK } from '../data/constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onBack?: () => void;
  showBack?: boolean;
  onShowAuth?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, onBack, showBack, onShowAuth }) => {
  const { state, user } = useHunter();
  const rankColor = RC[state.rankIdx];
  const rankLetter = RK[state.rankIdx];

  return (
    <div className="relative h-dvh max-w-[480px] mx-auto flex flex-col bg-[#020510] overflow-hidden border-x border-white/5">
      {/* Stars Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-white animate-[twinkle_var(--d)_var(--dl)_infinite_ease-in-out]"
            style={{
              width: Math.random() * 2 + 0.5 + 'px',
              height: Math.random() * 2 + 0.5 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              // @ts-ignore
              '--d': (Math.random() * 5 + 2).toFixed(1) + 's',
              '--dl': (Math.random() * 6).toFixed(1) + 's'
            }}
          />
        ))}
      </div>

      {/* Topbar */}
      <header className="relative z-20 bg-[#040816]/95 border-b border-[#38bdf8]/10 px-4 py-2.5 flex items-center gap-2.5 backdrop-blur-xl">
        {showBack && (
          <button 
            onClick={onBack}
            className="bg-[#38bdf8]/07 border border-[#38bdf8]/20 rounded-lg text-[#38bdf8] p-1.5 hover:bg-[#38bdf8]/14 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        
        <div className="flex-1 flex items-center gap-2.5 min-w-0">
          <div 
            className="font-['Rajdhani'] text-sm font-bold border-1.5 rounded-lg w-7 h-7 flex items-center justify-center flex-shrink-0"
            style={{ color: rankColor, borderColor: rankColor + '44' }}
          >
            {rankLetter}
          </div>
          <div className="min-w-0">
            <div className="font-['Rajdhani'] text-sm font-bold text-white truncate">{state.hunterName}</div>
            <div className="text-[9px] text-slate-600 tracking-wider uppercase">{RN[state.rankIdx]}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {user && (
            <button 
              onClick={onShowAuth}
              className="w-7 h-7 rounded-full border border-emerald-500/30 bg-emerald-500/05 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/10 transition-all"
            >
              <Cloud size={14} />
            </button>
          )}
          <div className="flex items-center gap-1 border border-amber-400/20 bg-amber-400/05 rounded-full px-2.5 py-1 font-['Rajdhani'] text-xs font-bold text-amber-400">
            <Flame size={12} fill="currentColor" />
            <span>{state.streak}</span>
          </div>
          <div className="flex items-center gap-1 border border-[#38bdf8]/10 bg-[#38bdf8]/05 rounded-full px-2.5 py-1 font-['Rajdhani'] text-[10px] font-bold text-[#38bdf8]">
            00:00
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 overflow-y-auto px-3.5 pt-3 pb-24 scrollbar-hide">
        {children}
      </main>

      {/* Navigation */}
      <nav className="relative z-20 bg-[#040816]/96 border-t border-[#38bdf8]/10 flex backdrop-blur-xl">
        <NavButton 
          active={activeTab === 'dash'} 
          onClick={() => onTabChange('dash')} 
          icon={<LayoutGrid size={18} />} 
          label="HQ" 
        />
        <NavButton 
          active={activeTab === 'quests'} 
          onClick={() => onTabChange('quests')} 
          icon={<CheckSquare size={18} />} 
          label="Quests" 
        />
        <NavButton 
          active={activeTab === 'boss'} 
          onClick={() => onTabChange('boss')} 
          icon={<Sword size={18} />} 
          label="Boss" 
          className={activeTab === 'boss' ? 'text-red-500' : 'text-red-500/40'}
        />
        <NavButton 
          active={activeTab === 'diet'} 
          onClick={() => onTabChange('diet')} 
          icon={<Utensils size={18} />} 
          label="Diet" 
        />
        <NavButton 
          active={activeTab === 'progress'} 
          onClick={() => onTabChange('progress')} 
          icon={<BarChart2 size={18} />} 
          label="Progress" 
        />
        <NavButton 
          active={activeTab === 'stats'} 
          onClick={() => onTabChange('stats')} 
          icon={<User size={18} />} 
          label="Hunter" 
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; className?: string }> = ({ active, onClick, icon, label, className }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-all duration-200",
      active ? "text-[#38bdf8]" : "text-slate-700",
      className
    )}
  >
    {icon}
    <span className="text-[9px] font-medium tracking-wider uppercase">{label}</span>
  </button>
);
