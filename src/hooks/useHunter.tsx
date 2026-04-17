import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HunterState, Rank, Exercise, FoodLogEntry } from '../types/hunter';
import { RK, RX, EX, BOSSES, BONUS } from '../data/constants';
import { format } from 'date-fns';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, getDocFromServer } from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface HunterContextType {
  state: HunterState;
  user: User | null;
  loading: boolean;
  updateState: (updates: Partial<HunterState>) => void;
  addExp: (amt: number) => void;
  completeQuest: (id: string, exp: number) => void;
  attackBoss: (idx: number) => void;
  claimBossReward: () => void;
  addFoodLog: (entry: FoodLogEntry) => void;
  removeFoodLog: (idx: number) => void;
  resetProgress: () => void;
  getDailyQuests: () => Exercise[];
  cheerChibi: () => void;
}

const DEFAULT_STATE: HunterState = {
  hunterName: '',
  age: 22,
  gender: 'm',
  height: 175,
  weight: 70,
  level: 0,
  body: 'avg',
  equip: 'none',
  focus: ['fullbody'],
  injuries: ['none'],
  goal: 'fit',
  days: 4,
  totalExp: 0,
  rankIdx: 0,
  streak: 0,
  bestStreak: 0,
  lastDate: null,
  createdDate: null,
  doneTodayIds: [],
  bonusGot: false,
  totalWk: 0,
  rankHist: [],
  bossKills: 0,
  bossDefeatedToday: false,
  bossDoneIds: [],
  missedY: false,
  completedDays: [],
  foodLog: {},
  tdee: 0,
  maint: 0,
  selectedChibi: 'jinwoo',
  chibiMood: 'idle',
};

const HunterContext = createContext<HunterContextType | undefined>(undefined);

