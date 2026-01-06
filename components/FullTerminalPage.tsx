
import React from 'react';

interface FullTerminalPageProps {
  url: string;
  title: string;
}

const FullTerminalPage: React.FC<FullTerminalPageProps> = ({ url, title }) => {
  return (
    <div className="w-full h-full bg-black flex flex-col animate-in fade-in duration-1000 overflow-hidden text-left relative">
      {/* Tactical Browser Orchestrator */}
      <div className="h-14 bg-[#111] border-b border-white/10 flex items-center px-6 gap-6 relative z-30 shrink-0">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#CE1126] shadow-[0_0_10px_#CE1126] animate-pulse" />
          <div className="w-3 h-3 rounded-full bg-[#D4AF37] shadow-[0_0_10px_#D4AF37] animate-pulse [animation-delay:0.2s]" />
          <div className="w-3 h-3 rounded-full bg-[#006B3F] shadow-[0_0_10px_#006B3F] animate-pulse [animation-delay:0.4s]" />
        </div>

        <div className="flex-grow max-w-4xl bg-black/60 border border-white/10 rounded px-5 py-2 flex items-center justify-between group overflow-hidden">
           <div className="flex items-center gap-4 truncate">
              <svg className="w-3.5 h-3.5 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="font-mono text-[10px] lg:text-[11px] text-white/60 truncate tracking-widest uppercase font-black select-all cursor-text">{url}</span>
           </div>
           <div className="flex gap-2 shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <div className="hidden sm:block font-mono text-[7px] uppercase tracking-widest text-emerald-500 font-black">UPLINK_STABLE</div>
           </div>
        </div>

        <div className="hidden md:flex flex-col items-end shrink-0">
           <span className="font-heading font-black text-[9px] text-[#D4AF37] uppercase tracking-[0.4em] italic">{title}</span>
           <span className="font-mono text-[7px] text-white/20 uppercase tracking-widest">Immersive_Mode: On</span>
        </div>
      </div>

      {/* Full-Spectrum Viewport */}
      <div className="flex-grow relative bg-white overflow-hidden">
        <div className="absolute inset-0 z-0 bg-[#f8f8f8] flex flex-col items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-6 opacity-20">
              <div className="w-16 h-16 border-[6px] border-black/10 border-t-black rounded-full animate-spin" />
              <div className="text-center space-y-2">
                 <p className="font-mono text-sm font-black uppercase tracking-[0.3em] text-black">Decrypting Resource...</p>
                 <p className="font-serif italic text-xs text-black/40">Synchronizing with Grounded Portal Node</p>
              </div>
            </div>
        </div>
        <iframe 
          src={url} 
          className="w-full h-full border-none relative z-10 bg-white" 
          title={title} 
          loading="eager" 
          referrerPolicy="no-referrer"
          sandbox="allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-scripts allow-same-origin"
        />
        <div className="scan-line pointer-events-none opacity-[0.03] z-20" />
      </div>

      {/* Terminal Status Bar */}
      <div className="h-8 bg-[#050505] border-t border-white/5 flex items-center justify-between px-6 shrink-0 relative">
         <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
         <div className="flex items-center gap-4 relative z-10">
            <span className="font-mono text-[7px] text-white/30 uppercase tracking-[0.5em] font-black">ASASE_TERMINAL_V5.1.0</span>
            <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500/40 w-1/3 animate-[shimmer_2s_infinite]" />
            </div>
         </div>
         <div className="flex items-center gap-6 relative z-10">
            <div className="hidden lg:flex gap-4">
               {[1,2,3,4].map(i => <div key={i} className={`w-[1px] h-3 bg-white/10 ${i % 2 === 0 ? 'h-5' : ''}`} />)}
            </div>
            <span className="font-mono text-[7px] text-white/20 uppercase tracking-[0.3em] font-black">STABLE_EXTERNAL_TUNNEL_HANDSHAKE_COMPLETE</span>
         </div>
      </div>
    </div>
  );
};

export default FullTerminalPage;
