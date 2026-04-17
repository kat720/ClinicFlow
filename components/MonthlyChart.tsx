import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface MonthlyChartProps {
  data: any[];
  doctors: any[];
}

const MonthlyChart: React.FC<MonthlyChartProps> = ({ data, doctors }) => {
  const [viewType, setViewType] = useState<'total' | 'cash' | 'medical_aid' | 'outstanding'>('total');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('all');

  const formatCurrency = (value: number) => {
    return `R${(value / 1000).toFixed(1)}k`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-2xl border border-black/5 shadow-2xl">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">{label}</p>
          <p className="text-lg font-serif font-bold text-[#2D2D2D]">
            {new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-black/5 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-serif font-semibold">Revenue Trends</h3>
          <p className="text-xs text-gray-400 mt-1">Month-over-month financial performance</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[#F5F5F3] p-1 rounded-xl border border-black/5">
            {[
              { id: 'total', label: 'Total' },
              { id: 'cash', label: 'Cash' },
              { id: 'medical_aid', label: 'Medical Aid' },
              { id: 'outstanding', label: 'Outstanding' }
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setViewType(type.id as any)}
                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                  viewType === type.id 
                    ? 'bg-white text-[#81C784] shadow-sm' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="px-4 py-2.5 bg-[#F5F5F3] border border-black/5 rounded-xl text-[10px] font-bold uppercase tracking-wider text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#81C784]/20"
          >
            <option value="all">All Doctors</option>
            {doctors.map(doc => (
              <option key={doc.id} value={doc.id}>{doc.full_name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F5F5F3" />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 600 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 600 }}
              tickFormatter={formatCurrency}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F5F5F3', radius: 12 }} />
            <Bar dataKey={viewType} radius={[8, 8, 0, 0]} barSize={32}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === data.length - 1 ? '#81C784' : '#2D2D2D'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MonthlyChart;
