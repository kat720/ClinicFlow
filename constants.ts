
import { Doctor } from './types';

// Aligned with the provided SQL Seed IDs
export const DOCTORS: Doctor[] = [
  {
    id: 'dr-aris',
    name: 'Dr. Aris Thorne',
    specialty: 'General Practitioner',
    photo: 'https://picsum.photos/seed/doctor1/200/200',
    waitTime: 'Ready Now',
    isAvailable: true
  },
  {
    id: 'dr-sarah',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Cardiologist',
    photo: 'https://picsum.photos/seed/doctor3/200/200',
    waitTime: '25 min wait',
    isAvailable: true
  },
  {
    id: 'dr-michael',
    name: 'Dr. Michael Vane',
    specialty: 'Pediatrician',
    photo: 'https://picsum.photos/seed/doctor2/200/200',
    waitTime: '10 min wait',
    isAvailable: true
  }
];

export const REASONS = [
  { icon: '🤒', label: 'Consultation' },
  { icon: '📋', label: 'Check-up' },
  { icon: '💊', label: 'Prescription Refill' }
];

export const COLORS = {
  sand: '#F5F5F3',
  sage: '#81C784',
  sageLight: '#E8F5E9',
  sageDark: '#66BB6A',
  charcoal: '#2D2D2D'
};

export const WEBHOOK_URL = 'https://comp223.app.n8n.cloud/webhook/f2245192-113b-4be8-9695-4d16469e906a';

export const SUPABASE_URL = 'https://ennyvhvproshpyrytqcc.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVubnl2aHZwcm9zaHB5cnl0cWNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyNzA1MjUsImV4cCI6MjA4Njg0NjUyNX0.Hjj6KRwgqYd-yP_CBugGa5hHTJi8M-YxxM4CGr28XDw';
