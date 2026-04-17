import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, User, Activity, ChevronDown, ChevronUp, 
  Sparkles, Clock, ClipboardList, AlertTriangle, 
  ArrowRight, ShieldCheck, Heart, Check
} from 'lucide-react';
import { PatientData, Visit } from './types';

interface PatientCardProps {
  patient: PatientData;
  visits: Visit[];
  aiNote?: string;
  onConfirm: () => void;
  onUpdate: () => void;
}

const PatientCard: React.FC<PatientCardProps> = ({ patient, visits, aiNote, onConfirm, onUpdate }) => {
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);

  return (
    <div className="w-full max-w-2xl bg-white rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-50 overflow-hidden">
      {/* Header Profile Section */}
      <div className="p-8 md:p-10 border-b border-gray-50 bg-gradient-to-br from-white via-white to-[#F9F9F7] relative">
        <div className="absolute top-8 right-8 flex gap-2">
          <div className="px-2.5 py-0.5 bg-[#E8F5E9] text-[#81C784] rounded-full text-[8px] font-bold uppercase tracking-widest flex items-center gap-1.5">
            <ShieldCheck size={10} /> Verified
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
          <div className="relative shrink-0">
            <div className="w-20 h-20 bg-[#E8F5E9] text-[#81C784] rounded-[30px] flex items-center justify-center shadow-inner rotate-3">
              <User size={40} />
            </div>
          </div>
          <div className="space-y-3 text-left flex-1">
            <div className="space-y-0.5">
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-[0.2em]">Patient Record</span>
              <h2 className="text-3xl md:text-4xl font-serif text-[#2D2D2D] tracking-tight leading-tight">{patient.fullName}</h2>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-gray-500">
              <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                <ClipboardList size={14} className="text-[#81C784]" /> ID: {patient.id}
              </span>
              <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                <Calendar size={14} className="text-[#81C784]" /> {patient.birthDate ? new Date(patient.birthDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not provided'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Triage Section */}
      {aiNote && (
        <div className="px-8 md:px-10 py-6 bg-[#E8F5E9]/20 border-b border-[#E8F5E9]/40 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#81C784]" />
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-[#81C784] rounded-lg text-white shadow-md shadow-[#81C784]/10">
              <Sparkles size={14} />
            </div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#81C784]">Clinical Insights</h4>
          </div>
          <div className="relative">
            <p className="text-[#2D2D2D]/80 text-base leading-relaxed italic font-light text-left pl-3 border-l border-[#81C784]/20">
              "{aiNote}"
            </p>
          </div>
        </div>
      )}

      {/* Safety Alert (Clinical Flags) */}
      {(patient.allergies || patient.chronicMeds) && (
        <div className="px-8 md:px-10 py-6 bg-amber-50/40 border-b border-gray-50">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="flex items-center gap-3 flex-1">
              <div className="p-2 bg-amber-100 text-amber-600 rounded-xl shadow-sm">
                <AlertTriangle size={18} />
              </div>
              <div className="text-left space-y-0.5">
                <span className="font-bold text-amber-800 uppercase text-[8px] tracking-[0.1em] block">Allergies</span>
                <p className="text-amber-700/80 font-semibold text-xs leading-tight">
                  {patient.allergies || "None"}
                </p>
              </div>
            </div>
            <div className="w-px h-8 bg-amber-200/50 hidden sm:block" />
            <div className="flex items-center gap-3 flex-1">
              <div className="p-2 bg-blue-50 text-blue-500 rounded-xl shadow-sm">
                <Activity size={18} />
              </div>
              <div className="text-left space-y-0.5">
                <span className="font-bold text-blue-800 uppercase text-[8px] tracking-[0.1em] block">Chronic Meds</span>
                <p className="text-blue-700/80 font-semibold text-xs leading-tight">
                  {patient.chronicMeds || "None"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Collapsible */}
      <div className="border-b border-gray-50">
        <button 
          onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
          className="w-full px-8 md:px-10 py-6 flex items-center justify-between hover:bg-gray-50 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-gray-50 rounded-lg text-gray-400 group-hover:bg-[#E8F5E9] group-hover:text-[#81C784] transition-all">
              <Clock size={16} />
            </div>
            <div className="text-left">
              <span className="font-bold text-gray-700 text-base">Visit History</span>
              <p className="text-[10px] text-gray-400 font-medium">{visits.length} encounters</p>
            </div>
          </div>
          <div className={`p-1.5 rounded-full transition-all ${isHistoryExpanded ? 'bg-[#81C784] text-white rotate-180' : 'bg-gray-50 text-gray-400'}`}>
            <ChevronDown size={16} />
          </div>
        </button>
        
        <AnimatePresence>
          {isHistoryExpanded && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-gray-50/30"
            >
              <div className="px-8 md:px-10 py-6 space-y-4 max-h-[250px] overflow-y-auto no-scrollbar">
                {visits.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400 text-sm italic">No history found.</p>
                  </div>
                ) : (
                  visits.map((visit) => (
                    <motion.div 
                      key={visit.id} 
                      className="bg-white p-4 rounded-[20px] border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between gap-4"
                    >
                      <div className="space-y-1 text-left">
                        <p className="text-base font-bold text-[#2D2D2D]">{visit.reason}</p>
                        <p className="text-[11px] text-gray-400 font-medium">
                          Seen by: <span className="text-[#81C784] font-bold">{visit.doctor_name || 'GP'}</span>
                        </p>
                      </div>
                      <div className="text-right flex flex-col justify-center shrink-0">
                        <span className="text-[11px] font-bold text-gray-800">
                          {new Date(visit.checked_in_at).toLocaleDateString()}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Actions */}
      <div className="p-8 md:p-10 bg-white flex flex-col sm:flex-row gap-4">
        <button 
          onClick={onConfirm}
          className="flex-[2] py-5 bg-[#81C784] text-white rounded-[25px] font-bold text-lg shadow-xl shadow-[#81C784]/15 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          Confirm Details <Check size={20} />
        </button>
        <button 
          onClick={onUpdate}
          className="flex-1 py-5 bg-white text-gray-500 border-2 border-gray-100 rounded-[25px] font-bold text-base hover:bg-gray-50 transition-all active:scale-95"
        >
          Update Profile
        </button>
      </div>
    </div>
  );
};

export default PatientCard;