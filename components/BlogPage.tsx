import React from 'react';
import { BlogArticle } from '../types';
import { renderContrastedTitle, Barcode, TacticalContentRenderer, ScrollPrompt, MagazineFooter } from './EditorialUtils';

interface BlogPageProps {
  customReport?: any;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const BlogPage: React.FC<BlogPageProps> = ({ customReport, footerProps }) => {
  const contentTitle = customReport?.title || "The Dossier Archive";
  const contentBody = customReport?.article || "Strategic property development in Ghana requires more than capital—it requires a forensic understanding of the local landscape. From stool land verification to managing the 'Uncle Factor', the strategic returnee must deploy autonomous telemetry and grounded legal counsel to secure their assets.\n\nThis dossier outlines the high-yield opportunities currently emerging in the Greater Accra Region and Kumasi, specifically focusing on litigation-free residential plots. Success requires a dual-track approach: verified YouTube-based site intelligence and local legal grounding.";
  const accentColor = "#CE1126";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN: Narrative Visual Archive */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-8 z-20 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#CE1126] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Tactical Archive</span>
        </div>

        <div className="flex-grow relative overflow-hidden group flex flex-col justify-end">
          <img 
            src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=2000" 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.3] group-hover:scale-110 transition-transform duration-[8000ms]" 
            alt="Ghana" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100" />
          <div className="hidden lg:block relative z-20 px-6 lg:px-12 pb-24 lg:pb-24 space-y-6 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="p-8 lg:p-12 border-l-4 border-[#CE1126] bg-obsidian/60 backdrop-blur-md">
                <span className="font-mono text-[10px] text-[#CE1126] uppercase mb-4 block tracking-widest">Grounding Intelligence</span>
                <h4 className="text-4xl lg:text-6xl font-serif font-black italic text-white uppercase tracking-tighter leading-none">{contentTitle}</h4>
             </div>
          </div>
          <div className="scan-line pointer-events-none opacity-20" />
        </div>

        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <span className="font-mono text-[10px] text-white/20 uppercase tracking-widest">Issue_Dossier_Link.01</span>
           <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-[#CE1126]/20" />)}
           </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Analysis & Text Body */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#CE1126]" />
                  <span className="font-heading text-[10px] text-[#CE1126] uppercase tracking-[0.5em] font-black italic">Intelligence / Dossier</span>
               </div>
               <h2 className="text-[40px] lg:text-[75px] font-serif font-black italic tracking-tighter leading-[0.8] text-white">
                  {renderContrastedTitle(contentTitle)}
               </h2>
            </div>
            
            <TacticalContentRenderer content={contentBody} accentColor="#CE1126" />
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default BlogPage;