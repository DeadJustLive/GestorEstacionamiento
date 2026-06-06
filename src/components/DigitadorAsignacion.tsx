// @kind(component)
// @scope(parking)
// @props(Props)

import React, { useState, useEffect } from 'react';
import { asignarEspacio, fetchConductores } from '../lib/api';

interface Props {
  slots?: any[];
  onAssigned?: () => void;
}

export const DigitadorAsignacion: React.FC<Props> = ({ slots = [], onAssigned }) => {
  const [rut, setRut] = useState('');
  const [patente, setPatente] = useState('');
  const [espacioId, setEspacioId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [conductores, setConductores] = useState<any[]>([]);
  const [loadingConductores, setLoadingConductores] = useState(false);

  useEffect(() => {
    if (showModal && conductores.length === 0) {
      setLoadingConductores(true);
      fetchConductores().then(data => {
        setConductores(data);
        setLoadingConductores(false);
      }).catch(err => {
        console.error(err);
        setLoadingConductores(false);
      });
    }
  }, [showModal]);

  const selectConductor = (conductor: any, vehiculo: any) => {
    setRut(conductor.rut);
    if (vehiculo) setPatente(vehiculo.patente);
    setShowModal(false);
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rut || !patente) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const res = await asignarEspacio(rut, patente, espacioId);
      setResult(res);
      setRut('');
      setPatente('');
      setEspacioId('');
      if (onAssigned) onAssigned();
    } catch (err: any) {
      setError(err.message || 'Error al asignar espacio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-[#004481] mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined">assignment_add</span>
          Nueva Asignación de Espacio
        </h2>
        
        <form onSubmit={handleAssign} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">RUT Conductor</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={rut}
                  onChange={e => setRut(e.target.value)}
                  placeholder="Ej: 18.987.654-3"
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 focus:ring-[#004481] outline-none"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 rounded-xl font-bold flex items-center justify-center shrink-0 border border-slate-200"
                  title="Buscar Usuario"
                >
                  <span className="material-symbols-outlined text-lg">search</span>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Patente Vehículo</label>
              <input 
                type="text" 
                value={patente}
                onChange={e => setPatente(e.target.value)}
                placeholder="Ej: AB-CD-12"
                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 focus:ring-[#004481] outline-none"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Espacio de Estacionamiento</label>
            <select
              value={espacioId}
              onChange={e => setEspacioId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 focus:ring-[#004481] outline-none bg-white"
            >
              <option value="">-- Asignación Automática (Primer espacio libre) --</option>
              {slots.filter(s => s.estado === 'libre').map(s => (
                <option key={s.id} value={s.id}>
                  Espacio {s.id} (Sector {s.sector})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-400 mt-1">Si dejas esto en blanco, el sistema asignará automáticamente el primer espacio libre.</p>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#004481] hover:bg-[#003366] text-white py-3 rounded-xl font-bold text-sm uppercase tracking-wide disabled:opacity-50 transition-colors"
          >
            {loading ? 'Procesando...' : 'Asignar Espacio Disponible y QR'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-sm">
            <h3 className="font-bold text-green-800 mb-2">Asignación Exitosa</h3>
            <ul className="space-y-1 text-green-700">
              <li><strong>Sector:</strong> {result.sector}</li>
              <li><strong>Número:</strong> {result.numero}</li>
              <li><strong>Código Tarjeta:</strong> {result.codigo_tarjeta}</li>
            </ul>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-6 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative shadow-2xl flex flex-col max-h-[80vh]">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            <h3 className="text-xl font-bold text-[#004481] mb-4">Seleccionar Conductor</h3>
            
            <div className="overflow-y-auto pr-2 space-y-3 flex-1 no-scrollbar">
              {loadingConductores ? (
                <>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="p-4 border border-slate-100 rounded-xl bg-slate-50 animate-pulse flex flex-col gap-2">
                      <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                      <div className="h-8 bg-slate-200 rounded mt-2"></div>
                    </div>
                  ))}
                </>
              ) : conductores.length === 0 ? (
                <div className="text-center p-8 text-slate-500">
                  <span className="material-symbols-outlined text-4xl mb-2 opacity-50">person_off</span>
                  <p>No hay conductores registrados</p>
                </div>
              ) : (
                conductores.map(c => (
                  <div key={c.id} className="p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold text-slate-900">{c.nombre}</p>
                        <p className="text-xs text-slate-500 font-mono">{c.rut}</p>
                      </div>
                    </div>
                    {c.vehiculos && c.vehiculos.length > 0 ? (
                      <div className="space-y-2 mt-3">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Vehículos:</p>
                        {c.vehiculos.map((v: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => selectConductor(c, v)}
                            className="w-full flex items-center justify-between p-2 bg-white border border-slate-200 rounded-lg text-left hover:border-[#004481] hover:shadow-sm transition-all"
                          >
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-slate-400 text-sm">directions_car</span>
                              <span className="font-bold text-sm text-slate-700">{v.patente}</span>
                            </div>
                            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{v.marca} {v.modelo}</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <button
                        onClick={() => selectConductor(c, null)}
                        className="w-full mt-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded-lg transition-colors"
                      >
                        Seleccionar (Sin Vehículo)
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
