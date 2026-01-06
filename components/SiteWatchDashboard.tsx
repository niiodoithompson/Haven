import React, { useState } from 'react';
import { SiteWatchLog } from '../types';
import { runSiteWatchAnalysis } from '../services/geminiService';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, ScrollPrompt, MagazineFooter } from './EditorialUtils';

const SiteWatchDashboard: React.FC<{ footerProps?: { onNavigate: (idx: number) => void; slideCount: number } }> = ({ footerProps }) => {
  const [logs, setLogs] = useState<SiteWatchLog[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [claim, setClaim] = useState('');
  const [currentLogIdx, setCurrentLogIdx] = useState(0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      try {
        const log = await runSiteWatchAnalysis(base64Data, claim || "General progress update.");
        setLogs(prev => [log, ...prev]);
        setCurrentLogIdx(0);
        setClaim('');
      } catch (err) {
        console.error("Site analysis failed", err);
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const activeLog = logs[currentLogIdx];
  // Fix: Defined missing editorialTag variable used in the component's render output.
  const editorialTag = "Telemetry / Site Watch";
  const contentBody = activeLog?.aiObservation || "Real-time site auditing via advanced computer vision nodes. Ground your project in objective truth and neutralize contractor claims with volumetric digital twins.\n\nDeploy site telemetry nodes to verify physical progress and synchronize remote data streams with established build schedules.";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-8 z-20 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#006B3F] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Telemetry / Site Watch</span>
        </div>

        <div className="flex-grow relative overflow-hidden group flex flex-col justify-end">
          {activeLog ? (
            <img src={activeLog.imageUrl} className="absolute inset-0 w-full h-full object-cover brightness-[0.3]" alt="Site" />
          ) : (
            <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2000" className="absolute inset-0 w-full h-full object-cover brightness-[0.2]" alt="bg" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100" />
          
          <div className="relative z-20 px-6 lg:px-12 pb-24 lg:pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
            <div className="bg-obsidian/60 border border-white/10 p-8 backdrop-blur-md space-y-6 shadow-2xl">
               <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-widest font-black">Manual Uplink Terminal</span>
               <input 
                  type="text"
                  placeholder="Enter contractor claim..."
                  className="w-full bg-obsidian/60 border border-white/10 p-4 font-heading font-light italic text-lg text-white outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/10"
                  value={claim}
                  onChange={e => setClaim(e.target.value)}
                />
                <label className="block w-full py-12 border-2 border-dashed border-white/10 bg-white/[0.02] flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all overflow-hidden relative">
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-10 h-10 border-4 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
                       <span className="text-[10px] font-heading font-black uppercase tracking-[0.2em] animate-pulse text-[#D4AF37]">Parsing_Pixels...</span>
                    </div>
                  ) : (
                    <span className="block text-[11px] font-heading font-black uppercase tracking-[0.4em] opacity-40">Upload_Frame</span>
                  )}
                </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-6 bg-obsidian border border-white/5 text-center">
                  <span className="font-heading font-black text-4xl text-white block mb-1 tracking-tighter">{logs[0]?.completionEstimate || 0}%</span>
                  <span className="font-mono text-[8px] font-black text-white/30 uppercase tracking-widest">Build Status</span>
               </div>
               <div className="p-6 bg-obsidian border border-white/5 text-center">
                  <span className="font-heading font-black text-4xl text-[#CE1126] block mb-1 tracking-tighter">{logs.filter(l => l.discrepancyAlert).length}</span>
                  <span className="font-mono text-[8px] font-black text-white/30 uppercase tracking-widest">Alerts</span>
               </div>
            </div>
          </div>
          <div className="scan-line pointer-events-none opacity-20" />
        </div>

        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <span className="font-mono text-[10px] text-white/20 uppercase tracking-widest">Vision_Telemetry_Link.01</span>
           <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-[#006B3F]/20" />)}
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:pt-[30px] pb-8 shrink-0 lg:px-24">
            <div className="space-y-4 mb-8">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#006B3F]" />
                  <span className="font-heading text-[10px] text-[#006B3F] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-[31px] lg:text-[55px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle("The Vision Intelligence")}
               </h2>
            </div>
            
            <TacticalContentRenderer content={contentBody} accentColor="#006B3F" slice={[0, 1]} />
         </div>

         <div className="flex-grow overflow-y-auto lg:invisible-scrollbar px-12 lg:px-24 pb-32">
            <ScrollPrompt />
            <TacticalContentRenderer content={contentBody} accentColor="#006B3F" slice={[1]} />
         </div>
      </div>
    </div>
  );
};

export default SiteWatchDashboard;