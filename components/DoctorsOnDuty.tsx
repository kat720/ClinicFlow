import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Doctor } from '../types';
import { Stethoscope, Activity, Users } from 'lucide-react';

const DoctorsOnDuty: React.FC = () => {
  const [doctors, setDoctors] = useState<(Doctor & { load: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctorsAndLoad = async () => {
      // Fetch doctors on duty
      const { data: docsData } = await supabase
        .from('doctors')
        .select('*')
        .eq('is_on_duty', true);
      
      if (!docsData) return;

      // Fetch today's active visits to calculate load
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { data: visitsData } = await supabase
        .from('visits')
        .select('doctor_id, status')
        .gte('checked_in_at', today.toISOString())
        .in('status', ['waiting', 'in-consultation']);

      const mapped = docsData.map(d => {
        const load = visitsData?.filter(v => v.doctor_id === d.id).length || 0;
        return {
          id: d.id,
          name: d.full_name,
          specialty: d.specialty,
          photo: `https://picsum.photos/seed/${d.id}/200/200`,
          waitTime: 'Ready',
          isAvailable: true,
          load
        };
      });

      setDoctors(mapped);
      setLoading(false);
    };

    fetchDoctorsAndLoad();

    // Subscribe to visits to update load in real-time
    const channel = supabase
      .channel('doctor-load')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visits' }, () => {
        fetchDoctorsAndLoad();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) return null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-serif font-medium">Doctors on Duty</h3>
        <Activity className="w-4 h-4 text-[#81C784]" />
      </div>

      <div className="space-y-4">
        {doctors.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No doctors currently on duty</p>
        ) : (
          doctors.map((doc) => (
            <div key={doc.id} className="flex items-center gap-3 group">
              <div className="relative">
                <img 
                  src={doc.photo} 
                  alt={doc.name} 
                  className="w-10 h-10 rounded-full object-cover border border-black/5 grayscale group-hover:grayscale-0 transition-all" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#81C784] border-2 border-white rounded-full" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{doc.name}</p>
                <p className="text-[10px] text-gray-400 truncate uppercase tracking-wider">{doc.specialty}</p>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 bg-[#F5F5F3] rounded-lg">
                <Users className="w-3 h-3 text-gray-400" />
                <span className="text-xs font-medium">{doc.load}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DoctorsOnDuty;
