import React from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

export type DateRangeType = 
  | 'today' 
  | 'this_week' 
  | 'this_month' 
  | 'last_month' 
  | 'last_3_months' 
  | 'last_6_months' 
  | 'this_year' 
  | 'last_year' 
  | 'last_5_years' 
  | 'custom';

interface HistoricalViewProps {
  selectedRange: DateRangeType;
  onRangeChange: (range: DateRangeType) => void;
  customRange?: { start: Date; end: Date };
  onCustomRangeChange?: (start: Date, end: Date) => void;
}

const HistoricalView: React.FC<HistoricalViewProps> = ({ selectedRange, onRangeChange }) => {
  const ranges: { value: DateRangeType; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'last_3_months', label: 'Last 3 Months' },
    { value: 'last_6_months', label: 'Last 6 Months' },
    { value: 'this_year', label: 'This Year' },
    { value: 'last_year', label: 'Last Year' },
    { value: 'last_5_years', label: 'Last 5 Years' },
    { value: 'custom', label: 'Custom Range' },
  ];

  return (
    <div className="flex items-center gap-4">
      <div className="relative group">
        <button className="flex items-center gap-3 px-4 py-2.5 bg-white border border-black/5 rounded-xl text-sm font-medium hover:bg-[#F5F5F3] transition-all shadow-sm">
          <Calendar className="w-4 h-4 text-[#81C784]" />
          <span>{ranges.find(r => r.value === selectedRange)?.label}</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>
        
        <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-black/5 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 py-2 overflow-hidden">
          {ranges.map((range) => (
            <button
              key={range.value}
              onClick={() => onRangeChange(range.value)}
              className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                selectedRange === range.value 
                  ? 'bg-[#81C784]/10 text-[#81C784] font-semibold' 
                  : 'text-gray-600 hover:bg-[#F5F5F3]'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HistoricalView;
