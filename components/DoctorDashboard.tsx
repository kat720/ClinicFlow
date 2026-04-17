import React from 'react';
import { Activity, LogOut, Clock, Calendar } from 'lucide-react';
import { supabase } from '../supabase';

interface DoctorDashboardProps {
  user: { id: string; name: string };
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ user }) => {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#2D2D2D]">
      <header className="bg-white border-b border-black/5 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#81C784] rounded-xl flex items-center justify-center text-white">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-serif font-semibold">ClinicFlow</h1>
            <div className="flex items-center gap-2">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Doctor Portal</p>
              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-[8px] font-bold uppercase tracking-tighter rounded border border-blue-200">
                Clinical View
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <div className="flex items-center gap-2 text-gray-400">
              <Calendar className="w-4 h-4" />
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <div className="flex items-center gap-2 text-[#2D2D2D]">
              <Clock className="w-4 h-4" />
              {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="p-8 max-w-4xl mx-auto">
        <div className="bg-white p-12 rounded-[2.5rem] border border-black/5 shadow-sm text-center space-y-6">
          <div className="w-20 h-20 bg-[#81C784]/10 rounded-full flex items-center justify-center mx-auto">
            <Activity className="w-10 h-10 text-[#81C784]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-serif font-bold">Welcome, {user.name}</h2>
            <p className="text-gray-400">Your clinical dashboard is being prepared.</p>
          </div>
          <div className="pt-8 border-t border-black/5">
            <p className="text-xs text-gray-400 uppercase tracking-[0.2em] font-bold">Clinical Records • Patient History • Prescriptions</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
