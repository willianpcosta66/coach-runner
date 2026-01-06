import React, { useState, useEffect } from 'react';
import { generateTrainingPlan } from './services/geminiService.ts';
import { UserProfile, TrainingPlan, User, PainType, UserLevel } from './types.ts';
import { Quiz } from './components/Quiz.tsx';
import { PlanDisplay } from './components/PlanDisplay.tsx';
import { RunTracker } from './components/RunTracker.tsx';
import { WeeklyReport } from './components/WeeklyReport.tsx';
import { Login } from './components/Login.tsx';
import { Button } from './components/Button.tsx';

type ViewState = 'LOGIN' | 'QUIZ' | 'LOADING' | 'RESULT' | 'ERROR';
type Tab = 'PLANNER' | 'TRACKER' | 'EVOLUTION';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('PLANNER');
  const [view, setView] = useState<ViewState>('LOGIN');
  const [user, setUser] = useState<User | null>(null);
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [theme, setTheme] = useState<Theme>(() => {
      try {
          return (localStorage.getItem('coach-ia-theme') as Theme) || 'dark';
      } catch (e) {
          return 'dark';
      }
  });
  
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
        localStorage.setItem('coach-ia-theme', theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const sanitizeProfile = (data: any): UserProfile | null => {
      if (!data || typeof data !== 'object') return null;
      let safePain = data.pain || [PainType.None];
      let safeDays = data.availableDays || [0, 2, 4];
      return { 
        level: data.level || UserLevel.Iniciante,
        daysPerWeek: data.daysPerWeek || safeDays.length,
        availableDays: safeDays,
        currentPace: '',
        pain: safePain,
        goal: data.goal || ''
      };
  };

  useEffect(() => {
    try {
        const savedUser = localStorage.getItem('coachIaUser');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
          const savedProfileStr = localStorage.getItem('coachIaUserProfile');
          if (savedProfileStr) {
              const cleanProfile = sanitizeProfile(JSON.parse(savedProfileStr));
              if (cleanProfile) setUserProfile(cleanProfile);
          }
          const savedPlan = localStorage.getItem('coachIaRunnerPlan');
          if (savedPlan) {
            setPlan(JSON.parse(savedPlan));
            setView('RESULT');
          } else {
            setView('QUIZ');
          }
        } else {
          setView('LOGIN');
        }
    } catch (e) {
        console.error("Storage error:", e);
        setView('LOGIN');
    }
  }, []);

  const handleLogin = (newUser: User) => {
    localStorage.setItem('coachIaUser', JSON.stringify(newUser));
    setUser(newUser);
    setView('QUIZ');
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setView('LOGIN');
    setActiveTab('PLANNER');
  };

  const handleQuizSubmit = async (profile: UserProfile) => {
    setView('LOADING');
    try {
      localStorage.setItem('coachIaUserProfile', JSON.stringify(profile));
      setUserProfile(profile);
      const generatedPlan = await generateTrainingPlan(profile);
      localStorage.setItem('coachIaRunnerPlan', JSON.stringify(generatedPlan));
      setPlan(generatedPlan);
      setView('RESULT');
    } catch (error) {
      setErrorMsg("Erro ao gerar treino. Verifique sua conexão ou chave de API.");
      setView('ERROR');
    }
  };

  const handleToggleDayComplete = (dayNumber: number) => {
    if (!plan) return;
    
    const updatedPlan: TrainingPlan = {
      ...plan,
      schedule: plan.schedule.map(day => 
        day.dayNumber === dayNumber ? { ...day, completed: !day.completed } : day
      )
    };
    
    setPlan(updatedPlan);
    localStorage.setItem('coachIaRunnerPlan', JSON.stringify(updatedPlan));
  };

  const handleKeepPlan = () => {
    if (!plan) return;
    const resetPlan: TrainingPlan = {
      ...plan,
      schedule: plan.schedule.map(d => ({ ...d, completed: false }))
    };
    setPlan(resetPlan);
    localStorage.setItem('coachIaRunnerPlan', JSON.stringify(resetPlan));
    alert("Plano resetado! Bom treino na nova semana.");
  };

  const handleRegeneratePlan = async (adjustment: 'intense' | 'lighter') => {
    if (!userProfile) return;
    setView('LOADING');
    try {
      const generatedPlan = await generateTrainingPlan(userProfile, adjustment);
      localStorage.setItem('coachIaRunnerPlan', JSON.stringify(generatedPlan));
      setPlan(generatedPlan);
      setView('RESULT');
    } catch (error) {
      setErrorMsg("Erro ao evoluir treino. Verifique sua conexão.");
      setView('ERROR');
    }
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'PLANNER':
        if (view === 'QUIZ') {
          return (
            <div className="py-8 px-4 animate-fade-in">
              <div className="max-w-md mx-auto mb-6 flex items-center justify-between">
                <h1 className="text-xl font-black text-slate-800 dark:text-slate-200">
                  Olá, <span className="text-brand-500">{user?.name}</span>
                </h1>
                {plan && (
                  <button 
                    onClick={() => setView('RESULT')} 
                    className="text-xs font-bold text-slate-400 hover:text-brand-500 flex items-center gap-1 transition-colors"
                  >
                    Voltar ao Plano
                  </button>
                )}
              </div>
              <Quiz onSubmit={handleQuizSubmit} isLoading={false} initialProfile={userProfile} />
            </div>
          );
        }
        if (view === 'RESULT' && plan) return (
          <div className="py-8 px-4">
            <PlanDisplay 
              plan={plan} 
              onEdit={() => setView('QUIZ')} 
              onToggleComplete={handleToggleDayComplete}
              onKeepPlan={handleKeepPlan}
              onRegenerate={handleRegeneratePlan}
            />
          </div>
        );
        if (view === 'LOADING') return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center animate-pulse">
            <div className="w-16 h-16 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Criando sua estratégia...</h2>
            <p className="text-slate-500 mt-2">A IA está processando seu nível e objetivos para gerar o treino ideal.</p>
          </div>
        );
        if (view === 'ERROR') return (
          <div className="py-12 px-4 text-center">
             <div className="text-5xl mb-4">⚠️</div>
             <h2 className="text-2xl font-bold mb-2 text-red-500">{errorMsg}</h2>
             <Button onClick={() => setView('QUIZ')} variant="outline">Tentar Novamente</Button>
          </div>
        );
        return null;
      case 'TRACKER': return <RunTracker />;
      case 'EVOLUTION': return <WeeklyReport />;
    }
  };

  if (view === 'LOGIN') return <Login onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
      <header className="h-16 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between px-4 sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-40">
        <div className="font-black text-xl tracking-tighter"><span className="text-brand-500">Coach</span> Runner</div>
        <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 transition-colors" title="Alternar Tema">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button onClick={handleLogout} className="text-xs font-black text-red-500 hover:text-red-600 uppercase tracking-widest transition-colors">Sair</button>
        </div>
      </header>
      
      <main className="pb-24">{renderContent()}</main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white/90 dark:bg-slate-950/90 border-t border-slate-100 dark:border-slate-900 flex justify-around items-center z-50 backdrop-blur-lg">
        <button onClick={() => { setActiveTab('PLANNER'); if(!plan) setView('QUIZ'); else setView('RESULT'); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'PLANNER' ? 'text-brand-500 scale-110' : 'text-slate-400 hover:text-slate-600'}`}>
            <span className="text-xl">📋</span><span className="text-[10px] font-black uppercase">Plano</span>
        </button>
        <button onClick={() => setActiveTab('TRACKER')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'TRACKER' ? 'text-brand-500 scale-110' : 'text-slate-400 hover:text-slate-600'}`}>
            <span className="text-xl">🏃</span><span className="text-[10px] font-black uppercase">Treinar</span>
        </button>
        <button onClick={() => setActiveTab('EVOLUTION')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'EVOLUTION' ? 'text-brand-500 scale-110' : 'text-slate-400 hover:text-slate-600'}`}>
            <span className="text-xl">📈</span><span className="text-[10px] font-black uppercase">Evolução</span>
        </button>
      </nav>
    </div>
  );
}; export default App;