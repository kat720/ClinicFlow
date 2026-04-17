import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertCircle, Send, Clock } from 'lucide-react';

interface PaymentBreakdownProps {
  data: { name: string; value: number; color: string }[];
  outstandingInvoices: any[];
}

const PaymentBreakdown: React.FC<PaymentBreakdownProps> = ({ data, outstandingInvoices }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(amount);
  };

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 bg-white p-8 rounded-3xl border border-black/5 space-y-8">
        <div>
          <h3 className="text-xl font-serif font-semibold">Payment Split</h3>
          <p className="text-xs text-gray-400 mt-1">Revenue by payment method</p>
        </div>

        <div className="h-[250px] w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={8}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total</p>
            <p className="text-lg font-serif font-bold text-[#2D2D2D]">{formatCurrency(total)}</p>
          </div>
        </div>

        <div className="space-y-3">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 rounded-2xl bg-[#F5F5F3]/50">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs font-semibold text-gray-600">{item.name}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#2D2D2D]">{formatCurrency(item.value)}</p>
                <p className="text-[10px] text-gray-400 font-bold">{((item.value / total) * 100).toFixed(1)}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-black/5 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-serif font-semibold">Outstanding Invoices</h3>
            <p className="text-xs text-gray-400 mt-1">Unpaid consultations requiring attention</p>
          </div>
          <div className="px-4 py-2 bg-orange-50 text-orange-600 rounded-xl border border-orange-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">{outstandingInvoices.length} Pending</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/5">
                <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Patient</th>
                <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Amount</th>
                <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Due Date</th>
                <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400">Overdue</th>
                <th className="py-4 px-4 text-[10px] uppercase tracking-widest font-semibold text-gray-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {outstandingInvoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 italic text-sm">No outstanding invoices</td>
                </tr>
              ) : (
                outstandingInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-black/5 hover:bg-[#F5F5F3]/50 transition-colors group">
                    <td className="py-4 px-4">
                      <p className="text-sm font-semibold text-[#2D2D2D]">{invoice.patient_name}</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider">Inv: {invoice.invoice_number}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm font-bold text-[#2D2D2D]">{formatCurrency(invoice.total)}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        {new Date(invoice.due_date).toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 bg-red-50 text-red-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-red-100">
                        {Math.floor((new Date().getTime() - new Date(invoice.due_date).getTime()) / (1000 * 3600 * 24))} Days
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button className="p-2 bg-[#F5F5F3] hover:bg-[#2D2D2D] hover:text-white rounded-xl transition-all text-gray-400">
                        <Send className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentBreakdown;
