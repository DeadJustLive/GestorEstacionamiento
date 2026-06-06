// @kind(page)
// @contract(in: user auth + role -> out: role-specific dashboard)
// @scope(core)
// @compose(LoginView, GuardDashboard, TicketsView, DigitadorAsignacion, VehiclesView, HistoryView, TarjetasView, ConductoresView, ScannerView, DriverDashboard, MapView)
// @limit(monolithic, needs refactor into hooks)

import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, ParkingSlot, ActivityLog, SupportTicket } from './types';
import { DEMO_PROFILES } from './data';
import { supabase } from './lib/supabase';
import { fetchEspacios, fetchTickets, fetchLogs, loginByRut, liberarEspacio, asignarEspacio, abrirTicket, cerrarTicket, forzarEstadoEspacio } from './lib/api';
import { LoginView } from './components/LoginView';
import { GuardDashboard } from './components/GuardDashboard';
import { TicketsView } from './components/TicketsView';
import { DigitadorAsignacion } from './components/DigitadorAsignacion';
import { VehiclesView } from './components/VehiclesView';
import { HistoryView } from './components/HistoryView';
import { TarjetasView } from './components/TarjetasView';
import { ConductoresView } from './components/ConductoresView';
import { ScannerView } from './components/ScannerView';
import { DriverDashboard } from './components/DriverDashboard';
import { MapView } from './components/MapView';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('inicio');
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [globalNotif, setGlobalNotif] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const slotsRef = useRef(slots);
  slotsRef.current = slots;
  const ticketsRef = useRef(tickets);
  ticketsRef.current = tickets;

  const reloadEspacios = async () => {
    try {
      const data = await fetchEspacios();
      setSlots(data);
    } catch (e) {
      console.error('Error reloading espacios:', e);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [espacios, fetchedTickets, fetchedLogs] = await Promise.all([
          fetchEspacios(),
          fetchTickets(),
          fetchLogs()
        ]);
        setSlots(espacios);
        setTickets(fetchedTickets);
        setLogs(fetchedLogs);
      } catch (e) {
        console.error('Error loading from Supabase:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    // Setup Realtime Subscription
    const channel = supabase.channel('realtime-db')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'espacios' },
        () => {
          reloadEspacios();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'asignaciones' },
        () => {
          fetchLogs().then(setLogs).catch(console.error);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const triggerNotification = (msg: string) => {
    setGlobalNotif(msg);
    setTimeout(() => setGlobalNotif(null), 4000);
  };

  const handleUpdateDatabase = (
    newSlots: ParkingSlot[],
    newLogs: ActivityLog[],
    newTickets: SupportTicket[]
  ) => {
    const prevSlots = slotsRef.current;
    const prevTickets = ticketsRef.current;

    for (const next of newSlots) {
      const prev = prevSlots.find(s => s.id === next.id);
      if (!prev || prev.estado !== next.estado) {
        if (next.estado === 'libre') {
          liberarEspacio(next.id).catch(console.error);
        } else {
          // El guardia u otro rol con acceso fuerza el estado (ej: mantenimiento, reservado, ocupado sin datos)
          forzarEstadoEspacio(next.id, next.estado).catch(console.error);
        }
      }
    }

    if (newTickets.length > prevTickets.length) {
      for (const t of newTickets) {
        if (!prevTickets.find(pt => pt.id === t.id)) {
          abrirTicket(t.mensaje, t.tipo, currentUser?.id || '').catch(console.error);
        }
      }
    }

    for (const pt of prevTickets) {
      if (pt.estado !== 'cerrado') {
        const nt = newTickets.find(t => t.id === pt.id);
        if (nt && nt.estado === 'cerrado') {
          cerrarTicket(pt.id).catch(console.error);
        }
      }
    }

    setSlots(newSlots);
    setTickets(newTickets);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('inicio');
  };

  const handleLogin = async (rut: string, useDemo: boolean, demoRole?: string) => {
    if (useDemo && demoRole) {
      const profile = DEMO_PROFILES[demoRole];
      setCurrentUser(profile);
      triggerNotification(`Sesión iniciada como ${profile.nombre} (${profile.role.toUpperCase()})`);
      return;
    }
    const profile = await loginByRut(rut);
    if (profile) {
      setCurrentUser(profile);
      triggerNotification(`Sesión iniciada como ${profile.nombre} (${profile.role.toUpperCase()})`);
    } else {
      setCurrentUser(DEMO_PROFILES.conductor);
      triggerNotification('Sesión iniciada en modo local (Conductor)');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#004481] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-slate-500 font-semibold">Conectando con Supabase...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLogin} />;
  }

  const isConductor = currentUser.role === 'conductor';
  const isGuardia = currentUser.role === 'guardia';
  const isDirectivo = currentUser.role === 'directivo';

  const totalSlots = slots.length;
  const occupiedCount = slots.filter(s => s.estado === 'ocupado').length;
  const freeCount = slots.filter(s => s.estado === 'libre' || s.estado === 'discapacitado').length;
  const occupiedPct = Math.round((occupiedCount / totalSlots) * 100);
  const reservadoCount = slots.filter(s => s.estado === 'reservado').length;
  const maintenanceCount = slots.filter(s => s.estado === 'mantenimiento').length;

  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {globalNotif && (
        <div className="fixed top-20 right-6 left-6 md:left-auto md:w-96 z-50 bg-slate-900 border border-slate-800 text-white p-4 rounded-xl shadow-xl flex items-center justify-between gap-3 animate-slide-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-amber-500">notifications_active</span>
            <p className="text-xs font-semibold leading-snug">{globalNotif}</p>
          </div>
          <button onClick={() => setGlobalNotif(null)} className="text-slate-400 hover:text-white cursor-pointer select-none">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      <header className="w-full sticky top-0 z-40 bg-white border-b border-slate-200 flex justify-between items-center px-6 py-3.5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#004481] rounded-lg flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-white text-xl font-extrabold" style={{ fontVariationSettings: "'FILL' 1, 'wght' 600" }}>
              local_parking
            </span>
          </div>
          <div>
            <span className="font-hanken text-base font-black text-[#004481] tracking-tight block">Sede Maipú</span>
            <span className="text-[9px] -mt-0.5 block px-1.5 py-0.2 bg-[#e0eaff] border border-blue-200 text-[#004481] uppercase font-mono font-bold rounded w-max">
              Vista: {currentUser.role}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => triggerNotification('Sede Maipú: Datos sincronizados con Supabase en tiempo real.')}
            className="hover:bg-slate-100 rounded-full p-2 transition-colors relative active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-slate-500">notifications</span>
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#004481] rounded-full border border-white animate-pulse"></span>
          </button>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="font-sans text-xs font-semibold text-slate-800 leading-tight">
                {currentUser.nombre}
              </span>
              <span className="font-mono text-[9px] text-[#004481] font-bold">
                Duoc Sede Maipú
              </span>
            </div>
            
            <img 
              alt="Avatar" 
              className="w-10 h-10 rounded-full border border-slate-200 object-cover shadow-sm bg-slate-100"
              src={currentUser.avatar}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative">
        
        {/* Floating Desktop Nav Pill */}
        <nav className="hidden md:flex justify-center mt-6 mb-2 mx-auto z-40 sticky top-24 w-max">
          <div className="bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-slate-200 rounded-full flex items-center p-1.5 gap-1">
            {(() => {
              const items = [];
              if (isConductor) {
                items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
                items.push({ id: 'vehiculos', icon: 'directions_car', label: 'Mis Vehículos' });
                items.push({ id: 'historial', icon: 'history', label: 'Historial' });
                items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Tickets' });
              } else if (isGuardia) {
                items.push({ id: 'inicio', icon: 'home', label: 'Dashboard' });
                items.push({ id: 'escaner', icon: 'qr_code_scanner', label: 'Escáner QR' });
                items.push({ id: 'mapa', icon: 'map', label: 'Mapa SVG' });
                items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Bandeja Tickets' });
              } else if (isDirectivo) {
                items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
                items.push({ id: 'mapa', icon: 'map', label: 'Mapa General' });
                items.push({ id: 'director', icon: 'analytics', label: 'Análisis Directivo' });
                items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Tickets Globales' });
              } else if (currentUser.role === 'digitador') {
                items.push({ id: 'inicio', icon: 'home', label: 'Panel Principal' });
                items.push({ id: 'asignacion', icon: 'assignment_add', label: 'Asignar Espacio' });
                items.push({ id: 'tarjetas', icon: 'credit_card', label: 'Gestión Tarjetas' });
                items.push({ id: 'conductores', icon: 'group', label: 'Registro Conductores' });
              }
              
              return items.map(item => (
                <button 
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase transition-all duration-300 active:scale-[0.95] cursor-pointer select-none ${activeTab === item.id ? 'bg-[#004481] text-white shadow-md shadow-[#004481]/20 scale-105' : 'text-slate-500 hover:text-[#004481] hover:bg-slate-100'}`}
                >
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: activeTab === item.id ? "'FILL' 1" : "'FILL' 0" }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ));
            })()}
            
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase transition-all duration-300 hover:bg-rose-50 text-rose-600 active:scale-[0.95] cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              <span className="hidden lg:inline">Salir</span>
            </button>
          </div>
        </nav>

        <div className="flex-grow pt-2">
          {activeTab === 'inicio' && (
            <>
              {isConductor && <DriverDashboard slots={slots} onNavigate={setActiveTab} />}
              {isGuardia && (
                <GuardDashboard 
                  slots={slots} 
                  logs={logs} 
                  tickets={tickets} 
                  onNavigate={setActiveTab} 
                  onUpdateState={handleUpdateDatabase}
                  currentUser={currentUser}
                />
              )}
              {isDirectivo && (
                <div className="p-6 max-w-5xl mx-auto space-y-6">
                  <div className="flex justify-between items-center border-b border-[#c4c6d0] pb-4">
                    <div>
                      <h2 className="font-hanken text-3xl font-extrabold text-[#004481]">Consola Directiva</h2>
                      <p className="text-stone-500 text-sm">Resumen global e indicadores de Sede Maipú</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-between">
                      <span className="text-[10px] text-stone-500 font-mono tracking-wider font-extrabold uppercase">Ocupación Total</span>
                      <div className="font-hanken text-primary text-4xl font-extrabold mt-1">{occupiedPct}%</div>
                      <div className="w-full bg-[#f6f3f2] h-1.5 rounded-full overflow-hidden mt-2">
                        <div className="bg-[#004481] h-full" style={{ width: `${occupiedPct}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                      <span className="text-[10px] text-stone-500 font-mono tracking-wider font-extrabold uppercase">Libres</span>
                      <div className="font-hanken text-green-600 text-4xl font-extrabold mt-1">{freeCount}</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                      <span className="text-[10px] text-stone-500 font-mono tracking-wider font-extrabold uppercase">Reservados Docentes</span>
                      <div className="font-hanken text-amber-550 text-amber-500 text-4xl font-extrabold mt-1">{reservadoCount}</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                      <span className="text-[10px] text-stone-500 font-mono tracking-wider font-extrabold uppercase">Fuera Servicio</span>
                      <div className="font-hanken text-[#EAB308] text-4xl font-extrabold mt-1">{maintenanceCount}</div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
                    <h3 className="font-hanken font-extrabold text-stone-900 mb-4 flex items-center gap-1.5 uppercase tracking-wider text-xs">
                      <span className="material-symbols-outlined text-[#004481] text-base">receipt_long</span>
                      Bitácora de Auditoría en terreno
                    </h3>
                    <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
                      {logs.length === 0 ? (
                        <p className="text-stone-400 text-xs italic py-4 text-center">No hay actividad registrada aún</p>
                      ) : (
                        logs.map(log => (
                          <div key={log.id} className="py-3 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-bold text-stone-800">{log.titulo}</span>
                              <p className="text-stone-500">{log.detalle}</p>
                            </div>
                            <span className="font-mono text-stone-400 font-medium">Hace {log.haceMinutos} mins</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'mapa' && (
            <MapView 
              slots={slots} 
              logs={logs} 
              tickets={tickets} 
              onUpdateState={handleUpdateDatabase} 
            />
          )}

          {activeTab === 'tickets' && (
            <TicketsView 
              slots={slots} 
              logs={logs} 
              tickets={tickets} 
              onUpdateState={handleUpdateDatabase} 
              currentUser={currentUser}
            />
          )}

          {activeTab === 'director' && (
            <div className="p-6 max-w-5xl mx-auto space-y-6">
              <div className="flex justify-between items-center border-b border-[#c4c6d0] pb-4">
                <div>
                  <h2 className="font-hanken text-3xl font-extrabold text-[#004481]">Análisis Técnico Directivo</h2>
                  <p className="text-stone-500 text-sm">Reportes históricos del comportamiento de rotación</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[11px] text-[#44474e] uppercase font-bold tracking-wider">
                    Curva de Ocupación diaria (Últimos 30 días)
                  </span>
                  <span className="text-xs bg-amber-100 text-amber-900 border border-amber-200 font-bold px-3 py-1 rounded-full animate-pulse">
                    MÁXIMO HISTÓRICO: {occupiedPct}%
                  </span>
                </div>

                <div className="w-full bg-[#f6f3f2] p-4 rounded-xl flex items-center justify-center">
                  <svg className="w-full h-48" viewBox="0 0 500 150">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#004481" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#004481" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    
                    <line x1="10" y1="20" x2="490" y2="20" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3,3" />
                    <line x1="10" y1="60" x2="490" y2="60" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3,3" />
                    <line x1="10" y1="100" x2="490" y2="100" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3,3" />
                    <line x1="10" y1="130" x2="490" y2="130" stroke="#D1D5DB" strokeWidth="1.5" />

                    <path 
                      d="M 10 130 C 50 110, 80 50, 110 50 C 140 50, 170 90, 200 80 C 230 70, 260 30, 290 25 C 320 20, 350 40, 380 45 C 410 50, 440 100, 490 105 L 490 130 Z" 
                      fill="url(#chartGrad)" 
                    />
                    <path 
                      d="M 10 130 C 50 110, 80 50, 110 50 C 140 50, 170 90, 200 80 C 230 70, 260 30, 290 25 C 320 20, 350 40, 380 45 C 410 50, 440 100, 490 105" 
                      fill="none" 
                      stroke="#004481" 
                      strokeWidth="3.5" 
                    />
                    <circle cx="290" cy="25" r="5" fill="#FFD700" stroke="#004481" strokeWidth="2.5" />
                    <text x="290" y="15" fill="#004481" fontSize="10" fontWeight="bold" textAnchor="middle">{occupiedPct}% (Actual)</text>
                  </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-stone-200">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#004481] mb-3">Tasa de Rotación horaria</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between items-center py-1">
                      <span className="font-semibold text-stone-600">08:00 - 10:00 (Fácil ingreso)</span>
                      <span className="bg-green-100 text-green-800 font-extrabold px-2 py-0.5 rounded">Baja</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="font-semibold text-stone-600">11:00 - 14:00 (Pico Docente)</span>
                      <span className="bg-red-100 text-red-800 font-extrabold px-2 py-0.5 rounded">Muy Alta</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="font-semibold text-stone-600">14:00 - 17:00 (Rotación media)</span>
                      <span className="bg-blue-100 text-blue-800 font-extrabold px-2 py-0.5 rounded">Media</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-stone-200 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#004481] mb-1">Alertas Automáticas Activas</h4>
                    <p className="text-[11px] text-stone-500">Reglas configuradas de negocio de Sede Maipú</p>
                  </div>
                  
                  <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-lg p-3 text-xs flex items-center gap-2 mt-3 font-medium">
                    <span className="material-symbols-outlined text-stone-700">warning</span>
                    <span>Capacidad crítica registrada en Sector C con más de 1 hora al 95%.</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'asignacion' && currentUser.role === 'digitador' && <DigitadorAsignacion slots={slots} onAssigned={reloadEspacios} />}
          {activeTab === 'vehiculos' && currentUser.role === 'conductor' && <VehiclesView currentUser={currentUser} />}
          {activeTab === 'historial' && currentUser.role === 'conductor' && <HistoryView />}
          {activeTab === 'tarjetas' && currentUser.role === 'digitador' && <TarjetasView />}
          {activeTab === 'conductores' && currentUser.role === 'digitador' && <ConductoresView />}
          {activeTab === 'escaner' && currentUser.role === 'guardia' && <ScannerView />}

          {activeTab === 'perfil' && (
            <div className="p-6 max-w-md mx-auto space-y-6">
              <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-md flex flex-col items-center p-6 text-center space-y-4">
                <img 
                  src={currentUser.avatar} 
                  alt="avatar" 
                  className="w-24 h-24 rounded-full border-4 border-[#004481]/10 object-cover shadow bg-[#f1edec]"
                />
                
                <div>
                  <h2 className="font-hanken text-2xl font-extrabold text-[#004481]">{currentUser.nombre}</h2>
                  <p className="text-stone-500 text-sm font-semibold capitalize bg-stone-100 py-0.5 px-3 rounded-full inline-block mt-1">
                    {currentUser.role} del sistema
                  </p>
                </div>

                <div className="w-full pt-4 border-t border-stone-100 text-left text-xs space-y-2 font-medium text-stone-600">
                  <div className="flex justify-between">
                    <span>RUT:</span>
                    <span className="font-mono font-bold text-stone-800">{currentUser.rut}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Correo Institucional:</span>
                    <span className="font-bold text-stone-800 text-right truncate max-w-[200px]">{currentUser.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sede Registrada:</span>
                    <span className="font-bold text-stone-850">Duoc UC Maipú</span>
                  </div>
                </div>

                <button 
                  onClick={handleLogout}
                  className="w-full bg-[#004481] hover:bg-[#003362] text-white py-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-transform"
                >
                  <span className="material-symbols-outlined text-sm">logout</span>
                  <span>Cerrar Sesión</span>
                </button>
              </div>

            </div>
          )}
        </div>

      </main>

      <div className="fixed bottom-20 left-4 z-40 bg-stone-900 border border-stone-800 p-3 rounded-xl shadow-2xl space-y-2 max-w-[320px] text-white">
        <p className="text-[10px] uppercase font-mono font-black text-amber-500 tracking-wider text-center">Cambio de Rol en Caliente:</p>
        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => {
              setCurrentUser(DEMO_PROFILES.conductor);
              setActiveTab('inicio');
              triggerNotification('Consola: Rol cambiado a Conductor');
            }}
            className={`py-1.5 px-1 rounded text-[10px] font-bold text-center cursor-pointer transition-colors ${currentUser.role === 'conductor' ? 'bg-[#004481] text-white' : 'bg-stone-800 text-stone-300 hover:bg-stone-750'}`}
          >
            Conductor
          </button>
          <button
            onClick={() => {
              setCurrentUser(DEMO_PROFILES.guardia);
              setActiveTab('inicio');
              triggerNotification('Consola: Rol cambiado a Guardia');
            }}
            className={`py-1.5 px-1 rounded text-[10px] font-bold text-center cursor-pointer transition-colors ${currentUser.role === 'guardia' ? 'bg-[#004481] text-white' : 'bg-stone-800 text-stone-300 hover:bg-stone-750'}`}
          >
            Guardia
          </button>
          <button
            onClick={() => {
              setCurrentUser(DEMO_PROFILES.digitador);
              setActiveTab('inicio');
              triggerNotification('Consola: Rol cambiado a Digitador');
            }}
            className={`py-1.5 px-1 rounded text-[10px] font-bold text-center cursor-pointer transition-colors ${currentUser.role === 'digitador' ? 'bg-[#004481] text-white' : 'bg-stone-800 text-stone-300 hover:bg-stone-750'}`}
          >
            Digitador
          </button>
          <button
            onClick={() => {
              setCurrentUser(DEMO_PROFILES.directivo);
              setActiveTab('inicio');
              triggerNotification('Consola: Rol cambiado a Directivo');
            }}
            className={`py-1.5 px-1 rounded text-[10px] font-bold text-center cursor-pointer transition-colors ${currentUser.role === 'directivo' ? 'bg-[#004481] text-white' : 'bg-stone-800 text-stone-300 hover:bg-stone-750'}`}
          >
            Directivo
          </button>
        </div>
      </div>

      <nav className="md:hidden fixed bottom-4 left-4 right-4 z-50 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl flex justify-around items-center py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.125)]">
        {(() => {
          const items = [];
          if (isConductor) {
            items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
            items.push({ id: 'vehiculos', icon: 'directions_car', label: 'Vehículos' });
            items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Tickets' });
            items.push({ id: 'perfil', icon: 'person', label: 'Perfil' });
          } else if (isGuardia) {
            items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
            items.push({ id: 'escaner', icon: 'qr_code_scanner', label: 'Escáner' });
            items.push({ id: 'mapa', icon: 'map', label: 'Mapa' });
            items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Tickets' });
          } else if (isDirectivo) {
            items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
            items.push({ id: 'mapa', icon: 'map', label: 'Mapa' });
            items.push({ id: 'director', icon: 'analytics', label: 'Análisis' });
            items.push({ id: 'tickets', icon: 'confirmation_number', label: 'Tickets' });
          } else if (currentUser.role === 'digitador') {
            items.push({ id: 'inicio', icon: 'home', label: 'Inicio' });
            items.push({ id: 'asignacion', icon: 'assignment_add', label: 'Asignar' });
            items.push({ id: 'conductores', icon: 'group', label: 'Registros' });
            items.push({ id: 'perfil', icon: 'person', label: 'Perfil' });
          }
          
          return items.map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center px-5 py-3 rounded-full transition-all duration-300 active:scale-90 cursor-pointer select-none ${activeTab === item.id ? 'text-white bg-[#004481] shadow-lg shadow-[#004481]/30 scale-110' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'}`}
            >
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: activeTab === item.id ? "'FILL' 1" : "'FILL' 0" }}>{item.icon}</span>
            </button>
          ));
        })()}
      </nav>

    </div>
  );
}
