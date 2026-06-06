// @kind(service)
// @scope(parking)
// @contract(in: user input / supabase data -> out: typed domain objects)

import { supabase } from './supabase';
import type { ParkingSlot, UserProfile, SupportTicket, ActivityLog } from '../types';

export async function loginByRut(rut: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.rpc('buscar_usuario', { p_rut: rut });
  if (error || !data) return null;
  return {
    id: data.id,
    rut: data.rut,
    nombre: data.nombre,
    email: data.email,
    role: data.rol,
    avatar: data.avatar_url || 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWpLLxKp0lhnFbZpgqG3NBLJQpCZaDY8aBbO0jUiaI_JcqIh5R_Xpc-hEfdQvLvmkBWTkq-1snL-Ui4J_-fXzw9m7F21SXLds96cXy-X-1MxJKM0qwmmEynwHsMDB2GpQaqVwFZzSc0-dtaY6UeIQJLRPtp6U4YrKmeovzVMmVZnO_bAnkQNxZgwvMWyANESJuweZ5ZSoTpA4pDhzTUrNFuD3HZAFFDZJZDGCyGYBOkMfXDqMh3JKpL4KST36YGsKzfXsxTpWshIk'
  };
}

export async function fetchEspacios(): Promise<ParkingSlot[]> {
  const { data, error } = await supabase.rpc('obtener_espacios');
  if (error) throw error;
  const rows: any[] = Array.isArray(data) ? data : (data ? [data] : []);
  return rows.flatMap((row: any) => {
    if (!row || !row.codigo) return [];
    const match = row.codigo?.match(/^([A-Z]+)-(\d+)$/);
    return {
      id: row.codigo,
      sector: match?.[1] || 'A',
      numero: match ? parseInt(match[2], 10) : 0,
      estado: row.estado || 'libre',
      ocupante: row.conductor_nombre ? {
        nombre: row.conductor_nombre,
        rut: row.conductor_rut || '',
        patente: row.vehiculo_patente || '',
        marca: row.vehiculo_marca || '',
        modelo: row.vehiculo_modelo || '',
        color: row.vehiculo_color || '',
        entrada: row.hora_ingreso || new Date().toISOString()
      } : undefined
    };
  });
}

export async function fetchTickets(): Promise<SupportTicket[]> {
  const { data, error } = await supabase.rpc('obtener_tickets');
  if (error) throw error;
  return (data || []).map((t: any) => ({
    id: t.id,
    usuarioNombre: t.usuario_nombre,
    usuarioRut: t.usuario_rut,
    tipo: t.tipo,
    estado: t.estado,
    mensaje: t.mensaje,
    haceTiempo: timeAgo(t.created_at),
    created_at: t.created_at,
    respuestas: []
  }));
}

export async function fetchLogs(): Promise<ActivityLog[]> {
  const { data, error } = await supabase.rpc('obtener_actividad_reciente');
  if (error) throw error;
  const rows: any[] = Array.isArray(data) ? data : (data ? [data] : []);
  
  return rows.map((r: any) => {
    const diffMs = Date.now() - new Date(r.timestamp).getTime();
    const mins = Math.floor(diffMs / 60000);
    return {
      id: r.id,
      tipo: r.tipo,
      titulo: r.titulo,
      detalle: r.detalle,
      haceMinutos: mins < 0 ? 0 : mins,
      timestamp: r.timestamp
    };
  });
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Ahora';
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  return `Hace ${hours} h`;
}

export async function asignarEspacio(rut: string, patente: string, espacioId?: string) {
  const { data, error } = await supabase.rpc('asignar_espacio', {
    p_rut: rut,
    p_patente: patente,
    p_espacio_codigo: espacioId || null
  });
  if (error) throw error;
  if (data && data.exito === false) throw new Error(data.error);
  return data;
}

export async function liberarEspacio(espacioId: string) {
  const { error } = await supabase.rpc('forzar_liberar_espacio', {
    p_espacio_codigo: espacioId
  });
  if (error) throw error;
}

export async function abrirTicket(mensaje: string, tipo: string, usuarioId: string) {
  const { error } = await supabase.rpc('abrir_ticket', {
    p_mensaje: mensaje,
    p_tipo: tipo,
    p_usuario_id: usuarioId
  });
  if (error) throw error;
}

export async function cerrarTicket(ticketId: string) {
  const { error } = await supabase.rpc('cerrar_ticket', {
    p_ticket_id: ticketId
  });
  if (error) throw error;
}
export async function registrarVehiculo(usuarioId: string, patente: string, marca: string, modelo: string, color: string) {
  const { data, error } = await supabase.rpc('registrar_vehiculo_rpc', {
    p_usuario_id: usuarioId,
    p_patente: patente,
    p_marca: marca,
    p_modelo: modelo,
    p_color: color
  });
  if (error) throw error;
  return data;
}

export async function fetchVehiculos(usuarioId: string) {
  const { data, error } = await supabase.rpc('obtener_vehiculos', {
    p_usuario_id: usuarioId
  });
  if (error) throw error;
  return Array.isArray(data) ? data : (data ? [data] : []);
}

export async function actualizarVehiculo(id: string, patente: string, marca: string, modelo: string, color: string) {
  const { data, error } = await supabase.rpc('actualizar_vehiculo_rpc', {
    p_id: id,
    p_patente: patente,
    p_marca: marca,
    p_modelo: modelo,
    p_color: color
  });
  if (error) throw error;
  return data;
}

export async function desactivarVehiculo(id: string) {
  const { error } = await supabase.rpc('desactivar_vehiculo_rpc', {
    p_id: id
  });
  if (error) throw error;
}

export async function forzarEstadoEspacio(espacioId: string, nuevoEstado: string) {
  const { error } = await supabase
    .from('espacios')
    .update({ estado: nuevoEstado })
    .eq('id', espacioId);
  if (error) throw error;
}

export async function fetchConductores() {
  const { data, error } = await supabase.rpc('obtener_conductores');

  if (error) throw error;
  
  // Return the parsed JSONB array
  return Array.isArray(data) ? data : (data ? [data] : []);
}
