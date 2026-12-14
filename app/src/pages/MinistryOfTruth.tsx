import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const MinistryOfTruth = () => {
  const navigate = useNavigate();
  const [lines, setLines] = useState<string[]>([]);
  const [showActions, setShowActions] = useState(false);

  useEffect(() => {
    const sequence = [
      "ERROR 404",
      "USUARIO NO AUTORIZADO.",
      "...",
      "¿Buscar la verdad, delegado?",
      "La verdad aquí es la que nosotros escribimos.",
      "Acceso denegado al registro solicitado."
    ];

    let delay = 300;
    sequence.forEach((line) => {
      setTimeout(() => {
        setLines(prev => [...prev, line]);
      }, delay);
      delay += 800;
    });

    // Show action buttons after animation completes
    setTimeout(() => {
      setShowActions(true);
    }, delay + 500);

    // Cleanup on unmount
    return () => {
      setShowActions(false);
    };
  }, []);

  const handleGoHome = () => navigate('/');
  const handleGoBack = () => navigate(-1);

  return (
    <div className="min-h-screen fixed inset-0 z-[99999] bg-[#0a0f0a] text-green-500 font-mono flex flex-col items-center justify-center p-8 overflow-hidden">
      {/* Scanline Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.5)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] pointer-events-none opacity-80 z-10" />
      <div className="absolute inset-x-0 h-4 bg-green-500/10 z-20 animate-scan pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)] pointer-events-none z-10" />

      <div className="relative z-30 max-w-2xl w-full pl-4 md:pl-10">
        <h1 className="sr-only">Error 404 — Página no encontrada</h1>
        <div className="w-12 h-12 border-2 border-green-500 rounded-full flex items-center justify-center mb-12 animate-pulse mx-auto opacity-50">
          <div className="w-6 h-6 bg-green-500 rounded-full"></div>
        </div>

        <div className="space-y-4">
          {lines.map((line, i) => (
            <p key={i} className="text-xl md:text-3xl shadow-[0_0_10px_rgba(34,197,94,0.2)] tracking-widest uppercase">
              <span className="opacity-50 mr-4">{'>'}</span> {line}
            </p>
          ))}

          {showActions && (
            <div className="mt-8 flex flex-col sm:flex-row gap-4 animate-fade-in">
              <button
                onClick={handleGoHome}
                className="px-6 py-3 bg-green-500/20 border border-green-500 text-green-500 font-mono text-sm uppercase tracking-wider hover:bg-green-500 hover:text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f0a]"
              >
                Regresar al Inicio
              </button>
              <button
                onClick={handleGoBack}
                className="px-6 py-3 bg-transparent border border-green-500/50 text-green-500 font-mono text-sm uppercase tracking-wider hover:bg-green-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f0a]"
              >
                Volver Atrás
              </button>
            </div>
          )}

          {!showActions && (
            <p className="animate-blink text-3xl mt-4">_</p>
          )}
        </div>

        {/* Footer attribution */}
        <div className="mt-16 text-[10px] text-green-900 uppercase tracking-[0.3em] opacity-50">
          <p>MINISTERIO DE LA VERDAD · PAVIMUN I Edición · Marzo 2026</p>
          <p className="mt-1">Creador por Samuel Agreda (@fotagreda)</p>
        </div>
      </div>
    </div>
  );
};

export default MinistryOfTruth;