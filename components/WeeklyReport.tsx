import React, { useState, useEffect } from 'react';
import { RunLog, WeeklyEvolution, UserProfile } from '../types';
import { generateWeeklyReport } from '../services/geminiService';
import { Button } from './Button';
import { Card } from './Card';

export const WeeklyReport: React.FC = () => {
  const [report, setReport] = useState<WeeklyEvolution | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateReport = async () => {
    setLoading(true);
    setError('');
    try {
      const logsStr = localStorage.getItem('coachIaRunLogs');
      const profileStr = localStorage.getItem('coachIaUserProfile');
      if (!logsStr || !profileStr) throw new Error("Dados insuficientes.");

      const logs: RunLog[] = JSON.parse(logsStr);
      const profile: UserProfile = JSON.parse(profileStr);

      // Filter last 7 days
      const lastWeek = logs.filter(l => {
        const diff = Date.now() - new Date(l.date).getTime();
        return diff < 7 * 24 * 60 * 60 * 1000;
      });

      if (lastWeek.length === 0) {
          setError("Você não realizou treinos nos últimos 7 dias.");
          setLoading(false);
          return;
      }

      const res = await generateWeeklyReport(lastWeek, profile);
      setReport(res);
    } catch (e) {
      setError("Não foi possível gerar seu relatório agora.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
      <div className="p-8 flex flex-col items-center justify-center animate-pulse">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500">O Coach está compilando sua semana...</p>
      </div>
  );

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black">Evolução Semanal</h2>
        <p className="text-slate-500">Analise seu progresso e receba orientações da IA.</p>
      </div>

      {!report ? (
          <Card className="text-center py-12 border-dashed border-2 border-slate-200 dark:border-slate-800 bg-transparent shadow-none">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="font-bold text-lg mb-2">Pronto para o veredito?</h3>
              <p className="text-sm text-slate-500 mb-8">Analisaremos suas corridas dos últimos 7 dias para ver como você evoluiu.</p>
              <Button onClick={generateReport} className="mx-auto">Gerar Relatório</Button>
              {error && <p className="text-red-500 mt-4 text-xs font-bold">{error}</p>}
          </Card>
      ) : (
          <div className="animate-fade-in space-y-6">
              <div className="grid grid-cols-2 gap-4">
                  <Card className="text-center">
                      <div className="text-3xl font-black text-brand-500">{report.totalKm.toFixed(1)}</div>
                      <div className="text-[10px] uppercase font-bold text-slate-500">KM na Semana</div>
                  </Card>
                  <Card className="text-center">
                      <div className={`text-xl font-black px-2 py-1 rounded inline-block mb-1 ${
                          report.evolutionStatus === 'Evoluindo' ? 'bg-green-500/10 text-green-600' : 
                          report.evolutionStatus === 'Estável' ? 'bg-blue-500/10 text-blue-600' : 'bg-orange-500/10 text-orange-600'
                      }`}>
                          {report.evolutionStatus}
                      </div>
                      <div className="text-[10px] uppercase font-bold text-slate-500">Status</div>
                  </Card>
              </div>

              <Card className="border-l-4 border-l-brand-500">
                  <h4 className="font-bold mb-2 flex items-center gap-2">📝 Análise da IA</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{report.analysis}</p>
              </Card>

              <Card className="bg-accent-500/10 border-accent-500/20">
                  <h4 className="font-bold text-accent-700 dark:text-accent-500 mb-2 flex items-center gap-2">🚀 Próximo Passo</h4>
                  <p className="text-sm italic">"{report.nextWeekTip}"</p>
              </Card>

              <Button variant="outline" fullWidth onClick={() => setReport(null)}>Refazer Análise</Button>
          </div>
      )}
    </div>
  );
};