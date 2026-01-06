import React, { useState } from 'react';
import { TrainingPlan, TrainingDay } from '../types';
import { Button } from './Button';
import { Card } from './Card';

interface PlanDisplayProps {
  plan: TrainingPlan;
  onEdit: () => void;
  onToggleComplete: (dayNumber: number) => void;
  onKeepPlan: () => void;
  onRegenerate: (adjustment: 'intense' | 'lighter') => void;
}

const TYPE_CONFIG: Record<string, { icon: string; iconBg: string; border: string; cardBg: string; text: string; label: string }> = {
  run: { 
    icon: '🏃', 
    iconBg: 'bg-brand-600/10', 
    border: 'border-brand-500', 
    cardBg: 'bg-white dark:bg-slate-50', // Fundo claro mesmo no modo escuro para permitir texto escuro
    text: 'text-brand-700',
    label: 'Corrida'
  },
  rest: { 
    icon: '😴', 
    iconBg: 'bg-slate-200', 
    border: 'border-slate-300', 
    cardBg: 'bg-slate-50 dark:bg-slate-100',
    text: 'text-slate-600',
    label: 'Descanso'
  },
  strength: { 
    icon: '💪', 
    iconBg: 'bg-purple-600/10', 
    border: 'border-purple-500', 
    cardBg: 'bg-white dark:bg-slate-50',
    text: 'text-purple-700',
    label: 'Fortalecimento'
  },
  cross: { 
    icon: '🚴', 
    iconBg: 'bg-green-600/10', 
    border: 'border-green-500', 
    cardBg: 'bg-white dark:bg-slate-50',
    text: 'text-green-700',
    label: 'Cross'
  },
};

