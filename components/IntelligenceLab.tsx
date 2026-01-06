import React, { useState } from 'react';
import { generateImage, editImage, analyzeImage } from '../services/geminiService';
import { Barcode, renderContrastedTitle } from './EditorialUtils';

type LabMode = 'generate' | 'edit' | 'analyze';

const IntelligenceLab: React.FC = () => {
  const [mode, setMode] = useState<LabMode>('generate');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<{ data: string; type: string } | null>(null);

  const ratios = ['1:1', '3:4', '4:3', '9:16', '16:9'];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage({
        data: (reader.result as string).split(',')[1],
        type: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const runTask = async () => {
    if (!prompt && mode !== 'analyze') return;
    setIsProcessing(true);
    setResultImage(null);
    setAnalysisText(null);

    try {
      if (mode === 'generate') {
        // Ensure user has selected a key before generating images with Gemini 2.5/3 Pro models
        if (!(await (window as any).aistudio?.hasSelectedApiKey())) {
          await (window as any).aistudio?.openSelectKey();
        }
        const img = await generateImage(prompt, aspectRatio);
        setResultImage(img);
      } else if (mode === 'edit') {
        if (!uploadedImage) throw new Error("Upload an image first.");
        const img = await editImage(uploadedImage.data, uploadedImage.type, prompt);
        setResultImage(img);
      } else if (mode === 'analyze') {
        if (!uploadedImage) throw new Error("Upload an image first.");
        const analysis = await analyzeImage(uploadedImage.data, uploadedImage.type, prompt);
        setAnalysisText(analysis);
      }
    } catch (err) {
      console.error(err);
      alert("Intelligence node error. Check credentials or input.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full h-full bg-obsidian flex flex-col lg:grid lg:grid-cols-12 animate-in fade-in duration-1000 overflow-hidden text-left">
      <div className="lg:col-span-5 border-r border-white/5 flex flex-col h-full overflow-hidden bg-obsidian relative">
        <div className="absolute top-8 left-8 z-20 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#D4AF37] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Uplink / Creative Lab</span>
        </div>

        <div className="flex-grow p-12 lg:p-16 space-y-12 flex flex-col justify-center">
           <div className="space-y-8">
              <div className="flex gap-2">
                {(['generate', 'edit', 'analyze'] as LabMode[]).map(m => (
                  <button 
                    key={m} 
                    onClick={() => { setMode(m); setResultImage(null); setAnalysisText(null); }}
                    className={`px-4 py-2 font-heading font-black text-[9px] uppercase tracking-widest border transition-all ${mode === m ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 'text-white/40 border-white/10 hover:border-white'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                 <h3 className="text-3xl font-serif font-black italic text-white uppercase tracking-tighter">
                   {mode === 'generate' ? 'Vector Synthesis' : mode === 'edit' ? 'Neural Modification' : 'Forensic Vision'}
                 </h3>
                 <p className="text-white/40 font-heading font-light text-sm italic">
                   {mode === 'generate' ? 'Generate high-fidelity assets using Pro-Image intelligence.' : mode === 'edit' ? 'Modify existing telemetry using Flash-Neural nodes.' : 'Deep analysis of site imagery using Pro-Vision thinking.'}
                 </p>
              </div>

              <div className="space-y-6">
                {mode !== 'generate' && (
                  <div className="space-y-2">
                    <label className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/30">Target Asset Uplink</label>
                    <label className="block w-full py-8 border-2 border-dashed border-white/10 bg-white/[0.02] flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                      <span className="font-heading font-black text-[10px] uppercase tracking-widest opacity-40">{uploadedImage ? 'Frame Loaded' : 'Upload Frame'}</span>
                    </label>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/30">Directive Buffer</label>
                  <textarea 
                    className="w-full h-32 bg-obsidian border border-white/10 p-4 font-serif italic text-white text-lg outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/10"
                    placeholder={mode === 'generate' ? "A luxury minimalist villa in the Accra ridge at sunset..." : mode === 'edit' ? "Remove the building on the left and add palm trees..." : "Analyze construction progress and identify structural risks..."}
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                  />
                </div>

                {mode === 'generate' && (
                  <div className="space-y-2">
                    <label className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/30">Aspect Vector</label>
                    <div className="flex flex-wrap gap-2">
                      {ratios.map(r => (
                        <button key={r} onClick={() => setAspectRatio(r)} className={`px-3 py-1 text-[8px] font-mono border ${aspectRatio === r ? 'bg-white text-black border-white' : 'text-white/40 border-white/10'}`}>{r}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={runTask}
                disabled={isProcessing}
                className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] transition-all shadow-2xl disabled:opacity-20"
              >
                {isProcessing ? 'Synchronizing Matrices...' : 'Execute Protocol →'}
              </button>
           </div>
        </div>

        <div className="p-8 bg-obsidian border-t border-white/5 flex items-center justify-between">
           <Barcode className="opacity-20" />
           <span className="font-mono text-[9px] text-white/20 uppercase tracking-widest">Lab_Terminal_v2.5</span>
        </div>
      </div>

      <div className="lg:col-span-7 h-full overflow-y-auto invisible-scrollbar bg-stone-deep heritage-grain p-12 lg:p-20 relative group">
         <div className="max-w-4xl mx-auto space-y-12">
            <div className="space-y-4">
               <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-[0.5em] font-black italic">Intelligence Output / Visualization</span>
               <h2 className="text-4xl lg:text-6xl font-serif font-black italic tracking-tighter leading-none text-white">The Digital <span className="text-[#D4AF37]">Synthesis.</span></h2>
            </div>

            <div className="relative min-h-[400px] bg-obsidian border border-white/5 flex items-center justify-center overflow-hidden">
               <div className="scan-line opacity-10 pointer-events-none" />
               {isProcessing ? (
                 <div className="flex flex-col items-center gap-6 animate-pulse">
                    <div className="w-16 h-16 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-white/40">Synthesizing_Pixels...</span>
                 </div>
               ) : resultImage ? (
                 <img src={resultImage} className="w-full h-full object-contain animate-in fade-in duration-1000 group-hover:scale-105 transition-all duration-[2000ms]" alt="Generated" />
               ) : analysisText ? (
                 <div className="p-12 font-serif italic text-2xl text-white/70 leading-relaxed animate-in slide-in-from-bottom-4 duration-700">
                    "{analysisText}"
                 </div>
               ) : (
                 <div className="text-center opacity-10 space-y-4">
                    <span className="text-7xl block">🌌</span>
                    <span className="font-mono text-[9px] uppercase tracking-[1em]">Awaiting_Protocol</span>
                 </div>
               )}
            </div>

            {resultImage && (
              <div className="flex justify-end">
                 <a href={resultImage} download="asase-intel-export.png" className="text-[10px] font-mono uppercase text-[#D4AF37] hover:underline">Download Intelligence Export ↓</a>
              </div>
            )}
         </div>
         <div className="absolute inset-0 pointer-events-none z-0 opacity-5 heritage-grain" />
      </div>
    </div>
  );
};

export default IntelligenceLab;