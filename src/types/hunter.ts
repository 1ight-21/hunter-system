export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface Exercise {
  id: string;
  n: string;
  lv: number;
  eq: 'none' | 'home' | 'gym';
  cat: 'chest' | 'back' | 'shoulders' | 'arms' | 'abs' | 'legs' | 'fullbody';
  m: string[];
  av: string[];
  s: number;
  r: string;
  e: number;
  d: string;
  tip: string;
}

export interface Boss {
  rank: Rank;
  n: string;
  sub: string;
  hp: number;
  rew: number;
  q: string;
  phases: string[];
}

export interface Food {
  id: string;
  n: string;
  cat: string;
  cal: number;
  p: number;
  c: number;
  f: number;
  unit: string;
}

export interface MealFood {
  id: string;
  g: number;
}

export interface Meal {
  time: string;
  nm: string;
  foods: MealFood[];
}

export interface MealPlan {
  name: string;
  tagline: string;
  protRange: string;
  goalNote: string;
  meals: Meal[];
}

export interface FoodLogEntry {
  name: string;
  amount?: number;
  unit?: string;
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  custom?: boolean;
}

export interface HunterState {
  hunterName: string;
  age: number;
  gender: 'm' | 'f';
  height: number;
  weight: number;
  level: number;
  body: 'ecto' | 'meso' | 'endo' | 'avg';
  equip: 'none' | 'home' | 'gym';
  focus: string[];
  injuries: string[];
  goal: 'bulk' | 'cut' | 'fit' | 'strength';
  days: number;
  totalExp: number;
  rankIdx: number;
  streak: number;
  bestStreak: number;
  lastDate: string | null;
  createdDate: string | null;
  doneTodayIds: string[];
  bonusGot: boolean;
  totalWk: number;
  rankHist: { rank: Rank; date: string; exp: number }[];
  bossKills: number;
  bossDefeatedToday: boolean;
  bossDoneIds: number[];
  missedY: boolean;
  completedDays: string[];
  foodLog: Record<string, FoodLogEntry[]>;
  tdee: number;
  maint: number;
  selectedChibi: 'jinwoo';
  chibiMood: 'idle' | 'attack' | 'levelup' | 'happy' | 'motivated' | 'cheer' | 'proud' | 'impressed';
}
