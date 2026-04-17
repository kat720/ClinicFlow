
export enum KioskStep {
  START = 'START',
  ID_ENTRY = 'ID_ENTRY',
  VERIFY = 'VERIFY',
  ONBOARD_NAME = 'ONBOARD_NAME',
  ONBOARD_COVERAGE = 'ONBOARD_COVERAGE',
  ONBOARD_SAFETY = 'ONBOARD_SAFETY',
  DOCTOR_SELECT = 'DOCTOR_SELECT',
  REASON_SELECT = 'REASON_SELECT',
  SUCCESS = 'SUCCESS'
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photo: string;
  waitTime: string;
  isAvailable: boolean;
  onDuty?: boolean;
  email?: string;
}

export interface Visit {
  id: string;
  patient_id: string;
  patient_name: string;
  doctor_id: string | null;
  doctor_name: string | null;
  reason: string;
  status: 'waiting' | 'in-consultation' | 'done' | 'cancelled';
  checked_in_at: string;
}

export interface PatientData {
  id: string;
  fullName: string;
  birthDate: string;
  email?: string;
  phone?: string;
  medicalAidName: string;
  medicalAidNumber: string;
  isPayingCash: boolean;
  updated_at?: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: 'receptionist' | 'doctor' | 'accountant';
  doctor_id?: string;
}

export interface Payment {
  id: string;
  visit_id: string;
  patient_id: string;
  doctor_id: string;
  amount: number;
  payment_type: 'cash' | 'medical_aid' | 'outstanding';
  medical_aid_name?: string;
  paid_at?: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  visit_id: string;
  patient_id: string;
  doctor_id: string;
  invoice_number: string;
  line_items: any;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  due_date: string;
  paid_date?: string;
  created_at: string;
}
