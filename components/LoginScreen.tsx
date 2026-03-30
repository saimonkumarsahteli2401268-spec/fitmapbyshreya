
import React, { useState } from 'react';
import { GoogleIcon, RunIcon } from './icons';

interface LoginScreenProps {
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string) => Promise<void>;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ login, signup }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (password.length < 6) {
          setError("Passphrase must be at least 6 characters.");
          return;
        }
        await signup(email, password, displayName || 'User');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen motivating-bg flex items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      <div className="w-full max-w-sm z-10">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 mb-6">
             <RunIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
            Fit<span className="shimmer-text">map</span>
          </h1>
          <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.5em] mt-2 opacity-80">Premium Performance</p>
        </div>

        <div className="glass-panel p-8 rounded-[2.5rem] shadow-3xl">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 text-[10px] font-bold uppercase tracking-widest text-center">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleAuthAction}>
            {!isLogin && (
               <input
                type="text"
                placeholder="Full Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/30 transition-all font-medium text-sm"
                required
              />
            )}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
              <input
                type="email"
                placeholder="athlete@fitmap.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/30 transition-all font-medium text-sm"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-white/30 transition-all font-medium text-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-5 premium-btn rounded-xl active:scale-95 mt-4 text-[11px]"
            >
              {isLogin ? 'Sign In' : 'Join Elite'}
            </button>
          </form>

          <div className="flex items-center my-8">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="px-4 text-[9px] text-gray-500 font-bold uppercase tracking-[0.2em]">Or continue with</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <button className="flex items-center justify-center gap-2 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl transition-all hover:bg-white/10 text-[9px] uppercase tracking-widest">
                Biometric Authentication
              </button>
              <button className="flex items-center justify-center gap-2 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl transition-all hover:bg-white/10 text-[9px] uppercase tracking-widest">
                External Authentication
              </button>
          </div>
        </div>

        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-10 text-center">
          {isLogin ? "No active profile?" : "Returning athlete?"}
          <button 
            onClick={() => {setIsLogin(!isLogin); setError('');}} 
            className="text-white hover:text-indigo-400 ml-2 transition-colors border-b border-white/30 pb-0.5"
          >
            {isLogin ? 'Create Profile' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
