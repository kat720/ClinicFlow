import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { PatientData, Doctor } from '../types';
import { Loader2, Check, X, Stethoscope, MessageSquare } from 'lucide-react';

interface CheckInFormProps {
  patient: PatientData;
  onSuccess: () => void;
  onCancel: () => void;
}

const CheckInForm: React.FC<CheckInFormProps> = ({ patient, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [reason, setReason] = useState('');

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('doctors')
          .select('*')
          .eq('is_on_duty', true);
        
        if (fetchError) throw fetchError;
        
        if (data) {
          setDoctors(data.map(d => ({
            id: d.id,
            name: d.full_name,
            specialty: d.specialty,
            photo: `https://picsum.photos/seed/${d.id}/200/200`,
            waitTime: 'Ready',
            isAvailable: true
          })));
        }
      } catch (err: any) {
        console.error('Error fetching doctors:', err);
        setError('Failed to load doctors list.');
      }
    };
    fetchDoctors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);

    const { error: submitError } = await supabase.from('visits').insert({
      patient_id: patient.id,
      patient_name: patient.fullName,
      doctor_id: selectedDoctorId || null,
      doctor_name: selectedDoctor?.name || 'Unassigned',
      reason: reason || 'General Consultation',
      status: 'waiting',
      checked_in_at: new Date().toISOString()
    });

    if (submitError) {
      console.error('Check-in error:', submitError);
      setError(`Check-in failed: ${submitError.message}`);
      setLoading(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
          {error}
        </div>
      )}
      <div className="space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
            <Stethoscope className="w-3 h-3" />
            Assign Doctor
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {doctors.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDoctorId(doc.id)}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-4 ${selectedDoctorId === doc.id ? 'border-[#81C784] bg-[#81C784]/5 ring-1 ring-[#81C784]' : 'border-black/5 bg-white hover:border-gray-200'}`}
              >
                <img src={doc.photo} alt={doc.name} className="w-10 h-10 rounded-full object-cover grayscale" referrerPolicy="no-referrer" />
                <div>
                  <p className="text-sm font-medium">{doc.name}</p>
                  <p className="text-[10px] text-gray-400">{doc.specialty}</p>
                </div>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedDoctorId('')}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-4 ${selectedDoctorId === '' ? 'border-[#81C784] bg-[#81C784]/5 ring-1 ring-[#81C784]' : 'border-black/5 bg-white hover:border-gray-200'}`}
            >
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                <X className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Unassigned</p>
                <p className="text-[10px] text-gray-400">First Available</p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-2">
            <MessageSquare className="w-3 h-3" />
            Reason for Visit
          </label>
          <textarea 
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-4 py-4 rounded-2xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all h-32 resize-none text-sm"
            placeholder="Describe the patient's symptoms or reason for visit..."
          />
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-4 rounded-xl border border-black/5 text-gray-500 font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          Cancel
        </button>
        <button 
          type="submit"
          disabled={loading}
          className="flex-[2] bg-[#2D2D2D] text-white py-4 rounded-xl font-medium hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
            <>
              <Check className="w-5 h-5" />
              Complete Check-in
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default CheckInForm;
