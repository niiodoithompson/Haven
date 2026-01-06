import React from 'react';
import { renderContrastedTitle, Barcode, MagazineFooter, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface IframePageProps {
  url: string;
  title: string;
  description?: string;
  accentColor: string;
  category?: string;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const IframePage: React.FC<IframePageProps> = ({ url, title, description, accentColor, category = "Terminal Intelligence", footerProps }) => {
  const editorial = description || "This high-utility tactical terminal provides a direct, low-latency uplink to critical state and professional property registries in Ghana.";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN: Technical Terminal Frame */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col h-full overflow-hidden bg-obsidian relative h-[50vh] lg:h-full group">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 animate-pulse" style={{ backgroundColor: accentColor }} />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Tactical Terminal / Protocol Stable</span>
        </div>
        
        <div className="flex-grow flex flex-col pt-32 p-4 lg:p-10 pb-6 relative">
           <div className="flex-grow bg-white relative overflow-hidden border border-white/10 shadow-2xl rounded-sm">
              <iframe src={url} className="w-full h-full border-none relative z-10 bg-white" title={title} loading="eager" />
              <div className="absolute inset-0 z-0 bg-obsidian/5 flex flex-col items-center justify-center gap-4 text-black/10">
                 <div className="w-12 h-12 border-4 border-black/10 border-t-black/40 rounded-full animate-spin" />
                 <span className="font-mono text-[10px] uppercase font-black tracking-widest">Handshaking_Protocol...</span>
              </div>
              <div className="scan-line pointer-events-none opacity-5 z-20" />
           </div>
        </div>

        <div className="p-8 bg-obsidian/60 border-t border-white/5 flex items-center justify-between shrink-0">
           <div className="flex flex-col gap-1">
              <span className="font-mono text-[9px] text-white/20 uppercase tracking-widest">Target_Link: <span className="text-emerald-500">{url}</span></span>
              <div className="flex gap-1">
                 {[1,2,3,4,5].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/5" />)}
              </div>
           </div>
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]" />
              <span className="font-mono text-[8px] text-white/40 uppercase tracking-[0.2em]">Encrypted_Stream</span>
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Technical Editorial Context */}
      <div className="lg:w-1/2 h-full flex flex-col bg-stone-deep heritage-grain shadow-inner overflow-hidden">
         <div className="px-12 pt-[30px] lg:pt-[30px] pb-8 shrink-0 lg:px-24">
            <div className="space-y-4 mb-8">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8" style={{ backgroundColor: accentColor }} />
                  <span className="font-heading text-[10px] uppercase tracking-[0.5em] font-black italic" style={{ color: accentColor }}>{category} / Technical Context</span>
               </div>
               <h2 className="text-[40px] lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle(title)}
               </h2>
            </div>
            <TacticalContentRenderer content={editorial} accentColor={accentColor} slice={[0, 1]} />
         </div>

         <div className="flex-grow overflow-y-auto lg:invisible-scrollbar px-12 lg:px-24 pb-32 space-y-12">
            <ScrollPrompt />
            <TacticalContentRenderer content={editorial} accentColor={accentColor} slice={[1]} />
            
            <div className="pt-12 border-t border-white/5 space-y-6">
               <div className="p-8 bg-white/5 border border-white/10 space-y-4">
                  <h4 className="font-heading font-black text-[10px] uppercase tracking-[0.4em] text-white/40">Technical Grounding Status</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1"><span className="text-[8px] font-mono text-white/20 block uppercase tracking-widest">Latency</span><span className="text-xl font-black text-white italic">--ms</span></div>
                     <div className="space-y-1"><span className="text-[8px] font-mono text-white/20 block uppercase tracking-widest">TLS</span><span className="text-xl font-black text-emerald-500 italic">v1.3_ACTIVE</span></div>
                  </div>
               </div>
               <a href={url} target="_blank" rel="noreferrer" className="w-full inline-block text-center py-8 bg-white text-black font-heading font-black text-sm uppercase tracking-[0.4em] hover:bg-[#D4AF37] transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-2xl">Establish Full-Spectrum Tunnel ↗</a>
            </div>
         </div>
      </div>
    </div>
  );
};

export default IframePage;