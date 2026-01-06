
import React, { useState, useEffect } from 'react';
import { UserProfile, UserLevel, PainType } from '../types';
import { Button } from './Button';
import { Card } from './Card';

interface QuizProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
  initialProfile?: UserProfile | null;
}

const WEEK_DAYS = [
  { id: 0, label: 'Seg' },
  { id: 1, label: 'Ter' },
  { id: 2, label: 'Qua' },
  { id: 3, label: 'Qui' },
  { id: 4, label: 'Sex' },
  { id: 5, label: 'Sáb' },
  { id: 6, label: 'Dom' },
];

const GOALS_BY_LEVEL: Record<UserLevel, string[]> = {
  [UserLevel.Iniciante]: [
    'Começar a correr do zero',
    'Correr meus primeiros 5km',
    'Conseguir correr 20 min sem parar',
    'Perder peso e melhorar saúde',
    'Criar o hábito de exercício'
  ],
  [UserLevel.Intermediario]: [
    'Correr 10km ou 15km',
    'Treinar para Meia Maratona (21k)',
    'Melhorar meu tempo nos 5km',
    'Aumentar volume de km semanal',
    'Melhorar técnica e consistência'
  ],
  [UserLevel.Avancado]: [
    'Quebrar Recorde Pessoal (PR)',
    'Treinar para Maratona (42k)',
    'Melhorar Pace em Competições',
    'Performance em Trilhas/Ultra',
    'Subir de nível no ranking/pódio'
  ]
};

