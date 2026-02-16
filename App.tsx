
import React, { useState, useEffect } from 'react';
import { Upload, Shield, Zap, RefreshCw, Download, Trash2, AlertTriangle, Clock } from 'lucide-react';
import { AppState, GenerationResult } from './types';
import { generateHardcoreShield } from './services/geminiService';
import ApiKeyScreen from './components/ApiKeyScreen';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loadingMsg, setLoadingMsg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [extraPrompt, setExtraPrompt] = useState<string>('');

  const loadingMessages = [
    "Fundiendo acero...",
    "Forjando texturas...",
    "Iluminando escena...",
    "Afilando bordes...",
    "Renderizando detalles..."
  ];

  useEffect(() => {
    const checkKey = async () => {
      try {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (hasKey) setAppState(AppState.IDLE);
      } catch (e) {
        setAppState(AppState.SETUP);
      }
    };
    checkKey();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Sube una imagen (PNG/JPG).");
        return;
      }
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onload = (event) => {
        setOriginalImage(event.target?.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!originalImage) return;
    setAppState(AppState.PROCESSING);
    setError(null);
    
    let msgIdx = 0;
    const interval = setInterval(() => {
      setLoadingMsg(loadingMessages[msgIdx % loadingMessages.length]);
      msgIdx++;
    }, 2500);

    try {
      const generatedUrl = await generateHardcoreShield(originalImage, mimeType, extraPrompt);
      if (generatedUrl) {
        setResult({
          imageUrl: generatedUrl,
          originalUrl: originalImage,
          timestamp: Date.now()
        });
        setAppState(AppState.RESULT);
      } else {
        throw new Error("No se pudo procesar la imagen.");
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "";
      
      if (errMsg.includes("Requested entity was not found")) {
        setError("La clave API seleccionada no es válida o no tiene facturación activa. Reintenta la selección.");
        setAppState(AppState.SETUP);
      } else if (errMsg.includes("429") || errMsg.includes("quota") || errMsg.includes("RESOURCE_EXHAUSTED")) {
        setError("¡CUOTA AGOTADA! El servidor está saturado o alcanzaste tu límite gratuito. Por favor, espera 60 segundos y vuelve a intentar.");
        setAppState(AppState.IDLE);
      } else {
        setError("Error en la forja: " + (errMsg || "Revisa tu conexión."));
        setAppState(AppState.IDLE);
      }
    } finally {
      clearInterval(interval);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setResult(null);
    setAppState(AppState.IDLE);
    setError(null);
  };

  if (appState === AppState.SETUP) {
    return <ApiKeyScreen onSuccess={() => setAppState(AppState.IDLE)} />;
  }

  return (
    <div className="min-h-screen bg-black text-zinc-200">
      <header className="border-b border-zinc-900 bg-black/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="text-red-600 w-6 h-6" />
            <h1 className="text-xl font-black uppercase italic tracking-tighter">HARDCORE<span className="text-red-600">RENDER</span></h1>
          </div>
          <button 
            onClick={() => window.aistudio.openSelectKey()}
            className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 hover:text-white transition-colors"
          >
            Configurar API
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 md:p-12">
        {appState === AppState.IDLE && (
          <div className="space-y-12 animate-in fade-in duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-6xl md:text-8xl font-black text-white uppercase italic tracking-tighter leading-none">
                METAL <span className="text-red-600">3D</span>
              </h2>
              <p className="text-zinc-500 font-medium">Sube tu escudo y crea un render espectacular.</p>
            </div>

            {error && (
              <div className="max-w-xl mx-auto bg-red-950/30 border border-red-900 p-6 rounded-2xl flex items-start gap-4 text-red-400 shadow-[0_0_30px_rgba(153,27,27,0.2)]">
                {error.includes("CUOTA") ? <Clock className="w-6 h-6 flex-shrink-0 animate-pulse" /> : <AlertTriangle className="w-6 h-6 flex-shrink-0" />}
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase tracking-widest">Atención en la forja</p>
                  <p className="text-sm font-bold leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {!originalImage ? (
              <label className="block w-full aspect-video border-2 border-dashed border-zinc-800 hover:border-red-600 rounded-[2rem] bg-zinc-900/10 transition-all cursor-pointer group">
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="h-full flex flex-col items-center justify-center space-y-4">
                  <Upload className="w-12 h-12 text-zinc-700 group-hover:text-red-600 transition-colors" />
                  <span className="text-xl font-black text-zinc-600 uppercase tracking-tighter italic">Cargar Boceto</span>
                </div>
              </label>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative aspect-square bg-zinc-900 rounded-[2rem] border border-zinc-800 overflow-hidden shadow-2xl">
                  <img src={originalImage} className="w-full h-full object-contain p-8" alt="Preview" />
                  <button onClick={() => setOriginalImage(null)} className="absolute top-4 right-4 bg-zinc-800/80 p-2 rounded-full hover:bg-red-600 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex flex-col justify-center space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-zinc-500 tracking-widest ml-1">Notas de Estilo</label>
                    <textarea 
                      value={extraPrompt}
                      onChange={(e) => setExtraPrompt(e.target.value)}
                      placeholder="Ej: Metal oxidado, púas cromadas, neón azul..."
                      className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-white focus:ring-2 focus:ring-red-600 outline-none resize-none transition-all"
                    />
                  </div>
                  <button 
                    onClick={processImage}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-6 rounded-2xl uppercase tracking-widest text-xl flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-2xl shadow-red-900/20"
                  >
                    <Zap className="w-6 h-6 fill-current" />
                    FORJAR RENDER
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {appState === AppState.PROCESSING && (
          <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-12 animate-in zoom-in-95 duration-500">
            <div className="w-32 h-32 relative">
              <div className="absolute inset-0 border-8 border-zinc-900 rounded-full"></div>
              <div className="absolute inset-0 border-t-8 border-red-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Shield className="w-10 h-10 text-red-600 animate-pulse" />
              </div>
            </div>
            <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter animate-pulse">{loadingMsg}</h2>
          </div>
        )}

        {appState === AppState.RESULT && result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-12 duration-1000">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-6">
              <h2 className="text-5xl font-black text-white uppercase italic tracking-tighter leading-none">RENDER <span className="text-red-600">FINAL</span></h2>
              <div className="flex gap-4">
                <button onClick={reset} className="p-4 bg-zinc-900 rounded-2xl hover:bg-zinc-800 transition-colors">
                  <RefreshCw className="w-6 h-6" />
                </button>
                <a href={result.imageUrl} download={`shield-${result.timestamp}.png`} className="px-8 bg-red-600 text-white font-black rounded-2xl flex items-center gap-3 hover:bg-red-700 transition-colors shadow-xl shadow-red-900/30 uppercase tracking-widest text-sm">
                  <Download className="w-5 h-5" /> Guardar
                </a>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-zinc-900/20 rounded-[2rem] border border-zinc-900 overflow-hidden aspect-square flex items-center justify-center grayscale opacity-30">
                <img src={result.originalUrl} className="max-w-full max-h-full object-contain p-12" alt="Original" />
              </div>
              <div className="bg-black rounded-[2.5rem] border-4 border-red-600 overflow-hidden shadow-[0_0_50px_rgba(220,38,38,0.2)] aspect-square relative group">
                <img src={result.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Render" />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
