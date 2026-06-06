// @kind(component)
// @scope(parking)
// @props(VehiclesViewProps)

import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { fetchVehiculos, registrarVehiculo, actualizarVehiculo, desactivarVehiculo } from '../lib/api';

interface VehiclesViewProps {
  currentUser: UserProfile;
}

export const VehiclesView: React.FC<VehiclesViewProps> = ({ currentUser }) => {
  const [vehiculos, setVehiculos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    patente: '',
    marca: '',
    modelo: '',
    color: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const data = await fetchVehiculos(currentUser.id);
      setVehiculos(data);
    } catch (err: any) {
      console.error(err);
      setError('Error al cargar vehículos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser.id) {
      loadVehicles();
    }
  }, [currentUser.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    
    try {
      if (editingId) {
        await actualizarVehiculo(editingId, form.patente, form.marca, form.modelo, form.color);
      } else {
        await registrarVehiculo(currentUser.id, form.patente, form.marca, form.modelo, form.color);
      }
      handleCloseModal();
      await loadVehicles();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al guardar el vehículo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (v: any) => {
    setForm({ patente: v.patente, marca: v.marca, modelo: v.modelo, color: v.color });
    setEditingId(v.id);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que deseas eliminar este vehículo?')) {
      try {
        await desactivarVehiculo(id);
        await loadVehicles();
      } catch (err: any) {
        console.error(err);
        alert('Error al eliminar el vehículo');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ patente: '', marca: '', modelo: '', color: '' });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-[#004481] mb-2 flex items-center gap-2">
          <span className="material-symbols-outlined">directions_car</span>
          Mis Vehículos Registrados
        </h2>
        <p className="text-sm text-slate-500 mb-6">Administra los vehículos asociados a tu perfil.</p>
        
        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm font-bold">Cargando vehículos...</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {vehiculos.map(v => (
              <div key={v.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 relative overflow-hidden group hover:border-[#004481]/30 transition-colors">
                <div className="absolute top-0 right-0 w-16 h-16 bg-[#004481]/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
                
                <div className="flex justify-between items-start mb-3">
                  <span className="bg-[#004481] text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">Activo</span>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(v)} className="text-slate-400 hover:text-[#004481] transition-colors" title="Editar">
                      <span className="material-symbols-outlined text-sm">edit</span>
                    </button>
                    <button onClick={() => handleDelete(v.id)} className="text-slate-400 hover:text-red-600 transition-colors" title="Eliminar">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
                
                <h3 className="font-mono text-xl font-extrabold text-slate-800 tracking-wider uppercase">{v.patente}</h3>
                <p className="text-sm font-semibold text-slate-600 mt-1 capitalize">{v.marca} {v.modelo}</p>
                <p className="text-xs text-slate-500 capitalize">Color: {v.color}</p>
              </div>
            ))}
            
            <button 
              onClick={() => setShowModal(true)}
              className="border-2 border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-slate-400 hover:text-[#004481] hover:border-[#004481] hover:bg-[#e0eaff]/30 transition-all min-h-[140px] cursor-pointer"
            >
              <span className="material-symbols-outlined text-3xl mb-2">add_circle</span>
              <span className="text-sm font-bold">Registrar Nuevo Vehículo</span>
            </button>
          </div>
        )}
      </div>

      {/* Modal Integration */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-4 relative animate-zoom-in">
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            
            <h3 className="font-hanken text-xl font-extrabold text-[#004481] border-b border-slate-100 pb-3">
              {editingId ? 'Editar Vehículo' : 'Nuevo Vehículo'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Patente</label>
                <input 
                  type="text" 
                  value={form.patente}
                  onChange={e => setForm({...form, patente: e.target.value})}
                  placeholder="Ej: AB-CD-12"
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 outline-none uppercase font-mono font-bold"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Marca</label>
                  <input 
                    type="text" 
                    value={form.marca}
                    onChange={e => setForm({...form, marca: e.target.value})}
                    placeholder="Ej: Suzuki"
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 outline-none capitalize"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Modelo</label>
                  <input 
                    type="text" 
                    value={form.modelo}
                    onChange={e => setForm({...form, modelo: e.target.value})}
                    placeholder="Ej: Swift"
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 outline-none capitalize"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Color</label>
                <input 
                  type="text" 
                  value={form.color}
                  onChange={e => setForm({...form, color: e.target.value})}
                  placeholder="Ej: Azul"
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#004481] focus:ring-1 outline-none capitalize"
                  required
                />
              </div>

              {error && <p className="text-xs text-red-600 font-bold bg-red-50 p-2 rounded">{error}</p>}

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold text-sm uppercase tracking-wide transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-2/3 bg-[#004481] hover:bg-[#003366] text-white py-3 rounded-xl font-bold text-sm uppercase tracking-wide disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Guardando...' : (editingId ? 'Actualizar' : 'Registrar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
