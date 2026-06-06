// @kind(component)
// @scope(parking)
// @limit(simulated, no real camera)

import React, { useState } from 'react';

export const ScannerView: React.FC = () => {
  const [scanning, setScanning] = useState(true);

  return (
    <div className="p-6 max-w-md mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center">
        <h2 className="text-xl font-bold text-[#004481] mb-6 flex items-center justify-center gap-2">
          <span className="material-symbols-outlined">qr_code_scanner</span>
          Escáner de Acceso
        </h2>
        
        <div className="relative w-64 h-64 mx-auto bg-slate-900 rounded-3xl overflow-hidden shadow-inner border-4 border-slate-800 flex items-center justify-center mb-6">
          {scanning ? (
            <>
              <div className="absolute inset-0 bg-blue-500/10 animate-pulse"></div>
              <div className="w-full h-1 bg-green-400 absolute top-0 animate-[scan_2s_ease-in-out_infinite] shadow-[0_0_10px_#4ade80]"></div>
              <span className="material-symbols-outlined text-slate-600 text-6xl">videocam</span>
              
              {/* Corner markers */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-white rounded-tl-lg"></div>
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-white rounded-tr-lg"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-white rounded-bl-lg"></div>
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-white rounded-br-lg"></div>
            </>
          ) : (
            <div className="text-green-500 flex flex-col items-center">
              <span className="material-symbols-outlined text-6xl mb-2">check_circle</span>
              <span className="font-bold">QR Validado</span>
            </div>
          )}
        </div>

        <button 
          onClick={() => setScanning(!scanning)}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2 rounded-full text-sm font-bold transition-colors"
        >
          {scanning ? 'Detener Escáner' : 'Escanear Nuevamente'}
        </button>

        <style>{`
          @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
          }
        `}</style>
      </div>
    </div>
  );
};
