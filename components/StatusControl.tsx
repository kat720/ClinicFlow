import React, { useState } from 'react';
import { supabase } from '../supabase';
import { ChevronDown, Loader2 } from 'lucide-react';
import BillingPrompt from './BillingPrompt';
import { Visit } from '../types';

interface StatusControlProps {
  visit: Visit;
}

const StatusControl: React.FC<StatusControlProps> = ({ visit }) => {
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showBilling, setShowBilling] = useState(false);

  const statuses = [
    { value: 'waiting', label: 'Waiting', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    { value: 'in-consultation', label: 'In Consultation', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { value: 'done', label: 'Done', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-200' },
  ];

  const current = statuses.find(s => s.value === visit.status) || statuses[0];

  const updateStatus = async (newStatus: string) => {
    if (newStatus === 'done' && visit.status !== 'done') {
      setShowBilling(true);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    const { error } = await supabase
      .from('visits')
      .update({ status: newStatus })
      .eq('id', visit.id);
    
    if (error) {
      alert(error.message);
    }
    setLoading(false);
    setIsOpen(false);
  };

  const handleBillingConfirm = async (paymentData: { amount: number; type: string; medicalAidName?: string }) => {
    // 1. Create payment record
    const { error: paymentError } = await supabase.from('payments').insert({
      visit_id: visit.id,
      patient_id: visit.patient_id,
      doctor_id: visit.doctor_id,
      amount: paymentData.amount,
      payment_type: paymentData.type,
      medical_aid_name: paymentData.medicalAidName,
      paid_at: paymentData.type !== 'outstanding' ? new Date().toISOString() : null
    });

    if (paymentError) throw paymentError;

    // 2. Update visit status to done
    const { error: visitError } = await supabase
      .from('visits')
      .update({ status: 'done' })
      .eq('id', visit.id);

    if (visitError) throw visitError;
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-2 transition-all ${current.color} ${loading ? 'opacity-50' : 'hover:opacity-80'}`}
      >
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : current.label}
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-40 bg-white rounded-xl shadow-xl border border-black/5 z-50 py-1 overflow-hidden">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => updateStatus(s.value)}
              className={`w-full px-4 py-2 text-left text-xs font-medium hover:bg-[#F5F5F3] transition-colors ${visit.status === s.value ? 'text-[#81C784]' : 'text-gray-600'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <BillingPrompt
        isOpen={showBilling}
        onClose={() => setShowBilling(false)}
        onConfirm={handleBillingConfirm}
        patientName={visit.patient_name}
      />
    </div>
  );
};

export default StatusControl;
