
import React from 'react';
import { Key, Shield, Info } from 'lucide-react';

interface ApiKeyScreenProps {
  onSuccess: () => void;
}

const ApiKeyScreen: React.FC<ApiKeyScreenProps> = ({ onSuccess }) => {
  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      onSuccess();
    } catch (error) {
      console.error("Error opening key selector", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-600/10 blur-[100px] rounded-full"></div>
        
        <div className="inline-flex items-center justify-center w-20 h-20 bg-zinc-800 rounded-2xl mb-8 border border-zinc-700">
          <Shield className="text-red-600 w-10 h-10" />
        </div>
        
        <h2 className="text-4xl font-black text-white mb-4 uppercase italic tracking-tighter">
          FORJA <span className="text-red-600">3D</span>
        </h2>
        
        <p className="text-zinc-400 mb-6 text-sm">
          Bienvenido al renderizador de escudos Hardcore. 
          <br/><br/>
          Selecciona tu clave de acceso para comenzar.
        </p>

        <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-4 mb-8 flex items-start gap-3 text-left">
          <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-red-200/70 font-medium leading-relaxed">
            <strong className="text-red-400 uppercase">Nota sobre Cuota:</strong> Las claves gratuitas tienen límites estrictos (aprox. 2 imágenes por minuto). Si recibes un error 429, simplemente espera 60 segundos.
          </p>
        </div>

        <div className="mb-6">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-zinc-500 hover:text-red-500 underline font-black uppercase tracking-widest transition-colors"
          >
            Configuración de Facturación
          </a>
        </div>
        
        <button
          onClick={handleSelectKey}
          className="w-full bg-white hover:bg-zinc-200 text-black font-black py-5 px-6 rounded-2xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm mb-4"
        >
          <Key className="w-5 h-5" />
          Activar Motor de Forja
        </button>

        <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-[0.2em]">
          Usa tu propia API Key para acceso sin límites
        </p>
      </div>
    </div>
  );
};

export default ApiKeyScreen;
