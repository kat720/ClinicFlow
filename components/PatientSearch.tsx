import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import { PatientData } from '../types';
import { Search, User, Loader2, X } from 'lucide-react';

interface PatientSearchProps {
  onSelect: (patient: PatientData) => void;
}

const PatientSearch: React.FC<PatientSearchProps> = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PatientData[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchPatients = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .ilike('full_name', `%${query}%`)
        .limit(5);

      if (data) {
        const mapped: PatientData[] = data.map(d => ({
          id: d.id,
          fullName: d.full_name,
          birthDate: d.birth_date,
          email: d.email || '',
          phone: d.phone || '',
          medicalAidName: d.medical_aid_name || '',
          medicalAidNumber: d.medical_aid_number || '',
          isPayingCash: d.is_paying_cash,
        }));
        setResults(mapped);
        setIsOpen(true);
      }
      setLoading(false);
    };

    const debounce = setTimeout(searchPatients, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patient by name..."
          className="w-full pl-11 pr-10 py-3 rounded-xl border border-black/5 bg-white focus:outline-none focus:ring-2 focus:ring-[#81C784]/20 transition-all text-sm"
        />
        {query && (
          <button 
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (results.length > 0 || loading) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-black/5 shadow-xl z-50 overflow-hidden">
          {loading ? (
            <div className="p-4 flex items-center justify-center text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : (
            <div className="py-2">
              {results.map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => {
                    onSelect(patient);
                    setIsOpen(false);
                    setQuery('');
                  }}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#F5F5F3] transition-colors text-left"
                >
                  <div className="w-8 h-8 bg-[#81C784]/10 rounded-full flex items-center justify-center text-[#81C784]">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{patient.fullName}</p>
                    <p className="text-[10px] text-gray-400">ID: {patient.id} • DOB: {patient.birthDate}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientSearch;
