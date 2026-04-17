import React, { useState } from 'react';
import { supabase } from '../supabase';
import { PatientData } from '../types';
import { motion } from 'framer-motion';
import { X, Save, Loader2, User, Shield, Activity } from 'lucide-react';

interface EditPatientProps {
  patient: PatientData;
  onClose: () => void;
  onUpdate: () => void;
}

const EditPatient: React.FC<EditPatientProps> = ({ patient, onClose, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PatientData>(patient);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: One of phone or email must be entered
    if (!formData.email && !formData.phone) {
      alert('Please provide either a phone number or an email address.');
      return;
    }

    // Validation: Medical aid details required if not paying cash
    if (!formData.isPayingCash && (!formData.medicalAidName || !formData.medicalAidNumber)) {
      alert('Please provide medical aid name and membership number.');
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from('patients')
      .update({
        full_name: formData.fullName,
        birth_date: formData.birthDate,
        email: formData.email || null,
        phone: formData.phone || null,
        medical_aid_name: formData.isPayingCash ? null : formData.medicalAidName,
        medical_aid_number: formData.isPayingCash ? null : formData.medicalAidNumber,
        is_paying_cash: formData.isPayingCash,
        updated_at: new Date().toISOString()
      })
      .eq('id', patient.id);

    if (error) {
      alert(error.message);
    } else {
      onUpdate();
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-black/5 overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-black/5 flex items-center justify-between bg-[#F5F5F3]/50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-black/5">
              <User className="w-5 h-5 text-[#81C784]" />
            </div>
            <div>
              <h2 className="text-xl font-serif font-semibold">Edit Patient Profile</h2>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">ID: {patient.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-400 hover:text-[#2D2D2D]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#81C784] mb-2">
                <User className="w-3 h-3" />
                Personal Information
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Date of Birth</label>
                <input 
                  type="date" 
                  required
                  value={formData.birthDate}
                  onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#81C784] mb-2">
                <Shield className="w-3 h-3" />
                Coverage Details
              </div>
              <div className="flex items-center justify-between p-4 bg-[#F5F5F3] rounded-xl border border-black/5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">Paying Cash</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, isPayingCash: !formData.isPayingCash})}
                  className={`w-10 h-5 rounded-full transition-all relative ${formData.isPayingCash ? 'bg-[#81C784]' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${formData.isPayingCash ? 'left-5.5' : 'left-0.5'}`} />
                </button>
              </div>

              {!formData.isPayingCash && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Medical Aid Name</label>
                    <input 
                      type="text" 
                      required={!formData.isPayingCash}
                      value={formData.medicalAidName}
                      onChange={(e) => setFormData({...formData, medicalAidName: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Membership Number</label>
                    <input 
                      type="text" 
                      required={!formData.isPayingCash}
                      value={formData.medicalAidNumber}
                      onChange={(e) => setFormData({...formData, medicalAidNumber: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#81C784] mb-2">
              <Activity className="w-3 h-3" />
              Contact Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Phone Number</label>
                <input 
                  type="tel" 
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                  placeholder="+27 82 123 4567"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email || ''}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                  placeholder="patient@example.com"
                />
              </div>
            </div>
          </div>
        </form>

        <div className="p-6 border-t border-black/5 flex gap-4 bg-[#F5F5F3]/50">
          <button 
            type="button"
            onClick={onClose}
            className="flex-1 px-6 py-4 rounded-xl border border-black/5 text-gray-500 font-medium hover:bg-white transition-all"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex-[2] bg-[#2D2D2D] text-white py-4 rounded-xl font-medium hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                <Save className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default EditPatient;
