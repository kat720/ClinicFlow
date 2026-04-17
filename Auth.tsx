import React, { useState } from 'react';
import { supabase } from './supabase';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface AuthProps {
  onLogin: () => void;
  onDemoLogin: (role: 'receptionist' | 'accountant') => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onDemoLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      onLogin();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F3] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-black/5"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#81C784]/10 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="w-8 h-8 text-[#81C784]" />
          </div>
          <h1 className="text-2xl font-serif font-semibold text-[#2D2D2D]">ClinicFlow Login</h1>
          <p className="text-sm text-gray-500 mt-2">Sand & Sage Medical Collective</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
              placeholder="reception@sagemedical.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-100">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#2D2D2D] text-white py-4 rounded-xl font-medium hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In to Dashboard'}
          </button>

          <div className="pt-6 border-t border-black/5">
            <div className="p-4 bg-[#F5F5F3] rounded-xl space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Available Accounts</p>
              <div className="space-y-1">
                <p className="text-[10px] text-gray-500">Accountant: <span className="font-mono text-[#81C784]">accountant@sagemedical.com</span></p>
                <p className="text-[10px] text-gray-500">Reception: <span className="font-mono text-[#81C784]">reception@sagemedical.com</span></p>
                <p className="text-[10px] text-gray-500">Password: <span className="font-mono">password123</span></p>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Auth;
