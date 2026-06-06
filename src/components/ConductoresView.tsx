// @kind(component)
// @scope(parking)

import React from 'react';

export const ConductoresView: React.FC = () => {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#004481] mb-1 flex items-center gap-2">
              <span className="material-symbols-outlined">group</span>
              Registro de Conductores
            </h2>
            <p className="text-sm text-slate-500">Padrón de estudiantes, docentes y administrativos.</p>
          </div>
          <button className="bg-[#004481] text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-[#003366] transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">person_add</span>
            Enrolar
          </button>
        </div>
        
        <div className="relative mb-6">
          <input 
            type="text" 
            placeholder="Buscar por nombre, RUT o patente..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-[#004481] focus:ring-2 focus:ring-[#004481]/20 transition-all"
          />
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-mono text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 border-b border-slate-200">Conductor</th>
                <th className="px-4 py-3 border-b border-slate-200">RUT</th>
                <th className="px-4 py-3 border-b border-slate-200">Rol</th>
                <th className="px-4 py-3 border-b border-slate-200 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-slate-800">Juan Pérez Silva</td>
                <td className="px-4 py-3 font-mono text-slate-600">19.234.567-8</td>
                <td className="px-4 py-3"><span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Estudiante</span></td>
                <td className="px-4 py-3 text-right">
                  <button className="text-slate-400 hover:text-[#004481]"><span className="material-symbols-outlined text-sm">edit</span></button>
                </td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-semibold text-slate-800">Ana Gómez Toro</td>
                <td className="px-4 py-3 font-mono text-slate-600">15.876.543-2</td>
                <td className="px-4 py-3"><span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Docente</span></td>
                <td className="px-4 py-3 text-right">
                  <button className="text-slate-400 hover:text-[#004481]"><span className="material-symbols-outlined text-sm">edit</span></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
