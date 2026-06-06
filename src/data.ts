// @kind(util)
// @scope(core)
// @contract(in: none -> out: demo profiles + AI reply generator)

import { UserProfile } from './types';

export const DEMO_PROFILES: Record<string, UserProfile> = {
  guardia: {
    rut: '12.345.678-9',
    nombre: 'Juan Pablo Martínez',
    email: 'j.martinez@duoc.cl',
    role: 'guardia',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWpLLxKp0lhnFbZpgqG3NBLJQpCZaDY8aBbO0jUiaI_JcqIh5R_Xpc-hEfdQvLvmkBWTkq-1snL-Ui4J_-fXzw9m7F21SXLds96cXy-X-1MxJKM0qwmmEynwHsMDB2GpQaqVwFZzSc0-dtaY6UeIQJLRPtp6U4YrKmeovzVMmVZnO_bAnkQNxZgwvMWyANESJuweZ5ZSoTpA4pDhzTUrNFuD3HZAFFDZJZDGCyGYBOkMfXDqMh3JKpL4KST36YGsKzfXsxTpWshIk'
  },
  conductor: {
    rut: '18.987.654-3',
    nombre: 'Daniel Reyes',
    email: 'daniel.reyes.duoc@gmail.com',
    role: 'conductor',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCji0yx5NnkM5z_m_gRKzSV0usSkUKw21cCRiReNEK0FhWlJhMJUMfNmFUNY1ttoiwAymuBws07QD-ndW0Oy1ORc9_O7nSZebvI-EVUjmGxwLO54wzy7boib4gJPqrA6qBnbex9j046bVNuUVtzjAJvC-7LI2VilBv9F5UJ7Wte_42UuDqdXU0cUtRqGeaWkdcbeBKYBRQJ5j6mOayV_VnaSkwAviqJiLIZ1EZXbSC_ZBZ45gMvaRSymHR3-ZZHUgKjzC3D_0V_km4'
  },
  directivo: {
    rut: '15.432.109-8',
    nombre: 'Director Héctor Tapia',
    email: 'h.tapia@duoc.cl',
    role: 'directivo',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWpLLxKp0lhnFbZpgqG3NBLJQpCZaDY8aBbO0jUiaI_JcqIh5R_Xpc-hEfdQvLvmkBWTkq-1snL-Ui4J_-fXzw9m7F21SXLds96cXy-X-1MxJKM0qwmmEynwHsMDB2GpQaqVwFZzSc0-dtaY6UeIQJLRPtp6U4YrKmeovzVMmVZnO_bAnkQNxZgwvMWyANESJuweZ5ZSoTpA4pDhzTUrNFuD3HZAFFDZJZDGCyGYBOkMfXDqMh3JKpL4KST36YGsKzfXsxTpWshIk'
  },
  digitador: {
    rut: '11.222.333-4',
    nombre: 'Digitador María López',
    email: 'm.lopez@duoc.cl',
    role: 'digitador',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWpLLxKp0lhnFbZpgqG3NBLJQpCZaDY8aBbO0jUiaI_JcqIh5R_Xpc-hEfdQvLvmkBWTkq-1snL-Ui4J_-fXzw9m7F21SXLds96cXy-X-1MxJKM0qwmmEynwHsMDB2GpQaqVwFZzSc0-dtaY6UeIQJLRPtp6U4YrKmeovzVMmVZnO_bAnkQNxZgwvMWyANESJuweZ5ZSoTpA4pDhzTUrNFuD3HZAFFDZJZDGCyGYBOkMfXDqMh3JKpL4KST36YGsKzfXsxTpWshIk'
  }
};

export const generateSupportReply = (ticket: { usuarioNombre: string; mensaje: string }): string => {
  const lowerMsg = ticket.mensaje.toLowerCase();
  
  if (lowerMsg.includes('qr') || lowerMsg.includes('escaneo') || lowerMsg.includes('escanear')) {
    return `Hola ${ticket.usuarioNombre}, entiendo su problema con el código QR. He enviado una señal de restablecimiento al Tótem de Escaneo en el Sector A. Por favor intente nuevamente, o muestre su código en la caseta de guardia 082 para validación manual.`;
  }
  
  if (lowerMsg.includes('discapacitados') || lowerMsg.includes('cupos') || lowerMsg.includes('pmr')) {
    return `Estimada ${ticket.usuarioNombre}, actualmente disponemos de 3 cupos PMR (Discapacitados) disponibles en el Sector A, y 1 cupo disponible en el Sector B. Todos equipados con sensores activos.`;
  }

  if (lowerMsg.includes('bloqueando') || lowerMsg.includes('patente') || lowerMsg.includes('mal estacionado')) {
    return `Atendido ${ticket.usuarioNombre}. El equipo de patrullas se dirige al lugar con grúa interna de Duoc UC para inspeccionar la patente indicada y despejar la vía de inmediato.`;
  }

  return `Hola ${ticket.usuarioNombre}, recibimos tu reporte. Un guardia ha sido asignado a tu caso y te brindará asistencia en terreno a la brevedad. Gracias por informar.`;
};
