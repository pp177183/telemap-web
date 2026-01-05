import React, { useState } from 'react';
import { Lock, Radio, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get users from storage or use default
    const storedUsers = localStorage.getItem('tm_users');
    let validUsers = [];
    
    if (storedUsers) {
        try {
            validUsers = JSON.parse(storedUsers);
        } catch (e) {
            validUsers = [{ u: 'admin', p: 'admin' }];
        }
    } else {
        validUsers = [{ u: 'admin', p: 'admin' }];
    }

    // Ensure it's an array
    if (!Array.isArray(validUsers)) validUsers = [{ u: 'admin', p: 'admin' }];

    // Check credentials
    const isValid = validUsers.some((user: any) => 
        user.u.toLowerCase() === username.toLowerCase() && user.p === password
    );

    if (isValid) {
      onLogin();
    } else {
      setError('Usuario o contraseña incorrectos.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="p-8 pb-0">
           <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 mb-6">
              <Radio className="w-7 h-7 text-white" />
           </div>
           <h1 className="text-2xl font-bold text-slate-900 mb-2">Bienvenido</h1>
           <p className="text-slate-600">Gestión de Emplazamientos de Telecomunicaciones.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-sm text-red-600">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Usuario</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900"
              placeholder="Introduce tu usuario"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
                type="submit"
                className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-md shadow-indigo-200"
            >
                Entrar
                <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
        
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 text-center text-xs text-slate-500">
          Sistema Protegido. Solo personal autorizado.
        </div>
      </div>
    </div>
  );
};