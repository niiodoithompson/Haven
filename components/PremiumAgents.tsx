import React, { useState, useEffect, useRef } from 'react';
import { PremiumAgent, PremiumAgentResult } from '../types';
import { runAgentConversation, generateSpeech } from '../services/geminiService';
import { Barcode, renderContrastedTitle, MagazineFooter } from './EditorialUtils';

interface PremiumAgentsProps {
  data?: PremiumAgent & { editorialTag?: string };
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const PremiumAgents: React.FC<PremiumAgentsProps> = ({ data, footerProps }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const agent = data || {
    id: 'pa-fallback',
    name: 'Strategic Consultant',
    title: 'Property Advisor',
    editorialTag: 'Expert Consultation / Direct Line',
    description: 'Expert advisor providing verified property information for secure diaspora investments across West African land registries.',
    imageUrl: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?auto=format&fit=crop&q=80&w=2000',
    accentColor: '#D4AF37',
    systemInstruction: 'You are a professional project liaison.',
    voice: { enabled: true, voiceName: 'Zephyr' },
    tools: { googleSearch: true, googleMaps: true },
    uplinks: { websiteUrls: [], googleSheets: [], googleDrive: [], uploadedPdfs: [], webhooks: [], mcpServers: [] }
  } as any;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await runAgentConversation(agent, userMsg, history);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Signal lost. Re-establishing link..." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const editorialTag = agent.editorialTag || "Expert Consultation / Direct Line";

  return (
    <div className="w-full h-full bg-obsidian flex flex-col lg:grid lg:grid-cols-12 animate-in fade-in duration-1000 overflow-x-hidden text-left">
      {/* LEFT COLUMN: Agent Persona Visual */}
      <div className="lg:col-span-6 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[65vh] lg:h-screen shrink-0">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 animate-pulse bg-white shadow-[0_0_10px_white]" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Consultant Profile / Certified Expert</span>
        </div>

        <div className="flex-grow relative overflow-hidden group flex flex-col justify-end">
          <img 
            src={agent.imageUrl} 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.4] transition-transform duration-[8000ms] group-hover:scale-110" 
            alt={agent.name} 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100" />
          
          <div className="hidden lg:block relative z-20 px-12 pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="space-y-4">
                <div className="flex flex-col">
                  <h3 className="font-montserrat font-black italic uppercase text-8xl tracking-tighter text-white leading-[0.85] drop-shadow-2xl">
                    {renderContrastedTitle(agent.name, "", true)}
                  </h3>
                  <span className="font-heading font-black text-[10px] uppercase tracking-[0.5em] text-[#D4AF37] mt-4">{agent.title}</span>
                </div>
                <div className="max-w-md p-6 lg:p-8 border-l border-white/20 bg-obsidian/60 backdrop-blur-md">
                   <p className="font-heading font-light text-lg text-white/70 leading-tight pr-6 italic">
                     "{agent.description}"
                   </p>
                </div>
             </div>
          </div>
          <div className="scan-line pointer-events-none opacity-20" />
        </div>

        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                 <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="font-mono text-[8px] text-white/30 uppercase tracking-[0.2em]">Consultant Status: Online</span>
              </div>
           </div>
           <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-white/10" />)}
           </div>
        </div>
      </div>

      {/* MOBILE BLOCK */}
      <div className="lg:hidden p-8 bg-stone-deep border-b border-white/10 space-y-4 pt-32">
        <div className="flex items-center gap-4">
           <div className="h-[2px] w-8" style={{ backgroundColor: '#D4AF37' }} />
           <span className="font-heading text-[10px] uppercase tracking-[0.3em] font-black text-[#D4AF37]">Expert Summary</span>
        </div>
        <h4 className="font-montserrat font-black uppercase text-4xl tracking-tighter text-white">
           Build <span style={{ color: '#D4AF37' }}>Guidance</span>
        </h4>
        <p className="font-heading font-light text-lg text-white/80 leading-tight">
           Professional advice and architectural verification for returnee building projects in Ghana.
        </p>
      </div>

      {/* RIGHT COLUMN: Intelligence Terminal */}
      <div className="lg:col-span-6 h-full flex flex-col bg-stone-deep heritage-grain relative shadow-inner pt-20 lg:pt-24">
        <div className="px-8 lg:px-24 mb-10 space-y-4">
          <Barcode className="opacity-80" />
          <div className="flex items-center gap-4">
             <div className="h-[2px] w-8 bg-white" />
             <span className="font-heading text-[10px] uppercase tracking-[0.5em] font-black italic text-white/40">{editorialTag}</span>
          </div>
          <h2 className="text-3xl lg:text-[50px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
             Ask <span className="text-[#D4AF37]">Expert.</span>
          </h2>
        </div>

        <div ref={scrollRef} className="flex-grow overflow-y-auto lg:invisible-scrollbar px-8 lg:px-24 space-y-12 pb-12 min-h-[400px]">
          {messages.length === 0 ? (
            <div className="py-20 text-center space-y-6 opacity-20">
               <span className="text-6xl block">💬</span>
               <p className="font-heading font-light text-xl tracking-widest uppercase">Awaiting Your Inquiry...</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-500`}>
                 <div className={`max-w-[90%] p-6 lg:p-8 border ${
                   m.role === 'user' 
                     ? 'bg-white text-black border-white font-heading font-black text-xs uppercase tracking-widest' 
                     : 'bg-obsidian text-white/90 border-white/10 font-heading font-light text-lg lg:text-xl leading-relaxed tracking-tight'
                 }`}>
                    {m.text}
                 </div>
                 <div className="mt-3 flex items-center gap-3">
                   <span className="font-mono text-[7px] text-white/20 uppercase tracking-widest">{m.role === 'user' ? 'YOUR_MESSAGE' : 'EXPERT_ADVICE'}</span>
                 </div>
              </div>
            ))
          )}
          {isTyping && (
            <div className="flex items-center gap-4 animate-pulse opacity-40">
               <div className="flex gap-1">
                 <div className="w-1 h-3 bg-white" />
                 <div className="w-1 h-3 bg-white" />
                 <div className="w-1 h-3 bg-white" />
               </div>
               <span className="font-mono text-[9px] uppercase tracking-[0.4em]">Consultant Thinking...</span>
            </div>
          )}
        </div>

        <div className="p-8 lg:p-12 bg-obsidian/60 border-t border-white/10 backdrop-blur-3xl shrink-0">
           <div className="max-w-3xl mx-auto relative group">
              <input 
                type="text" 
                placeholder="Enter property inquiry..."
                className="w-full bg-white/5 border border-white/10 p-6 pr-24 lg:p-8 lg:pr-32 font-heading font-light text-lg lg:text-2xl text-white outline-none focus:border-white transition-all placeholder:text-white/5"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSend()}
              />
              <button 
                onClick={handleSend}
                disabled={isTyping || !input.trim()}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white text-black px-4 py-2 lg:px-8 lg:py-3 font-heading font-black text-[9px] lg:text-[10px] uppercase tracking-widest hover:bg-[#D4AF37] transition-all disabled:opacity-20"
              >
                ASK
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumAgents;