import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Plus, LogOut, Activity, 
  Calendar, Clock, UserPlus, Bell
} from 'lucide-react';
import Queue from './components/Queue';
import PatientSearch from './components/PatientSearch';
import RegisterPatient from './components/RegisterPatient';
import CheckInForm from './components/CheckInForm';
import DoctorsOnDuty from './components/DoctorsOnDuty';
import EditPatient from './components/EditPatient';
import { PatientData, Visit } from './types';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'queue' | 'register' | 'checkin'>('queue');
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [editingPatient, setEditingPatient] = useState<PatientData | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dbStatus, setDbStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { error } = await supabase.from('doctors').select('id').limit(1);
        if (error) throw error;
        setDbStatus('connected');
      } catch (err) {
        console.error('Supabase connection error:', err);
        setDbStatus('error');
      }
    };
    checkConnection();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const handlePatientSelect = (patient: PatientData) => {
    setSelectedPatient(patient);
    setActiveTab('checkin');
  };

  const handleRegisterSuccess = (patient: PatientData) => {
    console.log('Patient registered successfully:', patient);
    setSelectedPatient(patient);
    setActiveTab('checkin');
  };

  const handleCheckInSuccess = () => {
    setSelectedPatient(null);
    setActiveTab('queue');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#2D2D2D] flex flex-col">
      {/* Header */}
      <header className="bg-white border-bottom border-black/5 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#81C784] rounded-xl flex items-center justify-center text-white">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-serif font-semibold">Sand & Sage</h1>
            <div className="flex items-center gap-2">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Reception Dashboard</p>
              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[8px] font-bold uppercase tracking-tighter rounded border border-amber-200">
                Receptionist View
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                dbStatus === 'connected' ? 'bg-[#81C784]' : 
                dbStatus === 'error' ? 'bg-red-500' : 'bg-amber-400 animate-pulse'
              }`} />
              <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">
                {dbStatus === 'connected' ? 'Cloud Sync Active' : 
                 dbStatus === 'error' ? 'Connection Error' : 'Connecting...'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <Calendar className="w-4 h-4" />
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <div className="flex items-center gap-2 text-[#2D2D2D]">
              <Clock className="w-4 h-4" />
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 flex gap-8 max-w-[1600px] mx-auto w-full">
        {/* Left Column: Main Content */}
        <div className="flex-1 space-y-8 min-w-0">
          {/* Top Actions */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="w-full sm:w-96">
              <PatientSearch onSelect={handlePatientSelect} />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => setActiveTab('queue')}
                className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${activeTab === 'queue' ? 'bg-[#2D2D2D] text-white' : 'bg-white border border-black/5 text-gray-600 hover:bg-gray-50'}`}
              >
                <Users className="w-4 h-4" />
                Live Queue
              </button>
              <button 
                onClick={() => {
                  setSelectedPatient(null);
                  setActiveTab('register');
                }}
                className={`flex-1 sm:flex-none px-6 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${activeTab === 'register' ? 'bg-[#2D2D2D] text-white' : 'bg-white border border-black/5 text-gray-600 hover:bg-gray-50'}`}
              >
                <UserPlus className="w-4 h-4" />
                New Patient
              </button>
            </div>
          </div>

          {/* Dynamic Content Area */}
          <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden min-h-[600px]">
            <AnimatePresence mode="wait">
              {activeTab === 'queue' && (
                <motion.div
                  key="queue"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-6"
                >
                  <Queue onEditPatient={(p) => setEditingPatient(p)} />
                </motion.div>
              )}

              {activeTab === 'register' && (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-8 max-w-2xl mx-auto"
                >
                  <h2 className="text-2xl font-serif mb-6">Register New Patient</h2>
                  <RegisterPatient onSuccess={handleRegisterSuccess} onCancel={() => setActiveTab('queue')} />
                </motion.div>
              )}

              {activeTab === 'checkin' && selectedPatient && (
                <motion.div
                  key="checkin"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-8 max-w-2xl mx-auto"
                >
                  <div className="flex items-center gap-4 mb-8 p-4 bg-[#F5F5F3] rounded-2xl border border-black/5">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-black/5">
                      <Users className="w-6 h-6 text-[#81C784]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-lg">{selectedPatient.fullName}</h3>
                      <p className="text-xs text-gray-500">ID: {selectedPatient.id} • DOB: {selectedPatient.birthDate}</p>
                    </div>
                  </div>
                  <h2 className="text-2xl font-serif mb-6">Check-in Details</h2>
                  <CheckInForm 
                    patient={selectedPatient} 
                    onSuccess={handleCheckInSuccess} 
                    onCancel={() => {
                      setSelectedPatient(null);
                      setActiveTab('queue');
                    }} 
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Sidebar */}
        <aside className="w-80 hidden lg:block space-y-8">
          <DoctorsOnDuty />
          
          <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-medium">Quick Stats</h3>
              <Bell className="w-4 h-4 text-gray-300" />
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-[#F5F5F3] rounded-xl">
                <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Avg Wait</span>
                <span className="font-medium">14 mins</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-[#F5F5F3] rounded-xl">
                <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Today's Visits</span>
                <span className="font-medium">24</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {editingPatient && (
          <EditPatient 
            patient={editingPatient} 
            onClose={() => setEditingPatient(null)} 
            onUpdate={() => {
              setEditingPatient(null);
              // Queue will refresh via realtime
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
