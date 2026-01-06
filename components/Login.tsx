import React, { useState } from 'react';
import { User } from '../types';
import { Button } from './Button';
import { Card } from './Card';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      onLogin({ name, email });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
            <div className="w-20 h-20 bg-brand-500/10 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 border border-brand-500/20">
                🏃‍♂️
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mb-2">
               Coach <span className="text-brand-500">Runner</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400">Seu treinador pessoal de corrida.</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Seu Nome</label>
              <input
                id="name"
                type="text"
                required
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700"
                placeholder="Como devemos te chamar?"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Seu E-mail</label>
              <input
                id="email"
                type="email"
                required
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button type="submit" fullWidth>
              Entrar
            </Button>
          </form>
          <p className="text-xs text-center text-slate-500 mt-6">
            Seus dados são salvos apenas no seu dispositivo.
          </p>
        </Card>
      </div>
    </div>
  );
};