export function HunterProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<HunterState>(() => {
    const saved = localStorage.getItem('hsv4');
    if (saved) {
      try {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      } catch (e) {
        return DEFAULT_STATE;
      }
    }
    return DEFAULT_STATE;
  });

  const save = useCallback((newState: HunterState, userId?: string) => {
    localStorage.setItem('hsv4', newState ? JSON.stringify(newState) : '');
    if (userId) {
      const path = `hunters/${userId}`;
      setDoc(doc(db, 'hunters', userId), {
        ...newState,
        updatedAt: new Date().toISOString()
      }).catch(err => handleFirestoreError(err, OperationType.WRITE, path));
    }
  }, []);

  const updateState = useCallback((updates: Partial<HunterState>) => {
    setState(prev => {
      const next = { ...prev, ...updates };
      save(next, auth.currentUser?.uid);
      return next;
    });
  }, [save]);

  // Auth Listener
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        const path = `hunters/${u.uid}`;
        // Sync from Firestore
        getDoc(doc(db, 'hunters', u.uid)).then(snap => {
          if (snap.exists()) {
            const data = snap.data() as HunterState;
            // Only update if cloud has more experience or local is empty
            setState(prev => {
              if (!prev.hunterName || data.totalExp >= prev.totalExp) {
                return { ...prev, ...data };
              }
              return prev;
            });
          }
          setLoading(false);
        }).catch(err => {
          handleFirestoreError(err, OperationType.GET, path);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });
  }, []);

  // Connection Test
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  const calcTDEE = useCallback((s: HunterState) => {
    const { weight, height, age, gender, days, goal } = s;
    let bmr = gender === 'f' 
      ? (10 * weight + 6.25 * height - 5 * age - 161) 
      : (10 * weight + 6.25 * height - 5 * age + 5);
    
    const af = days <= 3 ? 1.375 : days <= 4 ? 1.465 : days <= 5 ? 1.55 : days <= 6 ? 1.635 : 1.725;
    let maint = Math.round(bmr * af);
    
    const adj = { bulk: Math.round(weight * 4), cut: -Math.round(weight * 5), fit: 0, strength: Math.round(weight * 2) };
    let t = maint + (adj[goal] || 0);
    t = Math.max(1400, t);
    
    return { tdee: t, maint };
  }, []);

  const addExp = useCallback((amt: number) => {
    setState(prev => {
      let nextExp = prev.totalExp + amt;
      let nextRankIdx = prev.rankIdx;
      let nextRankHist = [...prev.rankHist];

      while (nextRankIdx < RK.length - 1 && nextExp >= RX[nextRankIdx + 1]) {
        nextRankIdx++;
        nextRankHist.push({
          rank: RK[nextRankIdx],
          date: format(new Date(), 'yyyy-MM-dd'),
          exp: nextExp
        });
      }

      const next = { ...prev, totalExp: nextExp, rankIdx: nextRankIdx, rankHist: nextRankHist };
      
      if (nextRankIdx > prev.rankIdx) {
        next.chibiMood = 'levelup';
      } else if (amt > 100) {
        next.chibiMood = 'impressed';
      } else {
        next.chibiMood = 'attack';
      }

      save(next);
      return next;
    });
  }, [save]);

  const completeQuest = useCallback((id: string, exp: number) => {
    setState(prev => {
      if (prev.doneTodayIds.includes(id)) return prev;
      
      const nextDoneIds = [...prev.doneTodayIds, id];
      const nextTotalWk = prev.totalWk + 1;
      
      let nextState = { ...prev, doneTodayIds: nextDoneIds, totalWk: nextTotalWk };
      
      // Check if all quests done
      const quests = getDailyQuestsInternal(prev);
      if (nextDoneIds.length >= quests.length && !prev.bonusGot) {
        const bonus = BONUS[prev.rankIdx];
        nextState.bonusGot = true;
        nextState.totalExp += bonus;
        
        const today = format(new Date(), 'yyyy-MM-dd');
        if (!nextState.completedDays.includes(today)) {
          nextState.completedDays = [...nextState.completedDays, today];
        }
      }
      
      nextState.totalExp += exp;
      
      if (nextState.rankIdx > prev.rankIdx) {
        nextState.chibiMood = 'levelup';
      } else if (exp >= 50) {
        nextState.chibiMood = 'impressed';
      } else {
        nextState.chibiMood = 'attack';
      }
      
      // Rank up check
      while (nextState.rankIdx < RK.length - 1 && nextState.totalExp >= RX[nextState.rankIdx + 1]) {
        nextState.rankIdx++;
        nextState.rankHist.push({
          rank: RK[nextState.rankIdx],
          date: format(new Date(), 'yyyy-MM-dd'),
          exp: nextState.totalExp
        });
      }

      save(nextState);
      return nextState;
    });
  }, [save]);

  const attackBoss = useCallback((idx: number) => {
    setState(prev => {
      if (prev.bossDoneIds.includes(idx)) return prev;
      
      const nextBossDoneIds = [...prev.bossDoneIds, idx];
      const boss = BOSSES[Math.min(prev.rankIdx, BOSSES.length - 1)];
      
      let nextState = { ...prev, bossDoneIds: nextBossDoneIds };
      
      if (nextBossDoneIds.length >= boss.hp) {
        nextState.bossDefeatedToday = true;
        nextState.bossKills = (prev.bossKills || 0) + 1;
        nextState.chibiMood = 'levelup';
      } else {
        nextState.chibiMood = 'attack';
      }
      
      save(nextState);
      return nextState;
    });
  }, [save]);

  const claimBossReward = useCallback(() => {
    const boss = BOSSES[Math.min(state.rankIdx, BOSSES.length - 1)];
    addExp(boss.rew);
  }, [state.rankIdx, addExp]);

  const addFoodLog = useCallback((entry: FoodLogEntry) => {
    setState(prev => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const currentLog = prev.foodLog[today] || [];
      const nextLog = {
        ...prev.foodLog,
        [today]: [...currentLog, entry]
      };
      const next = { ...prev, foodLog: nextLog };
      save(next);
      return next;
    });
  }, [save]);

  const removeFoodLog = useCallback((idx: number) => {
    setState(prev => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const currentLog = prev.foodLog[today] || [];
      const nextLog = {
        ...prev.foodLog,
        [today]: currentLog.filter((_, i) => i !== idx)
      };
      const next = { ...prev, foodLog: nextLog };
      save(next);
      return next;
    });
  }, [save]);

  const resetProgress = useCallback(() => {
    localStorage.removeItem('hsv4');
    setState(DEFAULT_STATE);
  }, []);

  const getDailyQuestsInternal = (s: HunterState): Exercise[] => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const seed = today + s.hunterName + s.rankIdx + s.level;
    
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

    const eqOk = (ex: Exercise) => {
      if (s.equip === 'gym') return true;
      if (s.equip === 'home') return ex.eq === 'none' || ex.eq === 'home';
      return ex.eq === 'none';
    };

    const inAllowed = (ex: Exercise) => {
      if (s.injuries.includes('none')) return true;
      return !ex.av.some(a => s.injuries.includes(a));
    };

    const pool = EX.filter(ex => inAllowed(ex) && eqOk(ex) && ex.lv <= s.level);
    const focMatch = (ex: Exercise) => {
      if (s.focus.includes('fullbody')) return true;
      return s.focus.includes(ex.cat) || ex.cat === 'fullbody';
    };

    const foc = pool.filter(focMatch);
    const oth = pool.filter(ex => !focMatch(ex));
    
    const combined = [...shufl(foc, hsh(seed)), ...shufl(oth, hsh(seed + 'oth'))];
    const seen = new Set();
    const unique = [];
    for (const ex of combined) {
      if (!seen.has(ex.id)) {
        seen.add(ex.id);
        unique.push(ex);
      }
    }
    return unique.slice(0, 5);
  };

  const getDailyQuests = useCallback(() => {
    return getDailyQuestsInternal(state);
  }, [state]);

  const cheerChibi = useCallback(() => {
    updateState({ chibiMood: 'cheer' });
  }, [updateState]);

  // Streak Warning Reaction
  useEffect(() => {
    if (!loading && state.streak > 0 && state.doneTodayIds.length < 5 && state.chibiMood === 'idle') {
      const timer = setTimeout(() => {
        updateState({ chibiMood: 'motivated' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [loading, state.streak, state.doneTodayIds.length, state.chibiMood, updateState]);

  // Streak Reaction on Mount
  useEffect(() => {
    if (!loading && state.streak >= 3) {
      const timer = setTimeout(() => {
        updateState({ chibiMood: state.streak >= 7 ? 'impressed' : 'happy' });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [loading, state.streak, updateState]);

  // Daily Reset Logic
  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');

    if (state.lastDate !== today) {
      setState(prev => {
        let nextStreak = prev.streak;
        let nextBestStreak = prev.bestStreak;
        let missedY = false;

        if (prev.lastDate === yesterday) {
          if (prev.doneTodayIds.length >= 5) {
            nextStreak++;
            if (nextStreak > nextBestStreak) nextBestStreak = nextStreak;
          } else {
            nextStreak = 0;
            missedY = true;
          }
        } else if (prev.lastDate) {
          nextStreak = 0;
          missedY = true;
        }

        const next = {
          ...prev,
          streak: nextStreak,
          bestStreak: nextBestStreak,
          doneTodayIds: [],
          bonusGot: false,
          bossDefeatedToday: false,
          bossDoneIds: [],
          missedY,
          lastDate: today
        };
        save(next);
        return next;
      });
    }
  }, [state.lastDate, save]);

  // Recalculate TDEE if stats change
  useEffect(() => {
    if (state.hunterName) {
      const { tdee, maint } = calcTDEE(state);
      if (tdee !== state.tdee || maint !== state.maint) {
        updateState({ tdee, maint });
      }
    }
  }, [state.weight, state.height, state.age, state.gender, state.days, state.goal, state.hunterName, calcTDEE, updateState, state.tdee, state.maint]);

  // Chibi Mood Timeout
  useEffect(() => {
    if (state.chibiMood !== 'idle') {
      const timer = setTimeout(() => {
        updateState({ chibiMood: 'idle' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [state.chibiMood, updateState]);

  return (
    <HunterContext.Provider value={{
      state,
      user,
      loading,
      updateState,
      addExp,
      completeQuest,
      attackBoss,
      claimBossReward,
      addFoodLog,
      removeFoodLog,
      resetProgress,
      getDailyQuests,
      cheerChibi
    }}>
      {children}
    </HunterContext.Provider>
  );
}

export function useHunter() {
  const context = useContext(HunterContext);
  if (context === undefined) {
    throw new Error('useHunter must be used within a HunterProvider');
  }
  return context;
}
