import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Loader2, TrendingUp, Calendar as CalendarIcon, Download, LogOut } from 'lucide-react';
import HistoricalView, { DateRangeType } from './HistoricalView';
import RevenueCard from './RevenueCard';
import MonthlyChart from './MonthlyChart';
import DoctorCards from './DoctorCards';
import PaymentBreakdown from './PaymentBreakdown';

const SA_PUBLIC_HOLIDAYS_2026 = [
  '2026-01-01', // New Year's Day
  '2026-03-21', // Human Rights Day
  '2026-04-03', // Good Friday
  '2026-04-06', // Family Day
  '2026-04-27', // Freedom Day
  '2026-05-01', // Workers' Day
  '2026-06-16', // Youth Day
  '2026-08-09', // National Women's Day
  '2026-08-10', // Women's Day observed
  '2026-09-24', // Heritage Day
  '2026-12-16', // Day of Reconciliation
  '2026-12-25', // Christmas Day
  '2026-12-26', // Day of Goodwill
];

const FinancialDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [selectedRange, setSelectedRange] = useState<DateRangeType>('this_month');
  const [summary, setSummary] = useState({
    today: { revenue: 0, patients: 0 },
    week: { revenue: 0, patients: 0 },
    month: { revenue: 0, patients: 0 },
    year: { revenue: 0, patients: 0 },
  });
  const [projectedRevenue, setProjectedRevenue] = useState(0);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [doctorRevenue, setDoctorRevenue] = useState<any[]>([]);
  const [paymentSplit, setPaymentSplit] = useState<any[]>([]);
  const [outstandingInvoices, setOutstandingInvoices] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedRange]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all doctors first
      const { data: doctorsData } = await supabase.from('doctors').select('*');
      setDoctors(doctorsData || []);

      // Get date ranges
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString();

      // Fetch payments for summary
      const { data: payments } = await supabase.from('payments').select('*');
      
      if (payments) {
        const calculateStats = (startDate: string) => {
          const filtered = payments.filter(p => p.created_at >= startDate);
          return {
            revenue: filtered.reduce((acc, curr) => acc + Number(curr.amount), 0),
            patients: new Set(filtered.map(p => p.patient_id)).size
          };
        };

        setSummary({
          today: calculateStats(startOfToday),
          week: calculateStats(startOfWeek),
          month: calculateStats(startOfMonth),
          year: calculateStats(startOfYear),
        });

        // Projected Revenue Calculation
        calculateProjection(payments, startOfMonth);

        // Monthly Chart Data (Last 12 months)
        const months = [];
        for (let i = 11; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const monthName = d.toLocaleString('default', { month: 'short' });
          const year = d.getFullYear();
          const monthStart = new Date(year, d.getMonth(), 1).toISOString();
          const monthEnd = new Date(year, d.getMonth() + 1, 0, 23, 59, 59).toISOString();
          
          const monthPayments = payments.filter(p => p.created_at >= monthStart && p.created_at <= monthEnd);
          months.push({
            month: `${monthName} ${year}`,
            total: monthPayments.reduce((acc, curr) => acc + Number(curr.amount), 0),
            cash: monthPayments.filter(p => p.payment_type === 'cash').reduce((acc, curr) => acc + Number(curr.amount), 0),
            medical_aid: monthPayments.filter(p => p.payment_type === 'medical_aid').reduce((acc, curr) => acc + Number(curr.amount), 0),
            outstanding: monthPayments.filter(p => p.payment_type === 'outstanding').reduce((acc, curr) => acc + Number(curr.amount), 0),
          });
        }
        setMonthlyData(months);

        // Doctor Revenue Breakdown (This Month)
        const currentMonthPayments = payments.filter(p => p.created_at >= startOfMonth);
        const totalMonthRevenue = currentMonthPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);
        
        const docBreakdown = (doctorsData || []).map(doc => {
          const docPayments = currentMonthPayments.filter(p => p.doctor_id === doc.id);
          const rev = docPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);
          return {
            id: doc.id,
            name: doc.full_name,
            patients: new Set(docPayments.map(p => p.patient_id)).size,
            revenue: rev,
            percentage: totalMonthRevenue > 0 ? Math.round((rev / totalMonthRevenue) * 100) : 0
          };
        });
        setDoctorRevenue(docBreakdown);

        // Payment Split (Selected Range)
        // For now using this month as default for the split
        const split = [
          { name: 'Cash', value: currentMonthPayments.filter(p => p.payment_type === 'cash').reduce((acc, curr) => acc + Number(curr.amount), 0), color: '#81C784' },
          { name: 'Medical Aid', value: currentMonthPayments.filter(p => p.payment_type === 'medical_aid').reduce((acc, curr) => acc + Number(curr.amount), 0), color: '#2D2D2D' },
          { name: 'Outstanding', value: currentMonthPayments.filter(p => p.payment_type === 'outstanding').reduce((acc, curr) => acc + Number(curr.amount), 0), color: '#F27D26' },
        ];
        setPaymentSplit(split);
      }

      // Fetch outstanding invoices
      const { data: invoices } = await supabase
        .from('invoices')
        .select('*, patients(full_name)')
        .eq('status', 'sent');
      
      setOutstandingInvoices((invoices || []).map(inv => ({
        ...inv,
        patient_name: inv.patients?.full_name || 'Unknown Patient'
      })));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProjection = (payments: any[], startOfMonth: string) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const isWorkingDay = (date: Date) => {
      const day = date.getDay();
      const dateString = date.toISOString().split('T')[0];
      return day !== 0 && day !== 6 && !SA_PUBLIC_HOLIDAYS_2026.includes(dateString);
    };

    let workingDaysPassed = 0;
    let totalWorkingDays = 0;

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(currentYear, currentMonth, i);
      const working = isWorkingDay(d);
      if (working) {
        totalWorkingDays++;
        if (i <= now.getDate()) {
          workingDaysPassed++;
        }
      }
    }

    const monthPayments = payments.filter(p => p.created_at >= startOfMonth);
    const revenueSoFar = monthPayments.reduce((acc, curr) => acc + Number(curr.amount), 0);
    
    if (workingDaysPassed > 0) {
      const dailyAverage = revenueSoFar / workingDaysPassed;
      setProjectedRevenue(dailyAverage * totalWorkingDays);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F3]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#81C784] animate-spin" />
          <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">Loading Financial Data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F3] p-8 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#81C784] mb-2">
            <TrendingUp className="w-4 h-4" />
            ClinicFlow Finance
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Good morning, Accountant</h1>
            <span className="px-2 py-1 bg-[#81C784]/10 text-[#81C784] text-[10px] font-bold uppercase tracking-widest rounded-lg border border-[#81C784]/20">
              Accountant View
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <HistoricalView selectedRange={selectedRange} onRangeChange={setSelectedRange} />
          <button className="p-3 bg-white border border-black/5 rounded-xl hover:bg-[#F5F5F3] transition-all shadow-sm text-gray-400 hover:text-[#2D2D2D]">
            <Download className="w-5 h-5" />
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 p-3 bg-white border border-black/5 rounded-xl text-sm text-gray-400 hover:text-red-500 transition-colors shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Section 1: Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <RevenueCard label="Today" revenue={summary.today.revenue} patients={summary.today.patients} />
        <RevenueCard label="This Week" revenue={summary.week.revenue} patients={summary.week.patients} />
        <RevenueCard label="This Month" revenue={summary.month.revenue} patients={summary.month.patients} isActive />
        <RevenueCard label="This Year" revenue={summary.year.revenue} patients={summary.year.patients} />
      </div>

      {/* Section 2: Projected Revenue */}
      <div className="bg-[#2D2D2D] p-8 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-black/20">
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#81C784]">Projected Monthly Revenue</p>
          <p className="text-5xl font-serif font-bold">{formatCurrency(projectedRevenue)}</p>
          <p className="text-xs text-gray-400">
            Based on current daily average of {formatCurrency(summary.month.revenue / (new Date().getDate()))} × working days
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-serif font-bold text-[#81C784]">+{Math.round(((projectedRevenue - summary.month.revenue) / summary.month.revenue) * 100)}%</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Expected Growth</p>
          </div>
          <div className="w-16 h-16 rounded-full border-2 border-[#81C784]/20 flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-[#81C784]" />
          </div>
        </div>
      </div>

      {/* Section 3: Month-to-Month Chart */}
      <MonthlyChart data={monthlyData} doctors={doctors} />

      {/* Section 4: Revenue per Doctor */}
      <DoctorCards doctors={doctorRevenue} onDoctorClick={(id) => console.log('Drill down for doctor:', id)} />

      {/* Section 5: Payment Breakdown */}
      <PaymentBreakdown data={paymentSplit} outstandingInvoices={outstandingInvoices} />
    </div>
  );
};

export default FinancialDashboard;
