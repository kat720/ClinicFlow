import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Banknote, Clock, Check, X, Loader2 } from 'lucide-react';
import { supabase } from '../supabase';

interface BillingPromptProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (paymentData: { amount: number; type: string; medicalAidName?: string }) => Promise<void>;
  patientName: string;
  defaultMedicalAid?: string;
}

const BillingPrompt: React.FC<BillingPromptProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  patientName,
  defaultMedicalAid 
}) => {
  const [amount, setAmount] = useState<number>(850);
  const [paymentType, setPaymentType] = useState<'cash' | 'medical_aid' | 'outstanding'>('cash');
  const [medicalAidName, setMedicalAidName] = useState(defaultMedicalAid || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm({
        amount,
        type: paymentType,
        medicalAidName: paymentType === 'medical_aid' ? medicalAidName : undefined
      });
      onClose();
    } catch (error) {
      console.error('Billing failed:', error);
      alert('Failed to process billing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-black/5 flex items-center justify-between bg-[#F5F5F3]/50">
              <div>
                <h2 className="text-xl font-serif font-semibold">Finalize Billing</h2>
                <p className="text-xs text-gray-400 mt-1">Patient: {patientName}</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
              <div className="space-y-4">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#81C784]">Consultation Fee</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R</span>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-4 rounded-2xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-xl font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#81C784]">Payment Type</label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'cash', label: 'Cash Payment', icon: Banknote, color: 'text-green-500' },
                    { id: 'medical_aid', label: 'Medical Aid', icon: CreditCard, color: 'text-blue-500' },
                    { id: 'outstanding', label: 'Invoice Later', icon: Clock, color: 'text-orange-500' }
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setPaymentType(type.id as any)}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                        paymentType === type.id 
                          ? 'bg-[#81C784]/5 border-[#81C784] ring-1 ring-[#81C784]' 
                          : 'bg-white border-black/5 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full bg-white border border-black/5 flex items-center justify-center ${type.color}`}>
                        <type.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{type.label}</p>
                      </div>
                      {paymentType === type.id && (
                        <div className="w-6 h-6 rounded-full bg-[#81C784] flex items-center justify-center text-white">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {paymentType === 'medical_aid' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#81C784]">Medical Aid Name</label>
                  <input
                    type="text"
                    required
                    value={medicalAidName}
                    onChange={(e) => setMedicalAidName(e.target.value)}
                    placeholder="e.g. Discovery Health"
                    className="w-full px-4 py-3 rounded-xl border border-black/5 bg-[#F5F5F3] focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
                  />
                </motion.div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-4 rounded-2xl border border-black/5 text-gray-500 font-medium hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] bg-[#2D2D2D] text-white py-4 rounded-2xl font-medium hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-black/10"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                    <>
                      <Check className="w-5 h-5" />
                      Confirm Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BillingPrompt;
