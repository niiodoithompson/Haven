
import React, { useState } from 'react';
import { renderContrastedTitle, PageHero } from './EditorialUtils';

interface ResourceNode {
  id: string;
  name: string;
  role: string;
  icon: string;
  description: string;
  links: { title: string; url: string; tag: string }[];
  color: string;
}

const RESOURCE_NODES: ResourceNode[] = [
  {
    id: 'node-fin',
    name: 'Banking Hub',
    role: 'Money & Mortgages',
    icon: '💰',
    color: '#D4AF37',
    description: "Access diaspora mortgages, manage currency transfers, and find verified banking partners in Ghana to secure your project capital.",
    links: [
      { title: 'GCB Diaspora Banking', url: 'https://www.gcbbank.com.gh/diaspora-banking', tag: 'Banking' },
      { title: 'Ecobank Diaspora Mortgage', url: 'https://ecobank.com/gh/personal-banking/diaspora-banking', tag: 'Mortgage' },
      { title: 'Official Exchange Rates', url: 'https://www.bog.gov.gh/economic-data/exchange-rate/', tag: 'Rates' }
    ]
  },
  {
    id: 'node-legal',
    name: 'Registry Hub',
    role: 'Land & Legal Documents',
    icon: '⚖️',
    color: '#CE1126',
    description: "Direct links to the Lands Commission, official legal directories, and title search protocols to ensure your home is built on secure ground.",
    links: [
      { title: 'Ghana Lands Commission', url: 'https://www.lc.gov.gh/', tag: 'Registry' },
      { title: 'Ghana Bar Association', url: 'https://ghanabar.org/', tag: 'Legal' },
      { title: 'GIPC Portal', url: 'https://www.gipc.gov.gh/', tag: 'Investment' }
    ]
  },
  {
    id: 'node-materials',
    name: 'Materials Hub',
    role: 'Sourcing & Pricing',
    icon: '🏗️',
    color: '#006B3F',
    description: "Find verified suppliers for cement, iron rods, and architectural finishes with current pricing benchmarks for 2025.",
    links: [
      { title: 'Ghacem Cement Pricing', url: 'https://www.ghacem.com/', tag: 'Cement' },
      { title: 'B5 Plus Iron & Steel', url: 'https://b5plus.com/', tag: 'Steel' },
      { title: 'Dansk Tile Specialists', url: 'https://dansktiles.com/', tag: 'Finish' }
    ]
  }
];

const VectorHub: React.FC = () => {
  const [activeNode, setActiveNode] = useState<ResourceNode | null>(null);

  return (
    <div className="flex flex-col bg-[#0A0A0A] text-white heritage-grain">
      <PageHero 
        category="Resource Center"
        title="Building Directory"
        description="The ultimate directory for the returnee building a home in Ghana. Connect directly with the banks, government agencies, and suppliers you need."
        bgImage="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2000"
        accentColor="#CE1126"
      />

      <div className="px-12 lg:px-24 -mt-32 mb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-1 bg-[#1a1a1a] border border-white/10 shadow-2xl">
          {RESOURCE_NODES.map((node) => (
            <button 
              key={node.id}
              onClick={() => setActiveNode(node)}
              className={`group text-left p-12 transition-all relative overflow-hidden border border-white/5 ${activeNode?.id === node.id ? 'bg-white' : 'bg-black/40 hover:bg-white/[0.03]'}`}
            >
              {activeNode?.id === node.id && <div className="absolute top-0 right-0 w-16 h-16 bg-[#CE1126]" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />}
              
              <div className="flex justify-between items-start mb-8">
                 <div className={`w-20 h-20 flex items-center justify-center text-4xl border border-white/10 transition-transform group-hover:scale-110 ${activeNode?.id === node.id ? 'bg-black' : 'bg-white/5'}`}>
                   {node.icon}
                 </div>
                 <span className={`font-mono text-[9px] uppercase tracking-widest ${activeNode?.id === node.id ? 'text-black/40' : 'text-white/20'}`}>Resource Active</span>
              </div>

              <h3 className={`font-heading font-black text-[22px] uppercase mb-1 tracking-tight transition-colors ${activeNode?.id === node.id ? 'text-black' : 'text-white group-hover:text-[#D4AF37]'}`}>
                {node.name}
              </h3>
              <p className={`font-mono text-[10px] uppercase tracking-[0.2em] mb-6 ${activeNode?.id === node.id ? 'text-black/60' : 'text-white/40'}`}>
                {node.role}
              </p>
              <p className={`font-serif italic text-lg leading-snug mb-8 pr-12 transition-colors ${activeNode?.id === node.id ? 'text-black/70' : 'text-white/60 group-hover:text-white'}`}>
                "{node.description}"
              </p>
              <span className={`font-heading text-[10px] font-black uppercase tracking-widest ${activeNode?.id === node.id ? 'text-[#CE1126]' : 'text-[#D4AF37]'}`}>
                {activeNode?.id === node.id ? 'Viewing Links ↓' : 'Explore Resources →'}
              </span>
            </button>
          ))}
        </div>

        {activeNode && (
          <div className="mt-1 gap-1 animate-in fade-in slide-in-from-top-4 duration-700 space-y-8 bg-[#1a1a1a] border border-white/10 p-12 relative overflow-hidden shadow-2xl">
            <div className="scan-line opacity-10" />
            <div className="flex items-center justify-between border-b border-white/10 pb-8">
               <div className="space-y-1">
                  <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-[0.4em] font-black">Official Links</span>
                  <h4 className="font-serif font-black italic text-4xl uppercase">{activeNode.name}</h4>
               </div>
               <button onClick={() => setActiveNode(null)} className="text-white/40 hover:text-white transition-colors text-xs font-mono uppercase tracking-widest">Close ×</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeNode.links.map((link, i) => (
                <a 
                  key={i} 
                  href={link.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="group flex items-center justify-between p-8 bg-black/60 border border-white/5 hover:border-[#D4AF37] transition-all"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[8px] text-white/20 uppercase tracking-widest">{link.tag}</span>
                    <h5 className="font-heading font-black text-lg uppercase tracking-tight text-white group-hover:text-[#D4AF37] transition-colors">{link.title}</h5>
                  </div>
                  <div className="w-12 h-12 border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VectorHub;
