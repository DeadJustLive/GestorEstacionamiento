// @kind(component)
// @scope(parking)

import React from 'react';

export const TarjetasView: React.FC = () => {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-[#004481] mb-2 flex items-center gap-2">
          <span className="material-symbols-outlined">credit_card</span>
          Gestión de Tarjetas (QR)
        </h2>
        <p className="text-sm text-slate-500 mb-6">Administración del inventario físico de tarjetas y su estado.</p>
        
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <span className="material-symbols-outlined text-green-600 text-3xl mb-2">qr_code_2</span>
            <h3 className="text-2xl font-black text-green-700">45</h3>
            <p className="text-xs font-bold text-green-600 uppercase">Disponibles</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
            <span className="material-symbols-outlined text-amber-600 text-3xl mb-2">swap_horiz</span>
            <h3 className="text-2xl font-black text-amber-700">65</h3>
            <p className="text-xs font-bold text-amber-600 uppercase">En Uso / Activas</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
            <span className="material-symbols-outlined text-slate-400 text-3xl mb-2">inventory_2</span>
            <h3 className="text-2xl font-black text-slate-700">110</h3>
            <p className="text-xs font-bold text-slate-500 uppercase">Total Inventario</p>
          </div>
        </div>

        <div className="mt-8">
          <button className="w-full sm:w-auto bg-[#004481] text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md hover:bg-[#003366] transition-colors">
            + Añadir Lote de Tarjetas
          </button>
        </div>
      </div>
    </div>
  );
};
