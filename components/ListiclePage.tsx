import React from 'react';
import { Listicle } from '../types';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, ScrollPrompt, MagazineFooter } from './EditorialUtils';

const listicles: Listicle[] = [
  {
    id: 'l1',
    title: "Avoid Land Scams",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2000",
    description: "Check our verified reports on land ownership risks and title verification. Don't pay until you've seen the search results.",
    painPoint: "Land title fraud and double-selling.",
    monetization: "Legal Search Service",
    category: "Land Safety",
    trendScore: 98
  },
  {
    id: 'l2',
    title: "2025 Build Costs",
    imageUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=2000",
    description: "Real-time pricing for cement, sand, and iron rods. Know exactly what you should be paying local suppliers today.",
    painPoint: "Budget overruns in mid-build.",
    monetization: "Cost Reports",
    category: "Construction",
    trendScore: 92
  }
];

const ListiclePage: React.FC<{ footerProps?: { onNavigate: (idx: number) => void; slideCount: number } }> = ({ footerProps }) => {
  const contentTitle = "Top Building Tips";
  const contentBody = "Building your home from abroad is a major milestone. These tips from our local experts help you manage your project with confidence and avoid common pitfalls.\n\nFrom choosing the right contractor to ensuring your material quality meets Western standards, our guides are designed to protect your investment and your dream.";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-8 z-20 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#D4AF37] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Essential Tips</span>
        </div>

        <div className="flex-grow relative overflow-hidden group flex flex-col justify-end">
          <img 
            src="https://images.unsplash.com/photo-1541888946425-d81bb19480c5?auto=format&fit=crop&q=80&w=2000" 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.25] group-hover:scale-110 transition-transform duration-[8000ms]" 
            alt="Tips" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100" />
          <div className="hidden lg:block relative z-20 px-6 lg:px-12 pb-24 lg:pb-24 space-y-6 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="grid gap-4">
                {listicles.map((item, i) => (
                  <div key={i} className="p-6 bg-obsidian/60 border border-white/5 backdrop-blur-md hover:border-[#D4AF37] transition-all">
                    <div className="flex justify-between items-center mb-2">
                       <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-widest">{item.category}</span>
                       <span className="font-mono text-[8px] text-white/20 uppercase tracking-widest">Tip 0{i+1}</span>
                    </div>
                    <h4 className="text-xl font-heading font-black text-white uppercase tracking-tight italic">{item.title}</h4>
                    <p className="font-serif italic text-xs text-white/40 mt-2 line-clamp-2">"{item.description}"</p>
                  </div>
                ))}
             </div>
          </div>
        </div>

        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <span className="font-mono text-[10px] text-white/20 uppercase tracking-widest">Expert Advice Sync</span>
           <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-[#D4AF37]/20" />)}
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#D4AF37]" />
                  <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-[0.5em] font-black italic">Building Field Guide</span>
               </div>
               <h2 className="text-[31px] lg:text-[55px] font-serif font-black italic tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle(contentTitle)}
               </h2>
            </div>
            
            <TacticalContentRenderer content={contentBody} accentColor="#D4AF37" />
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default ListiclePage;