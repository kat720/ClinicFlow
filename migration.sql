-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  birth_date DATE,
  email TEXT,
  phone TEXT,
  medical_aid_name TEXT,
  medical_aid_number TEXT,
  is_paying_cash BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- To update an existing table, run these commands in Supabase SQL Editor:
-- ALTER TABLE patients DROP COLUMN IF EXISTS allergies;
-- ALTER TABLE patients DROP COLUMN IF EXISTS chronic_meds;
-- ALTER TABLE patients ADD COLUMN IF NOT EXISTS email TEXT;
-- ALTER TABLE patients ADD COLUMN IF NOT EXISTS phone TEXT;

-- Create doctors table
CREATE TABLE IF NOT EXISTS doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  specialty TEXT,
  is_on_duty BOOLEAN DEFAULT false
);

-- Create visits table
CREATE TABLE IF NOT EXISTS visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id TEXT REFERENCES patients(id),
  patient_name TEXT,
  doctor_id UUID REFERENCES doctors(id),
  doctor_name TEXT,
  reason TEXT,
  status TEXT DEFAULT 'waiting',
  checked_in_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Realtime for visits
ALTER PUBLICATION supabase_realtime ADD TABLE visits;

-- Seed doctors
INSERT INTO doctors (full_name, email, specialty, is_on_duty)
VALUES 
  ('Dr. Aris Thorne', 'aris.thorne@sagemedical.com', 'General Practitioner', true),
  ('Dr. Sarah Jenkins', 'sarah.jenkins@sagemedical.com', 'Cardiologist', true),
  ('Dr. Michael Vane', 'michael.vane@sagemedical.com', 'Pediatrician', true)
ON CONFLICT (email) DO NOTHING;

-- RLS Policies
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  role TEXT CHECK (role IN ('receptionist', 'doctor', 'accountant')),
  doctor_id UUID REFERENCES doctors(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visit_id UUID REFERENCES visits(id),
  patient_id TEXT REFERENCES patients(id),
  doctor_id UUID REFERENCES doctors(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_type TEXT CHECK (payment_type IN ('cash', 'medical_aid', 'outstanding')),
  medical_aid_name TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visit_id UUID REFERENCES visits(id),
  patient_id TEXT REFERENCES patients(id),
  doctor_id UUID REFERENCES doctors(id),
  invoice_number TEXT UNIQUE,
  line_items JSONB,
  subtotal NUMERIC(10,2),
  tax NUMERIC(10,2) DEFAULT 0,
  total NUMERIC(10,2),
  status TEXT CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  due_date DATE,
  paid_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Payments Policies
CREATE POLICY "Accountants have full access to payments" ON payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'accountant'
    )
  );

CREATE POLICY "Receptionists can insert payments" ON payments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'receptionist'
    )
  );

-- Invoices Policies
CREATE POLICY "Accountants have full access to invoices" ON invoices
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'accountant'
    )
  );

-- Update existing policies to restrict accountants
-- We need to check if these policies already exist and modify them if necessary.
-- For now, I'll add policies that allow accountants to SELECT but not modify.

CREATE POLICY "Accountants can view patients" ON patients
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'accountant'
    )
  );

CREATE POLICY "Accountants can view visits" ON visits
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'accountant'
    )
  );

-- Ensure receptionists can still manage patients and visits (already in migration.sql but let's make it explicit with roles)
DROP POLICY IF EXISTS "Receptionists can manage patients" ON patients;
CREATE POLICY "Receptionists can manage patients" ON patients
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'receptionist'
    )
  );

DROP POLICY IF EXISTS "Receptionists can manage visits" ON visits;
CREATE POLICY "Receptionists can manage visits" ON visits
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.role = 'receptionist'
    )
  );
