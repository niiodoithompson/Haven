import React, { useState, useEffect } from 'react';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface PortalNode {
  title: string;
  url: string;
}

interface PortalSlideshowWidgetProps {
  data: {
    slides: PortalNode[];
    title: string;
    description?: string;
    article?: string;
    editorialTag?: string;
    category?: string;
    sheetUrl?: string;
  };
  accentColor?: string;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const PortalSlideshowWidget: React.FC<PortalSlideshowWidgetProps> = ({ data, accentColor = "#D4AF37" }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [liveSlides, setLiveSlides] = useState<PortalNode[]>(data.slides || []);
  const [isSyncing, setIsSyncing] = useState(false);

  const title = data.title || "Portal Cluster Intelligence";
  const editorial = data.article || data.description || "A curated cluster of strategic portals synchronized for real-time heritage asset management.";
  const editorialTag = data.editorialTag || "Registry / Cluster";
  
  useEffect(() => {
    const fetchLiveData = async () => {
      if (!data.sheetUrl) return;
      
      setIsSyncing(true);
      try {
        let csvUrl = data.sheetUrl;
        if (csvUrl.includes('/edit')) {
          csvUrl = csvUrl.replace(/\/edit.*$/, '/export?format=csv');
        } else if (!csvUrl.includes('format=csv')) {
          csvUrl += (csvUrl.includes('?') ? '&' : '?') + 'format=csv';
        }

        const response = await fetch(csvUrl);
        const text = await response.text();
        const lines = text.split('\n').filter(line => line.trim().length > 0);
        
        const parsed = lines.slice(1).map(line => {
          const parts = line.split(',');
          const title = parts[0].replace(/^"|"$/g, '').trim();
          const url = parts[1].replace(/^"|"$/g, '').trim();
          return { title, url };
        }).filter(item => item.title && item.url);

        if (parsed.length > 0) setLiveSlides(parsed);
      } catch (err) {
        console.error("Matrix portal uplink failure:", err);
      } finally {
        setIsSyncing(false);
      }
    };

    fetchLiveData();
  }, [data.sheetUrl]);

  const slides = liveSlides;
  const currentSlide = slides[activeTab];

  const goToPrev = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (slides.length <= 1) return;
    setActiveTab(prev => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (slides.length <= 1) return;
    setActiveTab(prev => (prev + 1) % slides.length);
  };

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN: Unlimited Portal Terminal */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col h-full overflow-hidden bg-obsidian relative h-[60vh] lg:h-full">
        <div className="h-14 bg-stone-deep border-b border-white/10 flex items-center px-6 gap-6 relative z-30 shrink-0">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#CE1126]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#006B3F]" />
          </div>
          
          <div className="flex-grow max-w-2xl bg-obsidian/40 border border-white/5 rounded px-4 py-1.5 flex items-center justify-between group overflow-hidden">
             <div className="flex items-center gap-3 truncate">
                <span className="font-mono text-[9px] text-[#D4AF37] truncate tracking-widest uppercase">{currentSlide?.url || 'SYNCHRONIZING...'}</span>
             </div>
             {isSyncing && <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse shrink-0" />}
          </div>

          <div className="flex items-center gap-1 shrink-0">
             <button onClick={goToPrev} disabled={slides.length <= 1} className="w-8 h-8 flex items-center justify-center border border-white/10 text-white/40 hover:text-white hover:bg-white/5 rounded-sm disabled:opacity-5 transition-all">←</button>
             <button onClick={goToNext} disabled={slides.length <= 1} className="w-8 h-8 flex items-center justify-center border border-white/10 text-white/40 hover:text-white hover:bg-white/5 rounded-sm disabled:opacity-5 transition-all">→</button>
          </div>
        </div>

        <div className="flex-grow relative bg-white overflow-hidden group/iframe">
          {slides.length > 1 && (
            <>
              <button onClick={goToPrev} className="absolute left-0 top-0 bottom-0 w-20 z-20 flex items-center justify-center bg-gradient-to-r from-obsidian/40 to-transparent opacity-0 group-hover/iframe:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center bg-obsidian/60 hover:bg-white hover:text-black transition-all transform hover:scale-110">←</div>
              </button>
              <button onClick={goToNext} className="absolute right-0 top-0 bottom-0 w-20 z-20 flex items-center justify-center bg-gradient-to-l from-obsidian/40 to-transparent opacity-0 group-hover/iframe:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center bg-obsidian/60 hover:bg-[#D4AF37] hover:text-black transition-all transform hover:scale-110">→</div>
              </button>
            </>
          )}

          {currentSlide ? (
            <iframe key={currentSlide.url + activeTab} src={currentSlide.url} className="w-full h-full border-none bg-white" title={currentSlide.title} loading="eager" />
          ) : (
            <div className="w-full h-full bg-obsidian flex items-center justify-center text-white/10 italic">Awaiting Matrix Uplink</div>
          )}
          <div className="scan-line pointer-events-none opacity-5" />
        </div>
        
        <div className="h-10 lg:h-12 bg-obsidian border-t border-white/5 flex items-center justify-between px-6 shrink-0">
           <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-widest font-black">Portal_Sequence_0{activeTab + 1} / {slides.length}</span>
           <div className="flex gap-1.5">
              {slides.map((_, i) => (
                <div key={i} className={`h-1 transition-all ${activeTab === i ? 'w-4 bg-[#D4AF37]' : 'w-1 bg-white/10'}`} />
              ))}
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Deep Editorial Context */}
      <div className="lg:w-1/2 h-full overflow-y-auto invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-8 lg:px-24 pt-[30px] pb-32">
            <div className="space-y-4 mb-12">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#CE1126]" />
                  <span className="font-heading text-[10px] text-[#CE1126] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-[36px] lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle(title)}
               </h2>
               <p className="font-mono text-[9px] text-white/30 uppercase tracking-[0.2em] mt-4">Current Active Portal: <span className="text-[#D4AF37] font-black">{currentSlide?.title}</span></p>
            </div>
            
            <TacticalContentRenderer content={editorial} accentColor="#CE1126" />
            
            <div className="grid gap-3 pt-12">
               {slides.map((s, i) => (
                  <button key={i} onClick={() => setActiveTab(i)} className={`p-6 text-left border transition-all flex items-center gap-6 ${activeTab === i ? 'bg-white text-black border-white' : 'bg-white/5 border-white/10 hover:border-white/40 text-white'}`}>
                     <span className="font-mono text-xs opacity-40">{i+1 < 10 ? `0${i+1}` : i+1}</span>
                     <h4 className="font-heading font-black text-lg uppercase tracking-tight flex-grow">{s.title}</h4>
                     {activeTab === i && <span className="text-[#CE1126]">●</span>}
                  </button>
               ))}
            </div>

            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default PortalSlideshowWidget;