const DayCard: React.FC<{ day: TrainingDay; onToggle: () => void }> = ({ day, onToggle }) => {
  const [expanded, setExpanded] = useState(false);
  const config = TYPE_CONFIG[day.type] || { icon: '📅', iconBg: 'bg-slate-100', border: 'border-slate-300', cardBg: 'bg-white', text: 'text-slate-900', label: 'Treino' };
  const isCompleted = day.completed;

  return (
    <div 
      onClick={() => setExpanded(!expanded)}
      className={`p-2 sm:p-2.5 rounded-xl shadow-md mb-1.5 flex flex-col transition-all cursor-pointer border-l-[6px] group relative overflow-hidden ${
        isCompleted 
          ? 'bg-green-100 border-green-600 opacity-70' 
          : `${config.cardBg} ${config.border} hover:shadow-lg border`
      } border-t border-r border-b ${expanded ? 'ring-2 ring-brand-500 shadow-xl' : ''}`}
    >
      <div className="flex items-center gap-3">
        {/* Dia da Semana - Fundo Escuro para Contraste com o Card Claro */}
        <div className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 border-2 transition-colors ${
          isCompleted 
            ? 'bg-green-600 border-green-700 text-white' 
            : 'bg-slate-900 border-slate-950 text-white'
        }`}>
          <span className="text-[10px] font-black leading-none uppercase">{day.dayName.substring(0,3)}</span>
          <span className="text-[9px] opacity-90 font-black">{day.dayNumber}</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center gap-x-2">
            <div className="flex flex-col">
              <span className={`text-[8px] font-black uppercase tracking-widest leading-none mb-0.5 ${isCompleted ? 'text-green-700' : 'text-brand-600'}`}>
                TREINO
              </span>
              {/* Título sempre escuro para visibilidade máxima no card claro */}
              <h4 className={`font-black text-[11px] sm:text-[13px] transition-all truncate leading-tight ${
                isCompleted ? 'text-green-900 line-through' : 'text-slate-900'
              }`}>
                {day.title}
              </h4>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div 
                onClick={(e) => { e.stopPropagation(); onToggle(); }}
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 active:scale-90 shadow-md ${
                  isCompleted ? 'bg-green-600 border-green-700' : 'border-slate-400 bg-white'
                }`}
              >
                {isCompleted && (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="white" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`overflow-hidden transition-all duration-300 ${expanded ? 'max-h-60 mt-3 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5 mb-1">
             <span className="w-1 h-1 bg-brand-500 rounded-full"></span>
             <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Descrição Detalhada</span>
          </div>
          <p className={`text-[10px] sm:text-[11px] leading-tight font-bold ${
            isCompleted ? 'text-green-900/60 italic' : 'text-slate-800'
          }`}>
            {day.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan, onEdit, onToggleComplete, onKeepPlan, onRegenerate }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  const completedCount = plan.schedule.filter(d => d.completed).length;
  const progressPercent = Math.round((completedCount / plan.schedule.length) * 100);
  const isFinished = progressPercent === 100;

  return (
    <div className="max-w-xl mx-auto pb-4 animate-fade-in px-2 sm:px-4">
      {/* Header com Contraste Ajustado */}
      <div className="text-center mb-5 flex items-center justify-center gap-3">
        <div className={`p-2.5 rounded-xl ${isFinished ? 'bg-yellow-500' : 'bg-brand-600'} text-white text-base shadow-xl border-b-4 ${isFinished ? 'border-yellow-700' : 'border-brand-800'}`}>
          {isFinished ? '🏆' : '🏃'}
        </div>
        <div className="text-left">
          <h2 className="text-sm sm:text-lg font-black text-slate-950 dark:text-white tracking-tighter uppercase leading-none">
            {isFinished ? 'MISSÃO CUMPRIDA!' : 'PROGRAMAÇÃO DA SEMANA'}
          </h2>
          <div className="flex items-center gap-2 mt-1.5">
            <div className="h-2 w-28 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden border dark:border-slate-700 shadow-inner">
              <div className="h-full bg-brand-600 transition-all duration-700 shadow-[0_0_10px_rgba(2,132,199,0.7)]" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="text-[11px] font-black text-brand-600 dark:text-brand-400">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Pop-up (Modal) - Mantendo UI Padrão */}
      {showFinishModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" onClick={() => setShowFinishModal(false)} />
          <Card className="relative w-full max-w-xs bg-white dark:bg-slate-900 border-2 border-brand-500 shadow-2xl p-6 animate-fade-in">
            <div className="text-center">
              <h3 className="text-xs font-black mb-1 uppercase tracking-tighter text-slate-950 dark:text-white">PRÓXIMA ETAPA</h3>
              <p className="text-slate-500 text-[8px] mb-5 uppercase tracking-widest font-black">Ciclo de treino:</p>
              
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={() => { onKeepPlan(); setShowFinishModal(false); }}
                  className="bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 p-3 rounded-xl flex items-center gap-3 active:scale-95 transition-all shadow-sm"
                >
                  <span className="text-xl">🔄</span>
                  <div className="text-left">
                    <span className="font-black text-[10px] uppercase block leading-none dark:text-white">Repetir</span>
                    <span className="text-[7px] text-slate-500 uppercase font-bold">Mesma Carga</span>
                  </div>
                </button>
                
                <button 
                  onClick={() => { onRegenerate('intense'); setShowFinishModal(false); }}
                  className="bg-brand-600 p-3 rounded-xl flex items-center gap-3 border-2 border-brand-500 shadow-md active:scale-95 transition-all"
                >
                  <span className="text-xl">🚀</span>
                  <div className="text-left">
                    <span className="font-black text-[10px] uppercase text-white block leading-none">Evoluir</span>
                    <span className="text-[7px] text-brand-100 uppercase font-bold">+10% Desafio</span>
                  </div>
                </button>

                <button 
                  onClick={() => { onRegenerate('lighter'); setShowFinishModal(false); }}
                  className="bg-orange-500 p-3 rounded-xl flex items-center gap-3 border-2 border-orange-600 shadow-md active:scale-95 transition-all"
                >
                  <span className="text-xl">🧘</span>
                  <div className="text-left">
                    <span className="font-black text-[10px] uppercase text-white block leading-none">Regenerar</span>
                    <span className="text-[7px] text-orange-100 uppercase font-bold">Recuperação</span>
                  </div>
                </button>
              </div>
              <button onClick={() => setShowFinishModal(false)} className="mt-5 text-[10px] font-black uppercase text-slate-400">Fechar</button>
            </div>
          </Card>
        </div>
      )}

      {/* Bloco de Conselho Geral - Fundo Claro para Texto Escuro */}
      <div className="px-1 mb-5">
        <div className="relative p-4 bg-white dark:bg-slate-100 rounded-xl border-2 border-slate-200 dark:border-slate-300 text-center shadow-md">
           <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Dica do Coach</div>
           <p className="text-slate-900 text-[11px] sm:text-[12px] leading-tight font-black italic">
            "{plan.generalAdvice}"
          </p>
        </div>
      </div>

      {/* Cronograma de Treino */}
      <div className="mb-5">
        <div className="flex items-center justify-between px-2 mb-2.5">
          <h3 className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
             <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(14,165,233,0.5)]"></span>
             CLIQUE PARA DETALHES
          </h3>
          <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter">SEMANA 01</span>
        </div>
        <div className="space-y-1.5">
          {plan.schedule.map((day) => (
            <DayCard key={day.dayNumber} day={day} onToggle={() => onToggleComplete(day.dayNumber)} />
          ))}
        </div>
      </div>

      {/* Dicas de Apoio em Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-orange-50 dark:bg-orange-100 border-2 border-orange-200 p-3 rounded-xl shadow-sm">
          <h3 className="font-black text-orange-800 text-[9px] uppercase mb-1.5 leading-none tracking-widest">AQUECIMENTO</h3>
          <p className="text-[10px] text-slate-900 font-bold leading-tight">{plan.warmup}</p>
        </div>
        <div className="bg-sky-50 dark:bg-sky-100 border-2 border-sky-200 p-3 rounded-xl shadow-sm">
          <h3 className="font-black text-sky-800 text-[9px] uppercase mb-1.5 leading-none tracking-widest">HIDRATAÇÃO</h3>
          <p className="text-[10px] text-slate-900 font-bold leading-tight">{plan.hydrationAdvice}</p>
        </div>
      </div>

      {/* Ações Inferiores */}
      <div className="flex flex-col gap-2.5 pt-3 border-t-2 border-slate-100 dark:border-slate-900">
        <Button 
          onClick={() => setShowFinishModal(true)} 
          variant={isFinished ? "primary" : "outline"} 
          fullWidth 
          className="py-3.5 text-xs font-black shadow-xl"
        >
          🏁 FINALIZAR SEMANA
        </Button>

        <div className="grid grid-cols-3 gap-2">
          <Button onClick={() => { setIsSaving(true); setTimeout(() => setIsSaving(false), 1000); }} variant="primary" className="py-3 text-[10px] flex-1">
            {isSaving ? '...' : '💾 SALVAR'}
          </Button>
          <Button onClick={onEdit} variant="outline" className="py-3 text-[10px] flex-1 border-2">
            ✏️ PERFIL
          </Button>
          <Button onClick={() => {
            const text = plan.schedule.map(d => `${d.dayName} (${d.dayNumber}): ${d.title}`).join('\n');
            navigator.clipboard.writeText(text);
            alert('Copiado para a área de transferência!');
          }} variant="outline" className="py-3 text-[10px] flex-1 border-2">
            📋 COPIAR
          </Button>
        </div>
      </div>
    </div>
  );
};