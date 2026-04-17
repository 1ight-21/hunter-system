import React, { useState, useEffect } from 'react';
import { HunterProvider, useHunter } from './hooks/useHunter';
import { Onboarding } from './components/Onboarding';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Quests } from './components/Quests';
import { Boss } from './components/Boss';
import { Diet } from './components/Diet';
import { Progress } from './components/Progress';
import { Stats } from './components/Stats';
import { AuthOverlay } from './components/AuthOverlay';
import { ChibiCompanion } from './components/ChibiCompanion';

function MainApp() {
  const { state, loading } = useHunter();
  const [activeTab, setActiveTab] = useState('dash');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (!loading && !state.hunterName) {
      setShowAuth(true);
    }
  }, [loading, state.hunterName]);

  if (loading) {
    return (
      <div className="h-dvh bg-[#020510] flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-[#38bdf8]/20 border-t-[#38bdf8] animate-spin" />
      </div>
    );
  }

  if (!state.hunterName) {
    return (
      <>
        <Onboarding />
        <AuthOverlay isOpen={showAuth} onClose={() => setShowAuth(false)} />
      </>
    );
  }

  return (
    <>
      <Layout activeTab={activeTab} onTabChange={setActiveTab} onShowAuth={() => setShowAuth(true)}>
        {activeTab === 'dash' && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === 'quests' && <Quests />}
        {activeTab === 'boss' && <Boss />}
        {activeTab === 'diet' && <Diet />}
        {activeTab === 'progress' && <Progress />}
        {activeTab === 'stats' && <Stats onShowAuth={() => setShowAuth(true)} />}
      </Layout>
      <ChibiCompanion />
      <AuthOverlay isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </>
  );
}

export default function App() {
  return (
    <HunterProvider>
      <MainApp />
    </HunterProvider>
  );
}
