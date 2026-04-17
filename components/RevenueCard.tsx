import React from 'react';
import { TrendingUp, Users } from 'lucide-react';

interface RevenueCardProps {
  label: string;
  revenue: number;
  patients: number;
  isActive?: boolean;
}

const RevenueCard: React.FC<RevenueCardProps> = ({ label, revenue, patients, isActive }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className={`p-6 rounded-3xl border transition-all ${
      isActive 
        ? 'bg-white border-[#81C784] shadow-lg shadow-[#81C784]/5 ring-1 ring-[#81C784]' 
        : 'bg-white border-black/5 hover:border-[#81C784]/30'
    }`}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">{label}</p>
      
      <div className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-serif font-bold text-[#2D2D2D]">{formatCurrency(revenue)}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <TrendingUp className="w-3 h-3 text-[#81C784]" />
              <span className="text-[10px] font-bold text-[#81C784] uppercase tracking-wider">Revenue</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-black/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#F5F5F3] flex items-center justify-center">
              <Users className="w-4 h-4 text-gray-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2D2D2D]">{patients}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">Patients</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueCard;
