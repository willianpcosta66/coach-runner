import React, { useState } from 'react';
import { findRunningLocations } from '../services/geminiService';
import { PlacesResult } from '../types';
import { Button } from './Button';
import { Card } from './Card';

export const PlacesFinder: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlacesResult | null>(null);
  const [error, setError] = useState('');

  const handleSearch = () => {
    if (!navigator.geolocation) {
      setError("Geolocalização não é suportada pelo seu navegador.");
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const data = await findRunningLocations(latitude, longitude);
          setResult(data);
        } catch (err) { setError("Não foi possível buscar locais."); }
        finally { setLoading(false); }
      },
      (err) => { setError("Precisamos da sua localização."); setLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="animate-fade-in max-w-3xl mx-auto pb-20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-3">Onde Correr?</h2>
        <p className="text-slate-600 dark:text-slate-400">Descubra os melhores parques e rotas perto de você.</p>
      </div>

      {!result && !loading && (
        <Card className="text-center py-12 border-dashed border-2 border-slate-200 dark:border-slate-800 shadow-none bg-slate-50/40 dark:bg-slate-900/40">
           <div className="text-5xl mb-4 opacity-30">📍</div>
           <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-2">Encontre seu próximo percurso</h3>
           <p className="text-slate-500 mb-8 max-w-sm mx-auto">Usaremos sua localização atual para sugerir lugares próximos.</p>
           <Button onClick={handleSearch} className="mx-auto">Buscar Locais Próximos</Button>
           {error && <p className="text-red-500 mt-4 text-sm font-medium">{error}</p>}
        </Card>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-brand-500 rounded-full animate-spin mb-4 shadow-xl shadow-brand-500/10"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Consultando o Google Maps...</p>
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-fade-in">
          <Card className="bg-brand-500/5 dark:bg-brand-500/10 border-brand-200 dark:border-brand-500/20">
             <div className="flex items-start gap-4">
               <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center text-xl shrink-0 border border-brand-500/20">🤖</div>
               <div>
                 <h3 className="font-bold text-brand-600 dark:text-brand-400 mb-2">Sugestões do Coach</h3>
                 <div className="prose dark:prose-invert prose-sm text-slate-600 dark:text-slate-400 max-w-none whitespace-pre-wrap leading-relaxed">
                   {result.text}
                 </div>
               </div>
             </div>
          </Card>

          {result.places.length > 0 && (
             <div>
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-600 uppercase tracking-wider mb-4 px-2">Locais Encontrados</h3>
                <div className="grid gap-3">
                  {result.places.map((place, idx) => (
                    <a key={idx} href={place.uri} target="_blank" rel="noopener noreferrer" className="block group">
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-brand-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-accent-500/10 text-accent-600 dark:text-accent-500 flex items-center justify-center border border-accent-500/20">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M8.161 2.58a1.875 1.875 0 011.678 0l4.993 2.498c.106.052.23.052.336 0l3.869-1.935A1.875 1.875 0 0121.75 4.82v12.485c0 .71-.401 1.36-1.037 1.677l-4.875 2.437a1.875 1.875 0 01-1.676 0l-4.994-2.497a.375.375 0 00-.336 0l-3.868 1.935A1.875 1.875 0 012.25 19.18V6.695c0-.71.401-1.36 1.036-1.677l4.875-2.437zM9.6 14.857a.75.75 0 00.75-.75V4.825l4.027 2.013a.75.75 0 00.635.018l2.812-1.406v11.67l-2.813 1.407a.75.75 0 00-.323.09l-3.957 1.978v-4.978a.75.75 0 00-.38-.67l-3.23-1.615v-5.28l2.479 1.24z" clipRule="evenodd" /></svg>
                          </div>
                          <span className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-brand-400">{place.title}</span>
                        </div>
                        <div className="text-slate-400 group-hover:translate-x-1 group-hover:text-brand-500 transition-all"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg></div>
                      </div>
                    </a>
                  ))}
                </div>
             </div>
          )}

          <div className="flex justify-center pt-8">
            <Button variant="outline" onClick={() => setResult(null)}>Nova Busca</Button>
          </div>
        </div>
      )}
    </div>
  );
};