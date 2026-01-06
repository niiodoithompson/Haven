import React from 'react';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, MagazineFooter, ScrollPrompt } from './EditorialUtils';

interface ForensicArticleWidgetProps {
  data: {
    title: string;
    editorialTag?: string;
    overlayTitle?: string;
    overlayDescription?: string;
    content: string | string[];
    bgImage: string;
  };
  accentColor: string;
  category?: string;
  sub?: string;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const ForensicArticleWidget: React.FC<ForensicArticleWidgetProps> = ({ data, accentColor, category = "Intelligence", footerProps }) => {
  const content = data.content || "";
  const title = data.title || "Forensic Dossier";
  const editorialTag = data.editorialTag || "Dossier / Decree";
  const overlayTitle = data.overlayTitle || title;
  const overlayDescription = data.overlayDescription || "Strategic intelligence synthesized for the heritage development matrix.";
  const image = data.bgImage || "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 animate-pulse" style={{ backgroundColor: accentColor }} />
           <span className="font-mono text-[8px] lg:text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-3 lg:px-4 py-1 border border-white/10 backdrop-blur-md">{category} Asset / Grounded</span>
        </div>
        <div className="flex-grow relative overflow-hidden flex flex-col justify-end">
          <img src={image} className="absolute inset-0 w-full h-full object-cover brightness-[0.4] transition-all duration-[2000ms] group-hover:scale-110 group-hover:brightness-100" alt={title} />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100 group-hover:opacity-20 transition-opacity duration-1000" />
          <div className="hidden lg:block relative z-20 px-12 pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="space-y-4">
                <h3 className="font-montserrat font-black italic uppercase text-7xl tracking-tighter text-white drop-shadow-2xl leading-[0.85]">{renderContrastedTitle(overlayTitle, "", true)}</h3>
                <div className="max-w-md p-8 border-l-2 bg-obsidian/40 backdrop-blur-md" style={{ borderColor: accentColor }}><p className="font-playfair italic text-lg leading-tight" style={{ color: accentColor }}>{overlayDescription}</p></div>
             </div>
          </div>
        </div>
        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <span className="font-mono text-[9px] text-white/20 uppercase tracking-widest">Forensic_Frame_Fixed.01</span>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12">
               <div className="scale-75 lg:scale-100 origin-left"><Barcode className="mb-6 opacity-80" /></div>
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8" style={{ backgroundColor: accentColor }} /><span className="font-heading text-[10px] uppercase tracking-[0.5em] font-black italic" style={{ color: accentColor }}>{editorialTag}</span>
               </div>
               <h2 className="text-4xl lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">{renderContrastedTitle(title)}</h2>
            </div>
            
            <TacticalContentRenderer content={content} accentColor={accentColor} />
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default ForensicArticleWidget;