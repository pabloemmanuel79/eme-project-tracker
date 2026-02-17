
import React, { useState } from 'react';
import { User } from '../types';
import { INITIAL_USERS } from '../constants';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const user = INITIAL_USERS.find(u => u.email === email);
    // Simple mock check
    if (user && password === 'Admin123!') {
      onLogin(user);
    } else {
      setError('Credenciales inválidas. Usa admin@eme.local / Admin123!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">EME Project</h1>
          <p className="text-slate-400 mt-2">Accede al sistema de seguimiento de tareas</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-2xl">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Correo Electrónico</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="ejemplo@eme.local"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Contraseña</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-indigo-200"
            >
              Iniciar Sesión
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400 text-center uppercase font-bold tracking-widest mb-4">Credenciales de Demo</p>
            <div className="grid grid-cols-2 gap-2">
               <div className="p-2 bg-slate-50 rounded text-[10px] text-slate-500">
                 <p className="font-bold text-slate-700">ADMIN</p>
                 <p>admin@eme.local</p>
               </div>
               <div className="p-2 bg-slate-50 rounded text-[10px] text-slate-500">
                 <p className="font-bold text-slate-700">LIDER</p>
                 <p>lider@eme.local</p>
               </div>
               <div className="p-2 bg-slate-50 rounded text-[10px] text-slate-500">
                 <p className="font-bold text-slate-700">COLABORADOR</p>
                 <p>ana@eme.local</p>
               </div>
               <div className="p-2 bg-slate-50 rounded text-[10px] text-slate-500">
                 <p className="font-bold text-slate-700">LECTOR</p>
                 <p>pedro@eme.local</p>
               </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-4 text-center italic">Pass general: Admin123!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
