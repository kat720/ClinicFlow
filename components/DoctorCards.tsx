import React from 'react';
import { User, ChevronRight, TrendingUp } from 'lucide-react';

interface DoctorRevenue {
  id: string;
  name: string;
  patients: number;
  revenue: number;
  percentage: number;
}

interface DoctorCardsProps {
  doctors: DoctorRevenue[];
  onDoctorClick: (doctorId: string) => void;
}

const DoctorCards: React.FC<DoctorCardsProps> = ({ doctors, onDoctorClick }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-serif font-semibold">Revenue per Doctor</h3>
          <p className="text-xs text-gray-400 mt-1">Performance breakdown by practitioner</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {doctors.map((doctor) => (
          <button
            key={doctor.id}
            onClick={() => onDoctorClick(doctor.id)}
            className="group bg-white p-6 rounded-3xl border border-black/5 hover:border-[#81C784] transition-all text-left shadow-sm hover:shadow-xl hover:shadow-[#81C784]/5"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F5F3] flex items-center justify-center text-gray-400 group-hover:bg-[#81C784]/10 group-hover:text-[#81C784] transition-colors">
                <User className="w-6 h-6" />
              </div>
              <div className="px-3 py-1 bg-[#81C784]/10 rounded-full">
                <p className="text-[10px] font-bold text-[#81C784] uppercase tracking-wider">{doctor.percentage}% of total</p>
              </div>
            </div>

            <div className="space-y-1 mb-6">
              <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">{doctor.name}</h4>
              <p className="text-xs text-gray-400 font-medium">{doctor.patients} patients seen</p>
            </div>

            <div className="pt-6 border-t border-black/5 flex items-center justify-between">
              <div>
                <p className="text-xl font-serif font-bold text-[#2D2D2D]">{formatCurrency(doctor.revenue)}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <TrendingUp className="w-3 h-3 text-[#81C784]" />
                  <span className="text-[10px] font-bold text-[#81C784] uppercase tracking-wider">Revenue</span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#F5F5F3] flex items-center justify-center text-gray-400 group-hover:bg-[#2D2D2D] group-hover:text-white transition-all">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default DoctorCards;
