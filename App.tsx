import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';

// Screens
import Dashboard from './Dashboard'; // Acts as ReceptionDashboard
import FinancialDashboard from './components/FinancialDashboard';
import DoctorDashboard from './components/DoctorDashboard';
import Auth from './Auth'; // Acts as LoginPage
import LoadingScreen from './components/LoadingScreen';

import { Profile } from './types';

export default function App() {
  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    // Check for URL parameters to force a role (useful for previews)
    const params = new URLSearchParams(window.location.search);
    const forcedRole = params.get('role');
    if (forcedRole && ['accountant', 'receptionist', 'doctor'].includes(forcedRole)) {
      setIsDemo(true);
      setRole(forcedRole);
      setUser({ id: 'preview-id', name: `Preview ${forcedRole.charAt(0).toUpperCase() + forcedRole.slice(1)}` });
      setLoading(false);
      return;
    }

    // Step 1 — check if someone is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchRole(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Step 2 — listen for login / logout events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          fetchRole(session.user.id);
        } else {
          setUser(null);
          setRole(null);
          if (!isDemo) setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [isDemo]);

  // Step 3 — look up the role from the profiles table
  async function fetchRole(userId: string) {
    setLoading(true);
    try {
      // Get the user's email from the session first
      const { data: { session } } = await supabase.auth.getSession();
      const userEmail = session?.user?.email;

      // PRIORITY 1: Email-based hardcoding for system accounts
      if (userEmail === 'accountant@sagemedical.com' || userEmail === 'compmasters.software@gmail.com') {
        setUser({ id: userId, name: userEmail.split('@')[0] });
        setRole('accountant');
        setLoading(false);
        return;
      }
      
      if (userEmail === 'reception@sagemedical.com') {
        setUser({ id: userId, name: 'Reception' });
        setRole('receptionist');
        setLoading(false);
        return;
      }

      // PRIORITY 2: Database lookup for all other users
      const { data, error } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", userId)
        .single();

      if (error || !data) {
        console.warn("No database profile found, using default receptionist role.");
        setUser({ id: userId, name: userEmail?.split('@')[0] || "User" });
        setRole('receptionist');
      } else {
        setUser({ id: userId, name: data.full_name });
        setRole(data.role);
      }
    } catch (err) {
      console.error("Unexpected error fetching role:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleDemoLogin = (demoRole: 'receptionist' | 'accountant') => {
    setIsDemo(true);
    setUser({ id: 'demo-id', name: demoRole === 'accountant' ? 'Demo Accountant' : 'Demo Receptionist' });
    setRole(demoRole);
    setLoading(false);
  };

  // Step 4 — show the right screen based on role
  if (loading) return <LoadingScreen />;
  if (!user && !isDemo) return <Auth onLogin={() => {}} onDemoLogin={handleDemoLogin} />;

  if (role === "receptionist") return <Dashboard />;
  if (role === "accountant")   return <FinancialDashboard />;
  if (role === "doctor")       return <DoctorDashboard user={user!} />;

  // Fallback — role not recognised
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F5F3] p-8">
      <div className="max-w-md w-full bg-white p-12 rounded-[2.5rem] border border-black/5 shadow-sm text-center space-y-6">
        <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto">
          <span className="text-2xl">⚠️</span>
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Role Not Assigned</h2>
          <p className="text-sm text-gray-400">
            Your account does not have an assigned role. Please contact your administrator to set up your access.
          </p>
        </div>
        <button 
          onClick={() => supabase.auth.signOut()}
          className="w-full py-3 bg-[#2D2D2D] text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
