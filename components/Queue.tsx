import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Visit, PatientData } from '../types';
import { Clock, User, UserCheck, MoreHorizontal, AlertCircle } from 'lucide-react';
import StatusControl from './StatusControl';

interface QueueProps {
  onEditPatient: (patient: PatientData) => void;
}

const Queue: React.FC<QueueProps> = ({ onEditPatient }) => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodayVisits();

    // Real-time subscription
    const channel = supabase
      .channel('visits-today')
      .on(
        'postgres_changes',
        { event: '*', table: 'visits', schema: 'public' },
        (payload) => {
          console.log('Change received!', payload);
          fetchTodayVisits();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchTodayVisits = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data, error } = await supabase
      .from('visits')
      .select('*')
      .gte('checked_in_at', today.toISOString())
      .order('checked_in_at', { ascending: true });

    if (error) {
      console.error('Error fetching visits:', error);
    } else {
      setVisits(data as Visit[]);
    }
    setLoading(false);
  };

  const handlePatientClick = async (patientId: string) => {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
    
    if (data) {
      const formatted: PatientData = {
        id: data.id,
        fullName: data.full_name,
        birthDate: data.birth_date,
        email: data.email || '',
        phone: data.phone || '',
        medicalAidName: data.medical_aid_name || '',
        medicalAidNumber: data.medical_aid_number || '',
        isPayingCash: data.is_paying_cash,
        updated_at: data.updated_at
      };
      onEditPatient(formatted);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <Clock className="w-8 h-8 animate-pulse mb-2" />
        <p className="text-sm">Loading today's queue...</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-black/5">
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">#</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Patient</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Doctor</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Reason</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Time</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Status</th>
            <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {visits.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-20 text-center text-gray-400">
                <div className="flex flex-col items-center">
                  <UserCheck className="w-12 h-12 mb-4 opacity-20" />
                  <p className="font-serif text-lg text-gray-300 italic">The queue is currently empty</p>
                </div>
              </td>
            </tr>
          ) : (
            visits.map((visit, index) => (
              <tr key={visit.id} className="border-b border-black/5 hover:bg-[#F5F5F3]/50 transition-colors group">
                <td className="py-4 px-4 text-xs font-mono text-gray-400">{index + 1}</td>
                <td className="py-4 px-4">
                  <button 
                    onClick={() => handlePatientClick(visit.patient_id)}
                    className="flex items-center gap-3 hover:text-[#81C784] transition-colors text-left"
                  >
                    <div className="w-8 h-8 bg-[#81C784]/10 rounded-full flex items-center justify-center text-[#81C784]">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{visit.patient_name}</p>
                      <p className="text-[10px] text-gray-400">ID: {visit.patient_id}</p>
                    </div>
                  </button>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-medium">{visit.doctor_name}</p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm text-gray-600 truncate max-w-[150px]">{visit.reason}</p>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {new Date(visit.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </td>
                <td className="py-4 px-4">
                  <StatusControl visit={visit} />
                </td>
                <td className="py-4 px-4 text-right">
                  <button 
                    onClick={() => handlePatientClick(visit.patient_id)}
                    className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-black/5 transition-all text-gray-400 hover:text-[#2D2D2D]"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Queue;
