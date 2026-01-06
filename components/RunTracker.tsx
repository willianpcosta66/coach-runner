import React, { useState, useEffect, useRef } from 'react';
import { RunLog, Coordinate, UserProfile } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { identifyLocation, analyzeRunPerformance } from '../services/geminiService';

const ACCURACY_THRESHOLD = 35; 
const MIN_DISTANCE_THRESHOLD = 0.005; 

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))); 
};

const formatDuration = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const RunTracker: React.FC = () => {
  const [view, setView] = useState<'LIST' | 'ACTIVE'>('LIST');
  const [logs, setLogs] = useState<RunLog[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [currentDistance, setCurrentDistance] = useState(0);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [isGpsReady, setIsGpsReady] = useState(false);
  
  const watchIdRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastValidCoord = useRef<Coordinate | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('coachIaRunLogs');
    if (saved) setLogs(JSON.parse(saved));
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => setIsGpsReady(true), () => setIsGpsReady(false));
    }
  }, []);

  useEffect(() => {
    if (isTracking) timerRef.current = window.setInterval(() => setDurationSec(p => p + 1), 1000);
    else if (timerRef.current) clearInterval(timerRef.current);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isTracking]);

  const startRun = () => {
    setIsTracking(true);
    setView('ACTIVE');
    setDurationSec(0);
    setCurrentDistance(0);
    lastValidCoord.current = null;

    watchIdRef.current = navigator.geolocation.watchPosition((pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      setGpsAccuracy(accuracy);
      if (accuracy > ACCURACY_THRESHOLD) return;
      if (lastValidCoord.current) {
        const dist = calculateDistance(lastValidCoord.current.lat, lastValidCoord.current.lng, latitude, longitude);
        if (dist > MIN_DISTANCE_THRESHOLD) setCurrentDistance(d => d + dist);
      }
      lastValidCoord.current = { lat: latitude, lng: longitude, timestamp: Date.now() };
    }, () => {}, { enableHighAccuracy: true });
  };

  const stopRun = async () => {
    setIsTracking(false);
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    
    const newLog: RunLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      distance: parseFloat(currentDistance.toFixed(2)),
      duration: durationSec / 60,
      pace: currentDistance > 0.05 ? `${Math.floor((durationSec/60)/currentDistance)}'${Math.round((((durationSec/60)/currentDistance)%1)*60).toString().padStart(2,'0')}''` : "0'00''",
      calories: Math.round(currentDistance * 60),
      heartRate: 140
    };

    const updated = [newLog, ...logs];
    setLogs(updated);
    localStorage.setItem('coachIaRunLogs', JSON.stringify(updated));
    setView('LIST');
  };

  if (view === 'ACTIVE') {
    return (
      <div className="fixed inset-0 bg-white dark:bg-black z-[100] flex flex-col p-6 items-center justify-center">
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900 dark:bg-slate-800 px-3 py-1 rounded-full">
          <div className={`w-2 h-2 rounded-full ${gpsAccuracy && gpsAccuracy < 15 ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`}></div>
          <span className="text-[9px] font-black uppercase tracking-widest text-white">LIVE</span>
        </div>
        <div className="text-6xl font-black mb-1 tabular-nums dark:text-white">{currentDistance.toFixed(2)}</div>
        <div className="text-[10px] font-black uppercase tracking-widest text-brand-600 mb-8">KM</div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-xs text-center mb-12">
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border dark:border-slate-800">
            <div className="text-xl font-black dark:text-white tabular-nums">{formatDuration(durationSec)}</div>
            <div className="text-[8px] font-bold text-slate-500">TEMPO</div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border dark:border-slate-800">
            <div className="text-xl font-black dark:text-white tabular-nums">{currentDistance > 0.05 ? (durationSec/60/currentDistance).toFixed(2) : "0.0"}</div>
            <div className="text-[8px] font-bold text-slate-500">PACE</div>
          </div>
        </div>
        <button onClick={stopRun} className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg ring-4 ring-red-600/20 border-2 border-white active:scale-90 transition-all">
          <div className="w-6 h-6 bg-white rounded-sm"></div>
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 max-w-xl mx-auto space-y-6">
      {/* Seção de Início Centralizada - Inspirada na imagem */}
      <div className="bg-brand-600 dark:bg-brand-700 text-white p-8 rounded-3xl shadow-2xl flex flex-col items-center justify-center text-center space-y-8 border-b-8 border-brand-800 relative overflow-hidden">
        {/* Efeito Visual de Fundo */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="space-y-1 relative z-10">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] opacity-90">Km Totais Acumulados</span>
          <div className="text-5xl font-black tabular-nums drop-shadow-lg">
            {logs.reduce((a,b)=>a+b.distance,0).toFixed(1)}
          </div>
        </div>
        
        <div className="relative z-10">
          {/* Botão de Início - Exatamente como na imagem (Círculo c/ Foguete e Texto) */}
          <button 
            onClick={startRun} 
            disabled={!isGpsReady}
            className={`
              w-36 h-36 rounded-full font-black shadow-[0_20px_40px_rgba(0,0,0,0.4)] 
              transition-all duration-300 active:scale-90 active:shadow-inner flex items-center justify-center flex-col
              border-4
              ${isGpsReady 
                ? 'bg-slate-50 text-slate-900 border-white hover:bg-white' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed border-slate-300'}
            `}
          >
            <span className="text-4xl mb-1 animate-bounce-slow">
              {isGpsReady ? '🚀' : '🛰️'}
            </span>
            <span className="text-[14px] font-black uppercase tracking-[0.15em] text-slate-800">
              {isGpsReady ? 'INICIAR' : 'GPS...'}
            </span>
          </button>
          
          {isGpsReady && (
            <div className="absolute top-2 right-4 w-5 h-5 bg-green-500 rounded-full border-4 border-brand-600 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
          )}
        </div>

        <p className="text-[10px] font-black opacity-90 uppercase tracking-widest bg-black/20 px-4 py-1.5 rounded-full relative z-10">
          {isGpsReady ? 'GPS PRONTO PARA DECOLAR!' : 'AGUARDANDO SINAL DO SATÉLITE...'}
        </p>
      </div>
      
      <div className="flex items-center justify-between px-2">
          <h3 className="font-black text-slate-950 dark:text-white uppercase text-[10px] tracking-widest border-b-2 border-brand-600 pb-0.5">HISTÓRICO DE ATIVIDADES</h3>
          <span className="text-[8px] font-black text-white bg-slate-900 px-2.5 py-1 rounded-full uppercase tracking-widest">{logs.length} TREINOS</span>
      </div>

      <div className="space-y-2 pb-24">
        {logs.map(log => (
          <div key={log.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-between items-center shadow-sm hover:border-brand-300 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg shadow-inner">🏃</div>
              <div>
                <div className="text-base font-black dark:text-white tabular-nums">{log.distance} KM</div>
                <div className="text-[9px] text-slate-500 uppercase font-bold tracking-tight">
                  {new Date(log.date).toLocaleDateString('pt-BR', {day:'2-digit', month:'short', year: 'numeric'})}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-brand-600 dark:text-brand-400 font-black text-base tabular-nums">{log.pace}</div>
              <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">PACE MÉDIO</div>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/40 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
             <div className="text-4xl mb-3 opacity-20">🏁</div>
             <p className="text-xs font-black text-slate-400 uppercase tracking-widest italic">Ainda não há registros. Comece sua jornada!</p>
          </div>
        )}
      </div>
    </div>
  );
};