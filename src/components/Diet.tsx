import React, { useState, useMemo } from 'react';
import { useHunter } from '../hooks/useHunter';
import { cn } from '../lib/utils';
import { Plus, X, Search, Utensils, PieChart as PieChartIcon, List, BookOpen } from 'lucide-react';
import { FOODS, MEAL_PLANS } from '../data/constants';
import { format } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

export const Diet: React.FC = () => {
  const { state, addFoodLog, removeFoodLog } = useHunter();
  const [tab, setTab] = useState<'plan' | 'log' | 'chart' | 'foods'>('plan');
  const [foodSearch, setFoodSearch] = useState('');
  const [foodCat, setFoodCat] = useState('all');
  const [showFoodModal, setShowFoodModal] = useState<string | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [foodQty, setFoodQty] = useState(100);
  const [customFood, setCustomFood] = useState({
    name: '',
    cal: '',
    p: '',
    c: '',
    f: ''
  });

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLog = state.foodLog[today] || [];
  
  const totals = useMemo(() => {
    return todayLog.reduce((acc, item) => ({
      cal: acc.cal + item.cal,
      p: acc.p + item.protein,
      c: acc.c + item.carbs,
      f: acc.f + item.fat
    }), { cal: 0, p: 0, c: 0, f: 0 });
  }, [todayLog]);

  const macros = useMemo(() => {
    const wt = state.weight || 70;
    const g = state.goal;
    const protMult = { bulk: 1.35, cut: 1.9, fit: 1.1, strength: 1.65 }[g] || 1.1;
    const protein = Math.round(wt * protMult);
    const tdee = state.tdee;
    const proteinCal = protein * 4;
    const fatCal = Math.round(tdee * 0.22);
    const fat = Math.round(fatCal / 9);
    const carbs = Math.round((tdee - proteinCal - fatCal) / 4);
    return { cal: tdee, protein, carbs: Math.max(50, carbs), fat, protMult };
  }, [state.weight, state.goal, state.tdee]);

  const chartData = useMemo(() => {
    const hasData = totals.p > 0 || totals.c > 0 || totals.f > 0;
    if (!hasData) return [{ name: 'Empty', value: 1, color: '#334155' }];
    
    return [
      { name: 'Protein', value: totals.p * 4, color: '#f87171' },
      { name: 'Carbs', value: totals.c * 4, color: '#fbbf24' },
      { name: 'Fat', value: totals.f * 9, color: '#38bdf8' },
      { name: 'Remaining', value: Math.max(0, macros.cal - totals.cal), color: '#1e293b' }
    ];
  }, [totals, macros.cal]);

  const filteredFoods = useMemo(() => {
    return FOODS.filter(f => {
      const matchesSearch = f.n.toLowerCase().includes(foodSearch.toLowerCase());
      const matchesCat = foodCat === 'all' || f.cat === foodCat;
      return matchesSearch && matchesCat;
    });
  }, [foodSearch, foodCat]);

  const handleAddFood = () => {
    const food = FOODS.find(f => f.id === showFoodModal);
    if (!food) return;
    
    const amt = foodQty;
    addFoodLog({
      name: food.n,
      amount: amt,
      unit: food.unit,
      cal: Math.round(food.cal * amt / 100),
      protein: Math.round(food.p * amt / 100),
      carbs: Math.round(food.c * amt / 100),
      fat: Math.round(food.f * amt / 100)
    });
    
    setShowFoodModal(null);
    setFoodQty(100);
    setTab('log');
  };

  const handleAddCustomFood = () => {
    if (!customFood.name || !customFood.cal) return;
    
    addFoodLog({
      name: customFood.name,
      cal: parseInt(customFood.cal) || 0,
      protein: parseInt(customFood.p) || 0,
      carbs: parseInt(customFood.c) || 0,
      fat: parseInt(customFood.f) || 0,
      custom: true
    });
    
    setShowCustomModal(false);
    setCustomFood({ name: '', cal: '', p: '', c: '', f: '' });
    setTab('log');
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex bg-[#0c1328]/90 border border-[#38bdf8]/10 rounded-xl p-1 gap-1">
        <TabButton active={tab === 'plan'} onClick={() => setTab('plan')} label="Plan" icon={<BookOpen size={14} />} />
        <TabButton active={tab === 'log'} onClick={() => setTab('log')} label="Log" icon={<List size={14} />} />
        <TabButton active={tab === 'chart'} onClick={() => setTab('chart')} label="Charts" icon={<PieChartIcon size={14} />} />
        <TabButton active={tab === 'foods'} onClick={() => setTab('foods')} label="Food DB" icon={<Search size={14} />} />
      </div>

      {tab === 'plan' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <PlanSummary macros={macros} state={state} />
          
          <div className="grid grid-cols-3 gap-2">
            <MacroBox label="Protein" value={`${macros.protein}g`} color="red" sub={`${macros.protMult}g/kg`} />
            <MacroBox label="Carbs" value={`${macros.carbs}g`} color="amber" sub="energy fuel" />
            <MacroBox label="Fat" value={`${macros.fat}g`} color="sky" sub="hormones" />
          </div>

          <div className="space-y-2">
            <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">Meal Schedule</p>
            {(MEAL_PLANS[state.goal] || MEAL_PLANS.fit).meals.map((meal, i) => (
              <MealCard key={i} meal={meal} />
            ))}
          </div>
        </div>
      )}

      {tab === 'log' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <LogSummary totals={totals} macros={macros} />
          
          <div className="space-y-2">
            <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-slate-500 uppercase">Logged Today</p>
            {todayLog.length > 0 ? (
              <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 divide-y divide-[#38bdf8]/05">
                {todayLog.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3.5">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{item.amount}{item.unit} · P: {item.protein}g · C: {item.carbs}g · F: {item.fat}g</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-['Rajdhani'] text-sm font-bold text-amber-400">{item.cal} kcal</span>
                      <button onClick={() => removeFoodLog(i)} className="text-red-500/50 hover:text-red-500 p-1">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-600">
                <Utensils size={32} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm">No food logged today.</p>
                <div className="flex flex-col gap-2 mt-4">
                  <button onClick={() => setTab('foods')} className="text-sky-400 text-xs hover:underline">Browse Food DB</button>
                  <button onClick={() => setShowCustomModal(true)} className="text-amber-400 text-xs hover:underline">Add Custom Entry</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'chart' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="rounded-2xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-5">
            <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[3px] text-slate-500 uppercase mb-6 text-center">Calorie & Macro Breakdown</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0c1328', border: '1px solid rgba(56,189,248,0.1)', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '12px', fontFamily: 'Exo 2' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <ChartStat label="Protein" current={totals.p} target={macros.protein} color="text-red-400" />
              <ChartStat label="Carbs" current={totals.c} target={macros.carbs} color="text-amber-400" />
              <ChartStat label="Fat" current={totals.f} target={macros.fat} color="text-sky-400" />
              <ChartStat label="Total Cal" current={totals.cal} target={macros.cal} color="text-emerald-400" />
            </div>
          </div>
        </div>
      )}

      {tab === 'foods' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
            <input 
              className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
              placeholder="Search foods..."
              value={foodSearch}
              onChange={e => setFoodSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button 
              onClick={() => setShowCustomModal(true)}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-all"
            >
              + Custom Entry
            </button>
            {['all', 'protein', 'carbs', 'fat', 'veg', 'dairy', 'indian'].map(c => (
              <button 
                key={c}
                onClick={() => setFoodCat(c)}
                className={cn(
                  "flex-shrink-0 px-4 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                  foodCat === c ? "bg-sky-500/10 border-sky-500/40 text-sky-400" : "bg-[#0c1328]/90 border-[#38bdf8]/10 text-slate-500"
                )}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 divide-y divide-[#38bdf8]/05">
            {filteredFoods.map(food => (
              <div key={food.id} className="flex items-center justify-between p-3.5">
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm truncate">{food.n}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">per 100{food.unit} · P: {food.p}g · C: {food.c}g · F: {food.f}g</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-['Rajdhani'] text-sm font-bold text-amber-400">{food.cal} kcal</span>
                  <button 
                    onClick={() => {
                      setShowFoodModal(food.id);
                      setFoodQty(['piece', 'plate', 'serving', 'bowl', 'bar', 'scoop'].includes(food.unit) ? 1 : 100);
                    }}
                    className="bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-1.5 text-emerald-400 font-bold text-[10px] uppercase hover:bg-emerald-500/20 transition-all"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
            {filteredFoods.length === 0 && (
              <div className="p-8 text-center">
                <Utensils size={24} className="mx-auto mb-3 text-slate-700" />
                <p className="text-sm text-slate-500 mb-4">No results for "{foodSearch}"</p>
                <button 
                  onClick={() => setShowCustomModal(true)}
                  className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-6 py-2.5 text-amber-400 font-bold text-xs uppercase hover:bg-amber-500/20 transition-all"
                >
                  Create Custom Entry
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Food Modal */}
      <AnimatePresence>
        {showFoodModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFoodModal(null)}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-[101] max-w-[480px] mx-auto bg-[#0c1328] border-t border-[#38bdf8]/20 rounded-t-3xl p-6 pb-10"
            >
              <div className="w-10 h-1 bg-slate-800 rounded-full mx-auto mb-6" />
              {(() => {
                const food = FOODS.find(f => f.id === showFoodModal);
                if (!food) return null;
                const isPiece = !['g', 'ml'].includes(food.unit);
                const previewCal = Math.round(food.cal * foodQty / 100);
                
                return (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-['Rajdhani'] text-2xl font-bold text-white">{food.n}</h3>
                      <p className="text-xs text-slate-500 mt-1">{food.cal} kcal per 100{food.unit} · P: {food.p}g · C: {food.c}g · F: {food.f}g</p>
                    </div>

                    <div className="space-y-4">
                      <input 
                        type="number"
                        autoFocus
                        className="w-full bg-[#38bdf8]/05 border-2 border-[#38bdf8]/20 rounded-2xl py-4 text-center text-3xl font-bold text-white outline-none focus:border-sky-500 transition-all"
                        value={foodQty}
                        onChange={e => setFoodQty(parseFloat(e.target.value) || 0)}
                      />
                      <p className="text-center font-['Rajdhani'] text-2xl font-bold text-amber-400">= {previewCal} kcal</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setShowFoodModal(null)}
                        className="bg-white/5 border border-white/10 rounded-xl py-4 text-slate-400 font-bold text-sm uppercase"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleAddFood}
                        className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl py-4 text-emerald-400 font-bold text-sm uppercase hover:bg-emerald-500/20 transition-all"
                      >
                        Add to Log
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Custom Food Modal */}
      <AnimatePresence>
        {showCustomModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCustomModal(false)}
              className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-[101] max-w-[480px] mx-auto bg-[#0c1328] border-t border-[#38bdf8]/20 rounded-t-3xl p-6 pb-10"
            >
              <div className="w-10 h-1 bg-slate-800 rounded-full mx-auto mb-6" />
              <div className="space-y-6">
                <div>
                  <h3 className="font-['Rajdhani'] text-2xl font-bold text-white">Custom Entry</h3>
                  <p className="text-xs text-slate-500 mt-1">Add a food item not in the database</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Food Name</label>
                    <input 
                      className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
                      placeholder="e.g. Protein Shake"
                      value={customFood.name}
                      onChange={e => setCustomFood(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Calories (kcal)</label>
                      <input 
                        type="number"
                        className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
                        placeholder="0"
                        value={customFood.cal}
                        onChange={e => setCustomFood(prev => ({ ...prev, cal: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Protein (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
                        placeholder="0"
                        value={customFood.p}
                        onChange={e => setCustomFood(prev => ({ ...prev, p: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Carbs (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
                        placeholder="0"
                        value={customFood.c}
                        onChange={e => setCustomFood(prev => ({ ...prev, c: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Fat (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-[#38bdf8]/05 border border-[#38bdf8]/15 rounded-xl py-3 px-4 text-sm outline-none focus:border-[#38bdf8]/40 transition-all"
                        placeholder="0"
                        value={customFood.f}
                        onChange={e => setCustomFood(prev => ({ ...prev, f: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setShowCustomModal(false)}
                    className="bg-white/5 border border-white/10 rounded-xl py-4 text-slate-400 font-bold text-sm uppercase"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleAddCustomFood}
                    disabled={!customFood.name || !customFood.cal}
                    className="bg-amber-500/10 border border-amber-500/30 rounded-xl py-4 text-amber-400 font-bold text-sm uppercase hover:bg-amber-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add to Log
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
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

const MacroBox: React.FC<{ label: string; value: string; color: 'red' | 'amber' | 'sky'; sub: string }> = ({ label, value, color, sub }) => {
  const colors = {
    red: { text: 'text-red-400', accent: 'before:bg-red-500' },
    amber: { text: 'text-amber-400', accent: 'before:bg-amber-500' },
    sky: { text: 'text-sky-400', accent: 'before:bg-sky-500' }
  };
  const c = colors[color];
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 p-3 text-center before:absolute before:top-0 before:left-0 before:right-0 before:h-0.5", c.accent)}>
      <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">{label}</p>
      <p className={cn("font-['Rajdhani'] text-xl font-bold leading-none", c.text)}>{value}</p>
      <p className="text-[9px] text-slate-500 mt-1.5 truncate">{sub}</p>
    </div>
  );
};

const PlanSummary: React.FC<{ macros: any; state: any }> = ({ macros, state }) => {
  const plan = MEAL_PLANS[state.goal] || MEAL_PLANS.fit;
  const goalColors = { bulk: 'text-emerald-400', cut: 'text-red-400', fit: 'text-sky-400', strength: 'text-amber-400' };
  const gc = goalColors[state.goal] || 'text-sky-400';
  
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#38bdf8]/10 bg-gradient-to-br from-[#080e1e]/95 to-[#0c1226]/95 p-5">
      <div className="absolute top-[-40%] right-[-20%] w-40 h-40 rounded-full bg-amber-400/5 blur-3xl pointer-events-none" />
      <p className={cn("font-['Rajdhani'] text-[9px] font-bold tracking-[4px] uppercase mb-1.5", gc)}>{plan.name}</p>
      <p className="text-[11px] text-slate-400 leading-relaxed mb-4">{plan.goalNote}</p>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-black/25 rounded-xl p-3 text-center">
          <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">Daily Calories</p>
          <p className="font-['Rajdhani'] text-2xl font-bold text-amber-400 leading-none">{macros.cal.toLocaleString()}</p>
          <p className="text-[9px] text-slate-500 mt-1">kcal / day</p>
        </div>
        <div className="bg-black/25 rounded-xl p-3 text-center">
          <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">Protein Target</p>
          <p className={cn("font-['Rajdhani'] text-2xl font-bold leading-none", gc)}>{macros.protein}g</p>
          <p className="text-[9px] text-slate-500 mt-1">per day</p>
        </div>
      </div>
      <div className="bg-sky-400/05 border border-sky-400/10 rounded-lg p-2.5">
        <p className="text-[10px] text-slate-400 leading-relaxed text-center">
          Protein target: <span className={cn("font-bold", gc)}>{macros.protein}g/day</span> · ({state.weight}kg × {macros.protMult}g)
        </p>
      </div>
    </div>
  );
};

const LogSummary: React.FC<{ totals: any; macros: any }> = ({ totals, macros }) => {
  const pct = Math.min(100, Math.round(totals.cal / macros.cal * 100));
  const isOver = totals.cal > macros.cal;
  
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#38bdf8]/10 bg-gradient-to-br from-[#080e1e]/95 to-[#0c1226]/95 p-5">
      <p className="font-['Rajdhani'] text-[9px] font-bold tracking-[4px] text-sky-400 uppercase mb-2">Today's Calories</p>
      <div className="flex items-baseline gap-2 mb-3">
        <span className={cn("font-['Rajdhani'] text-4xl font-bold leading-none", isOver ? "text-red-400" : "text-amber-400")}>
          {totals.cal.toLocaleString()}
        </span>
        <span className="text-sm text-slate-500">/ {macros.cal.toLocaleString()} kcal ({pct}%)</span>
      </div>
      <div className="h-2 bg-black/40 rounded-full overflow-hidden mb-4">
        <motion.div 
          className={cn("h-full rounded-full", isOver ? "bg-gradient-to-r from-red-500 to-amber-500" : "bg-gradient-to-r from-sky-500 to-emerald-500")}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <LogMacro label="Protein" current={totals.p} target={macros.protein} color="red" />
        <LogMacro label="Carbs" current={totals.c} target={macros.carbs} color="amber" />
        <LogMacro label="Fat" current={totals.f} target={macros.fat} color="sky" />
      </div>
    </div>
  );
};

const LogMacro: React.FC<{ label: string; current: number; target: number; color: 'red' | 'amber' | 'sky' }> = ({ label, current, target, color }) => {
  const colors = { red: 'text-red-400', amber: 'text-amber-400', sky: 'text-sky-400' };
  return (
    <div className="text-center">
      <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">{label}</p>
      <p className={cn("font-['Rajdhani'] text-lg font-bold leading-none", colors[color])}>{current}g</p>
      <p className="text-[9px] text-slate-500 mt-1">of {target}g</p>
    </div>
  );
};

const ChartStat: React.FC<{ label: string; current: number; target: number; color: string }> = ({ label, current, target, color }) => (
  <div className="bg-black/20 border border-white/5 rounded-lg p-2.5 text-center">
    <p className="text-[9px] font-bold tracking-[2px] text-slate-600 uppercase mb-1">{label}</p>
    <p className={cn("font-['Rajdhani'] text-base font-bold leading-none", color)}>{current} / {target}</p>
  </div>
);

const MealCard: React.FC<{ meal: any }> = ({ meal }) => {
  const [isOpen, setIsOpen] = useState(false);
  const items = meal.foods.map((f: any) => ({ food: FOODS.find(x => x.id === f.id), g: f.g })).filter((x: any) => x.food);
  const mCal = items.reduce((s: number, { food, g }: any) => s + Math.round(food.cal * g / 100), 0);
  const mProt = items.reduce((s: number, { food, g }: any) => s + Math.round(food.p * g / 100), 0);

  return (
    <div className="rounded-xl border border-[#38bdf8]/10 bg-[#0c1328]/90 overflow-hidden">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between p-3.5 cursor-pointer hover:bg-sky-400/05 transition-all"
      >
        <div>
          <p className="font-['Rajdhani'] text-[10px] font-bold tracking-[2px] text-sky-400 uppercase">{meal.time}</p>
          <h4 className="font-semibold text-sm mt-0.5">{meal.nm}</h4>
        </div>
        <div className="text-right">
          <p className="font-['Rajdhani'] text-sm font-bold text-amber-400">{mCal} kcal</p>
          <p className="text-[9px] text-red-400 font-bold mt-0.5 uppercase">Protein: {mProt}g</p>
        </div>
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-[#38bdf8]/05 px-3.5 pb-3.5"
          >
            <div className="pt-3 space-y-2">
              {items.map(({ food, g }: any, idx: number) => {
                const fc = Math.round(food.cal * g / 100);
                const fp = Math.round(food.p * g / 100);
                const fcar = Math.round(food.c * g / 100);
                const ff = Math.round(food.f * g / 100);
                const uLabel = food.unit === 'g' ? g + 'g' : food.unit === 'ml' ? g + 'ml' : g + ' ' + food.unit;
                return (
                  <div key={idx} className="flex items-center justify-between py-1.5 border-b border-[#38bdf8]/05 last:border-0">
                    <div>
                      <p className="text-xs font-medium">{food.n}</p>
                      <p className="text-[10px] text-slate-500">{uLabel}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-['Rajdhani'] text-xs font-bold text-amber-400">{fc} kcal</p>
                      <p className="text-[9px] text-slate-600">P: {fp}g · C: {fcar}g · F: {ff}g</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