export const Quiz: React.FC<QuizProps> = ({ onSubmit, isLoading, initialProfile }) => {
  const [step, setStep] = useState(1);
  const [otherPainDescription, setOtherPainDescription] = useState('');
  const [customGoal, setCustomGoal] = useState('');
  const [isCustomGoalActive, setIsCustomGoalActive] = useState(false);
  
  const [profile, setProfile] = useState<UserProfile>({
    level: UserLevel.Iniciante,
    daysPerWeek: 3,
    availableDays: [0, 2, 4],
    currentPace: '',
    pain: [PainType.None],
    goal: ''
  });

  useEffect(() => {
    if (initialProfile) {
      const customPain = initialProfile.pain.find(p => 
        !Object.values(PainType).includes(p as PainType)
      );
      if (customPain) setOtherPainDescription(customPain as string);

      const allGoals = Object.values(GOALS_BY_LEVEL).flat();
      const isPresetGoal = allGoals.includes(initialProfile.goal);
      if (!isPresetGoal && initialProfile.goal) {
        setIsCustomGoalActive(true);
        setCustomGoal(initialProfile.goal);
      }

      setProfile({
        level: initialProfile.level || UserLevel.Iniciante,
        daysPerWeek: initialProfile.daysPerWeek || 3,
        availableDays: initialProfile.availableDays || [0, 2, 4],
        currentPace: '', 
        pain: (Array.isArray(initialProfile.pain) && initialProfile.pain.length > 0) 
              ? initialProfile.pain.map(p => Object.values(PainType).includes(p as PainType) ? p : PainType.Other)
              : [PainType.None],
        goal: initialProfile.goal || ''
      });
    }
  }, [initialProfile]);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleDayToggle = (dayId: number) => {
    setProfile(prev => {
      const currentDays = prev.availableDays || [];
      let newDays;
      if (currentDays.includes(dayId)) {
        newDays = currentDays.filter(d => d !== dayId);
      } else {
        newDays = [...currentDays, dayId].sort((a, b) => a - b);
      }
      return { 
        ...prev, 
        availableDays: newDays,
        daysPerWeek: newDays.length 
      };
    });
  };

  const handlePainToggle = (selectedPain: PainType) => {
    setProfile(prev => {
      const currentPains = prev.pain || [PainType.None];
      if (selectedPain === PainType.None) {
        setOtherPainDescription('');
        return { ...prev, pain: [PainType.None] };
      }
      let newPains = currentPains.filter(p => p !== PainType.None);
      if (newPains.includes(selectedPain)) {
        newPains = newPains.filter(p => p !== selectedPain);
        if (selectedPain === PainType.Other) setOtherPainDescription('');
      } else {
        newPains.push(selectedPain);
      }
      if (newPains.length === 0) newPains = [PainType.None];
      return { ...prev, pain: newPains };
    });
  };

  const getProcessedProfile = (): UserProfile => {
    const processedPain = profile.pain.map(p => 
      p === PainType.Other && otherPainDescription.trim() 
        ? otherPainDescription.trim() 
        : p
    );
    const processedGoal = isCustomGoalActive ? customGoal.trim() : profile.goal;
    
    return { ...profile, pain: processedPain, goal: processedGoal, currentPace: '' };
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 4) {
      onSubmit(getProcessedProfile());
    }
  };

  const getLevelDescription = (level: UserLevel) => {
    switch (level) {
      case UserLevel.Iniciante:
        return "Corro pouco, estou começando agora ou voltando de uma pausa longa.";
      case UserLevel.Intermediario:
        return "Já corro regularmente e busco evoluir em distância ou consistência.";
      case UserLevel.Avancado:
        return "Treino sério, participo de competições e busco quebrar recordes pessoais.";
      default:
        return "";
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
               Qual seu nível atual?
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {Object.values(UserLevel).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => { handleChange('level', level); nextStep(); }}
                  className={`p-5 rounded-xl border-2 text-left transition-all ${
                    profile.level === level 
                    ? 'border-brand-600 bg-brand-600/10 ring-2 ring-brand-500' 
                    : 'border-slate-200 dark:border-slate-800 hover:border-brand-400 dark:hover:border-brand-500 bg-slate-50 dark:bg-slate-900/50'
                  }`}
                >
                  <span className={`block font-black text-lg ${profile.level === level ? 'text-brand-700 dark:text-brand-400' : 'text-slate-900 dark:text-slate-100'}`}>{level}</span>
                  <span className={`text-sm font-medium ${profile.level === level ? 'text-brand-800 dark:text-brand-300' : 'text-slate-600 dark:text-slate-400'}`}>
                    {getLevelDescription(level)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-fade-in">
             <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Em quais dias você pode correr?</h2>
             <p className="text-slate-600 dark:text-slate-400 text-sm font-bold">Selecione os dias da semana disponíveis.</p>
             <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 bg-slate-100 dark:bg-slate-950 p-3 rounded-xl border border-slate-300 dark:border-slate-800">
               {WEEK_DAYS.map(day => (
                 <button
                   key={day.id}
                   type="button"
                   onClick={() => handleDayToggle(day.id)}
                   className={`h-12 rounded-lg font-black transition-all text-xs sm:text-sm ${
                     profile.availableDays.includes(day.id) 
                     ? 'bg-brand-600 text-white shadow-md' 
                     : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:border-brand-500'
                   }`}
                 >
                   {day.label}
                 </button>
               ))}
             </div>
             <div className="bg-brand-600/10 p-3 rounded-lg text-center border border-brand-500/20">
                <span className="text-brand-700 dark:text-brand-400 font-black text-sm uppercase tracking-tight">
                  {profile.availableDays.length === 0 
                    ? "Selecione ao menos um dia" 
                    : `${profile.availableDays.length} dias selecionados`}
                </span>
             </div>
             <div className="flex gap-4 pt-4">
               <Button variant="outline" onClick={prevStep} type="button" className="flex-1">Voltar</Button>
               <Button onClick={nextStep} disabled={profile.availableDays.length === 0} type="button" className="flex-1">Próximo</Button>
             </div>
          </div>
        );
      case 3:
         const isOtherPainSelected = profile.pain.includes(PainType.Other);
         return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Alguma dor frequente?</h2>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(PainType).map((pain) => {
                const isSelected = profile.pain.includes(pain);
                return (
                  <button
                    key={pain}
                    type="button"
                    onClick={() => handlePainToggle(pain)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${
                      isSelected 
                      ? 'border-accent-600 bg-accent-600/10 text-accent-700 dark:text-accent-400 font-black shadow-sm ring-1 ring-accent-500' 
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-400 font-bold hover:border-slate-400'
                    }`}
                  >
                    {pain}
                  </button>
                );
              })}
            </div>

            {isOtherPainSelected && (
              <textarea
                className="w-full p-4 rounded-xl border-2 border-brand-500/50 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:border-brand-600 outline-none text-sm font-bold min-h-[100px] animate-fade-in placeholder:text-slate-400"
                placeholder="Descreva sua dor detalhadamente..."
                value={otherPainDescription}
                onChange={(e) => setOtherPainDescription(e.target.value)}
              />
            )}

             <div className="flex gap-4 pt-4">
               <Button variant="outline" onClick={prevStep} type="button" className="flex-1">Voltar</Button>
               <Button 
                onClick={nextStep} 
                className="flex-1" 
                disabled={(profile.pain || []).length === 0 || (isOtherPainSelected && !otherPainDescription.trim())} 
                type="button"
               >
                 Próximo
               </Button>
             </div>
          </div>
        );
      case 4:
        const currentLevelGoals = GOALS_BY_LEVEL[profile.level] || [];
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Qual seu principal objetivo?</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-black -mt-4 uppercase tracking-wider">Perfil: <span className="text-brand-600 dark:text-brand-400">{profile.level}</span></p>
            <div className="space-y-3">
              {currentLevelGoals.map(goal => (
                 <button
                 key={goal}
                 type="button"
                 onClick={() => {
                   setProfile(p => ({...p, goal}));
                   setIsCustomGoalActive(false);
                 }}
                 className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                   !isCustomGoalActive && profile.goal === goal 
                   ? 'border-brand-600 bg-brand-600/10 text-brand-700 dark:text-brand-400 font-black shadow-sm ring-2 ring-brand-500' 
                   : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 font-bold hover:border-slate-400'
                 }`}
               >
                 {goal}
               </button>
              ))}
              
              <button
                type="button"
                onClick={() => {
                  setIsCustomGoalActive(true);
                  setProfile(p => ({...p, goal: 'Outro'}));
                }}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  isCustomGoalActive
                  ? 'border-brand-600 bg-brand-600/10 text-brand-700 dark:text-brand-400 font-black shadow-sm ring-2 ring-brand-500' 
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 font-bold hover:border-slate-400'
                }`}
              >
                Outro Objetivo
              </button>
            </div>

            {isCustomGoalActive && (
              <textarea
                className="w-full p-4 rounded-xl border-2 border-brand-500/50 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:border-brand-600 outline-none text-sm font-bold min-h-[100px] animate-fade-in placeholder:text-slate-400"
                placeholder="Qual sua meta específica na corrida?"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                autoFocus
              />
            )}

             <div className="flex gap-4 pt-4">
               <Button variant="outline" onClick={prevStep} type="button" className="flex-1">Voltar</Button>
               <Button 
                 type="submit" 
                 disabled={(!isCustomGoalActive && !profile.goal) || (isCustomGoalActive && !customGoal.trim()) || isLoading} 
                 className="flex-1 shadow-xl"
               >
                 {isLoading ? 'Criando Treino...' : (initialProfile ? 'Atualizar Plano' : 'Gerar Plano')}
               </Button>
             </div>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <Card className="max-w-md mx-auto min-h-[400px] flex flex-col justify-center border-2 border-slate-200 dark:border-slate-800">
      <div className="mb-6 flex justify-between items-center px-1">
        <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Passo {step} de 4</span>
        <div className="h-3 bg-slate-200 dark:bg-slate-800 w-24 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700">
          <div className="h-full bg-brand-600 transition-all duration-500" style={{ width: `${(step/4)*100}%` }}></div>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        {renderStep()}
      </form>
    </Card>
  );
};
