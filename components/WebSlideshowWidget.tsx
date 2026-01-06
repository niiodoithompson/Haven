import React, { useState, useEffect } from 'react';
import { renderContrastedTitle, Barcode, MagazineFooter, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface WebSlide {
  title: string;
  url: string;
}

interface WebSlideshowWidgetProps {
  data: {
    slides: WebSlide[];
    title: string;
    description?: string;
    category?: string;
    editorialTag?: string;
    sheetUrl?: string;
  };
  accentColor?: string;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const WebSlideshowWidget: React.FC<WebSlideshowWidgetProps> = ({ data, accentColor = "#006B3F", footerProps }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [liveSlides, setLiveSlides] = useState<WebSlide[]>(data.slides || []);
  const [isSyncing, setIsSyncing] = useState(false);

  const title = data.title || "Web Cluster Intelligence";
  const editorial = data.description || "A curated cluster of high-utility external portals synchronized for strategic property intelligence.";
  const category = data.category || "Intelligence Cluster";
  const editorialTag = data.editorialTag || `${category} / Hub`;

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
          const [title, url] = line.split(',').map(part => part.replace(/^"|"$/g, '').trim());
          return { title, url };
        }).filter(item => item.title && item.url);

        if (parsed.length > 0) {
          setLiveSlides(parsed);
        }
      } catch (err) {
        console.error("Matrix live uplink failure:", err);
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
      {/* LEFT COLUMN: The Immersive Viewport */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col h-full overflow-hidden bg-obsidian relative h-[60vh] lg:h-full group">
        <div className="h-auto lg:h-14 bg-stone-deep border-b border-white/10 flex flex-wrap items-center px-4 lg:px-6 py-3 lg:py-0 gap-3 lg:gap-4 relative z-[900] shrink-0">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#CE1126]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#006B3F]" />
          </div>

          <div className="flex-grow max-w-full lg:max-w-2xl bg-obsidian/40 border border-white/5 rounded px-3 py-1.5 flex items-center justify-between overflow-hidden">
             <div className="flex items-center gap-3 truncate">
                {isSyncing && <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping shrink-0" />}
                <span className="font-mono text-[9px] text-white/40 truncate tracking-widest uppercase">{currentSlide?.url || 'AWAITING_LINK'}</span>
             </div>
          </div>

          <div className="flex items-center gap-1">
             <button onClick={goToPrev} disabled={slides.length <= 1} className="w-8 h-8 flex items-center justify-center border border-white/10 text-white/40 hover:text-white hover:bg-white/5 rounded-sm disabled:opacity-5 active:scale-90 transition-all">←</button>
             <button onClick={goToNext} disabled={slides.length <= 1} className="w-8 h-8 flex items-center justify-center border border-white/10 text-white/40 hover:text-white hover:bg-white/5 rounded-sm disabled:opacity-5 active:scale-90 transition-all">→</button>
          </div>
        </div>

        <div className="flex-grow flex flex-col p-3 lg:p-6 bg-obsidian relative overflow-hidden">
           <div className="flex-grow bg-white relative overflow-hidden border border-white/10 shadow-2xl invisible-scrollbar">
              {currentSlide ? (
                <iframe key={currentSlide.url + activeTab} src={currentSlide.url} className="w-full h-full border-none bg-white" title={currentSlide.title} />
              ) : (
                <div className="h-full flex items-center justify-center bg-obsidian text-white/10 italic">Empty Node</div>
              )}
              <div className="scan-line pointer-events-none opacity-5" />
           </div>
        </div>
        
        <div className="px-6 py-4 bg-obsidian border-t border-white/5 flex items-center justify-between">
           <span className="font-mono text-[9px] text-[#006B3F] uppercase tracking-widest font-black">Portal_{activeTab + 1} / Standalone_Seq</span>
           <div className="flex gap-1">
              {slides.map((_, i) => (
                <div key={i} className={`w-1 h-3 transition-all ${activeTab === i ? 'bg-[#006B3F]' : 'bg-white/10'}`} />
              ))}
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Categorized Editorial Matrix */}
      <div className="lg:w-1/2 h-full overflow-y-auto invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-8 lg:px-24 pt-[30px] pb-32">
            <div className="space-y-4 mb-12">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#006B3F]" />
                  <span className="font-heading text-[10px] text-[#006B3F] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-[36px] lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle(title)}
               </h2>
               <div className="pt-2">
                  <span className="px-4 py-1.5 bg-[#006B3F]/10 border border-[#006B3F]/30 text-[#006B3F] font-mono text-[9px] uppercase tracking-widest rounded-full">{category} Group</span>
               </div>
            </div>
            
            <TacticalContentRenderer content={editorial} accentColor={accentColor} />

            <div className="mt-16 space-y-6">
               <h4 className="font-heading font-black text-[11px] uppercase tracking-[0.4em] text-white/30 border-b border-white/5 pb-4">Standalone Portals</h4>
               <div className="grid gap-2">
                  {slides.map((s, i) => (
                     <button 
                       key={i} 
                       onClick={() => setActiveTab(i)} 
                       className={`group p-6 lg:p-8 text-left border transition-all flex justify-between items-center transform hover:scale-[1.01] active:scale-[0.99] ${activeTab === i ? 'bg-white text-black border-white shadow-2xl' : 'bg-white/5 border-white/10 hover:border-white/40'}`}
                     >
                        <div className="space-y-1">
                           <span className={`font-mono text-[8px] lg:text-[9px] uppercase tracking-widest block ${activeTab === i ? 'text-[#006B3F]' : 'text-white/20'}`}>Link_Node_0{i+1}</span>
                           <h4 className={`font-heading font-black text-lg lg:text-2xl uppercase tracking-tight leading-none ${activeTab === i ? 'text-black' : 'text-white'}`}>{s.title}</h4>
                        </div>
                        <div className={`w-10 h-10 flex items-center justify-center border transition-all ${activeTab === i ? 'border-black text-black' : 'border-white/10 text-white/40 group-hover:border-white'}`}>
                           {activeTab === i ? '●' : '→'}
                        </div>
                     </button>
                  ))}
               </div>
            </div>
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default WebSlideshowWidget;