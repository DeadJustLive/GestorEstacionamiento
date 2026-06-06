// @kind(component)
// @scope(parking)

import React from 'react';

export const HistoryView: React.FC = () => {
  const historyData = [
    { id: 1, date: 'Hoy, 08:30', action: 'Ingreso', spot: 'A12', duration: '4h 15m' },
    { id: 2, date: 'Ayer, 09:00', action: 'Ingreso', spot: 'B05', duration: '6h 30m' },
    { id: 3, date: '03 Jun, 14:20', action: 'Ingreso', spot: 'L08', duration: '2h 10m' },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-[#004481] mb-2 flex items-center gap-2">
          <span className="material-symbols-outlined">history</span>
          Historial de Uso
        </h2>
        <p className="text-sm text-slate-500 mb-6">Registro de tus ingresos y salidas en Sede Maipú.</p>
        
        <div className="space-y-3">
          {historyData.map(record => (
            <div key={record.id} className="flex justify-between items-center p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#e0eaff] text-[#004481] flex items-center justify-center">
                  <span className="material-symbols-outlined text-sm">login</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{record.date}</p>
                  <p className="text-xs text-slate-500">Espacio Asignado: <span className="font-mono font-bold text-slate-700">{record.spot}</span></p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500 uppercase">Estadía</p>
                <p className="text-sm font-bold text-[#004481]">{record.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
