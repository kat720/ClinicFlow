import React, { useState } from 'react';
import { supabase } from '../supabase';
import { PatientData } from '../types';
import { Loader2, Check, X } from 'lucide-react';

interface RegisterPatientProps {
  onSuccess: (patient: PatientData) => void;
  onCancel: () => void;
}

const RegisterPatient: React.FC<RegisterPatientProps> = ({ onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    id: '',
    fullName: '',
    birthDate: '',
    email: '',
    phone: '',
    medicalAidName: '',
    medicalAidNumber: '',
    isPayingCash: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation: One of phone or email must be entered
    if (!formData.email && !formData.phone) {
      setError('Please provide either a phone number or an email address.');
      return;
    }

    // Validation: Medical aid details required if not paying cash
    if (!formData.isPayingCash && (!formData.medicalAidName || !formData.medicalAidNumber)) {
      setError('Please provide medical aid name and membership number.');
      return;
    }

    setLoading(true);
    setError(null);

    const generatedId = formData.id || `P-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const { error: submitError } = await supabase.from('patients').insert({
      id: generatedId,
      full_name: formData.fullName,
      birth_date: formData.birthDate,
      email: formData.email || null,
      phone: formData.phone || null,
      medical_aid_name: formData.isPayingCash ? null : formData.medicalAidName,
      medical_aid_number: formData.isPayingCash ? null : formData.medicalAidNumber,
      is_paying_cash: formData.isPayingCash,
      updated_at: new Date().toISOString()
    });

    if (submitError) {
      console.error('Registration error details:', submitError);
      setError(`Registration failed: ${submitError.message} (Code: ${submitError.code})`);
      setLoading(false);
    } else {
      console.log('Registration successful, proceeding to check-in...');
      const patient: PatientData = { 
        ...formData,
        id: generatedId 
      };
      onSuccess(patient);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Full Name</label>
            <input 
              type="text" 
              required
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">ID Number / Passport</label>
            <input 
              type="text" 
              value={formData.id}
              onChange={(e) => setFormData({...formData, id: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
              placeholder="Leave blank to auto-generate"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Date of Birth</label>
            <input 
              type="date" 
              required
              value={formData.birthDate}
              onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#F5F5F3] rounded-xl border border-black/5">
            <div>
              <p className="text-sm font-medium">Paying Cash</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">No Medical Aid</p>
            </div>
            <button 
              type="button"
              onClick={() => setFormData({...formData, isPayingCash: !formData.isPayingCash})}
              className={`w-12 h-6 rounded-full transition-all relative ${formData.isPayingCash ? 'bg-[#81C784]' : 'bg-gray-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.isPayingCash ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          {!formData.isPayingCash && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Medical Aid Name</label>
                <input 
                  type="text" 
                  required={!formData.isPayingCash}
                  value={formData.medicalAidName}
                  onChange={(e) => setFormData({...formData, medicalAidName: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
                  placeholder="Discovery Health"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Membership Number</label>
                <input 
                  type="text" 
                  required={!formData.isPayingCash}
                  value={formData.medicalAidNumber}
                  onChange={(e) => setFormData({...formData, medicalAidNumber: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
                  placeholder="123456789"
                />
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Phone Number</label>
          <input 
            type="tel" 
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
            placeholder="+27 82 123 4567"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Email Address</label>
          <input 
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all"
            placeholder="patient@example.com"
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button 
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-4 rounded-xl border border-black/5 text-gray-500 font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
        >
          <X className="w-4 h-4" />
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
              Register & Proceed
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default RegisterPatient;
