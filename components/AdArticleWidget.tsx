import React, { useState, useEffect } from 'react';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, MagazineFooter, ScrollPrompt } from './EditorialUtils';

interface AdSlide {
  imageUrl: string;
  title: string;
  description: string;
  link?: string;
  buttonLabel?: string;
  buttonLink?: string;
}

interface AdArticleWidgetProps {
  data: {
    title: string;
    editorialTag?: string;
    article: string;
    slides: AdSlide[];
  };
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const AdArticleWidget: React.FC<AdArticleWidgetProps> = ({ data, footerProps }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = data.slides || [];
  const title = data.title || "Promotional Briefing";
  const article = data.article || "Transmission pending...";
  const editorialTag = data.editorialTag || "Editorial / Spotlight";
  const navColors = ['#CE1126', '#D4AF37', '#006B3F'];

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides]);

  const goToPrev = () => {
    if (slides.length <= 1) return;
    setActiveSlide(prev => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    if (slides.length <= 1) return;
    setActiveSlide(prev => (prev + 1) % slides.length);
  };

  const currentSlide = slides[activeSlide];

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#D4AF37] animate-pulse" />
           <span className="font-mono text-[8px] lg:text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-3 lg:px-4 py-1 border border-white/10 backdrop-blur-md">Tactical Showcase / AD</span>
        </div>

        {/* MANUAL CONTROLS OVERLAY */}
        {slides.length > 1 && (
          <div className="absolute inset-0 z-20 flex items-center justify-between px-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500">
             <button onClick={goToPrev} className="pointer-events-auto w-10 h-10 bg-obsidian/60 border border-white/10 flex items-center justify-center text-white hover:bg-[#CE1126] transition-all">←</button>
             <button onClick={goToNext} className="pointer-events-auto w-10 h-10 bg-obsidian/60 border border-white/10 flex items-center justify-center text-white hover:bg-[#CE1126] transition-all">→</button>
          </div>
        )}

        <div className="flex-grow relative overflow-hidden flex flex-col justify-end">
          {slides.length > 0 ? (
            <div className="h-full w-full relative flex flex-col justify-end">
               <img key={activeSlide} src={currentSlide.imageUrl || "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000"} className="absolute inset-0 w-full h-full object-cover brightness-[0.4] transition-all duration-[2000ms] group-hover:scale-110 group-hover:brightness-100" alt={currentSlide.title} />
               <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100 group-hover:opacity-30 transition-opacity duration-1000" />
               <div className="hidden lg:block relative z-20 px-12 pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
                  <div className="space-y-4">
                     <h3 className="font-montserrat font-black italic uppercase text-7xl tracking-tighter text-white drop-shadow-2xl leading-[0.85] transition-all">{renderContrastedTitle(currentSlide.title, "", true)}</h3>
                     <div className="max-w-md p-8 border-l-2 border-[#D4AF37] bg-obsidian/40 backdrop-blur-md"><p className="font-playfair italic text-lg leading-tight text-[#D4AF37]">{currentSlide.description}</p></div>
                  </div>
                  <a href={currentSlide.buttonLink || currentSlide.link || "#"} target="_blank" rel="noreferrer" className="inline-block px-12 py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.4em] hover:bg-[#D4AF37] transition-all shadow-2xl">{currentSlide.buttonLabel || "Learn More"} ↗</a>
               </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center opacity-20 italic font-playfair text-xl">Promotional node empty...</div>
          )}
        </div>
        <div className="p-6 lg:p-8 bg-obsidian border-t border-white/5 flex items-center justify-between">
           <div className="flex gap-2">
              {slides.map((_, i) => (
                <button key={i} onClick={() => setActiveSlide(i)} className={`h-1.5 transition-all duration-700 rounded-full ${activeSlide === i ? 'w-8 lg:w-12 opacity-100' : 'w-3 lg:w-4 opacity-10 hover:opacity-40'}`} style={{ backgroundColor: navColors[i % navColors.length] }} />
              ))}
           </div>
           <span className="font-mono text-[8px] lg:text-[10px] text-white/20 uppercase tracking-widest">Promotion_Node 0{activeSlide + 1}</span>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12">
               <div className="scale-75 lg:scale-100 origin-left"><Barcode className="mb-4 lg:mb-6 opacity-80" /></div>
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#CE1126]" /><span className="font-heading text-[10px] text-[#CE1126] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-4xl lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">{renderContrastedTitle(title)}</h2>
            </div>
            
            <TacticalContentRenderer content={article} accentColor="#D4AF37" />
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default AdArticleWidget;