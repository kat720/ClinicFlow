import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F3]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-[#81C784]/10 rounded-2xl flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#81C784] animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-[#2D2D2D] uppercase tracking-[0.2em]">ClinicFlow</p>
          <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-1">Initializing Secure Session</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
