import React, { useState, useRef, useEffect } from 'react';
import { runGeneralChat, GroundingSource } from '../services/geminiService';

const TacticalChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'model' | 'user'; text: string; sources?: GroundingSource[] }[]>([
    { role: 'model', text: 'Haven Concierge active. Welcome, Strategic Returnee. How can I assist with your property development today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const response = await runGeneralChat(userMsg, history);
    setMessages(prev => [...prev, { role: 'model', text: response.text, sources: response.sources }]);
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-12 right-12 z-[1000] flex flex-col items-end gap-6">
      {/* Chat Window */}
      {isOpen && (
        <div className="w-[380px] h-[550px] bg-obsidian/95 backdrop-blur-3xl border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500 heritage-grain text-left">
          <div className="scan-line" />
          
          {/* Header */}
          <div className="p-8 border-b border-white/5 bg-obsidian/40 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white text-black font-black flex items-center justify-center text-xl">H</div>
              <div>
                <h4 className="font-heading font-black text-sm uppercase tracking-tighter text-white">HAVEN_CONCIERGE</h4>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="font-mono text-[8px] uppercase tracking-widest text-emerald-500">Expert_Consultant_Online</span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors text-2xl">×</button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-grow p-8 overflow-y-auto invisible-scrollbar space-y-6">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] p-5 text-sm leading-relaxed font-serif italic ${
                  m.role === 'user' 
                    ? 'bg-[#D4AF37] text-black font-black' 
                    : 'bg-white/5 border border-white/10 text-white/80'
                }`}>
                  {m.text}
                </div>
                {m.sources && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.sources.map((source, idx) => (
                      <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[8px] font-mono uppercase bg-white/5 border border-white/10 px-2 py-1 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black transition-all"
                      >
                        Source: {source.title.substring(0, 15)}...
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-1 items-center">
                <div className="w-1 h-1 bg-[#D4AF37] animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-1 h-1 bg-[#D4AF37] animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-1 h-1 bg-[#D4AF37] animate-bounce" style={{ animationDelay: '0.2s' }} />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#D4AF37]/40 ml-2">Consulting Data...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-6 border-t border-white/5 bg-obsidian/40">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ask our building expert..."
                className="w-full bg-white/5 border border-white/10 px-6 py-4 text-xs font-serif italic text-white outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/20"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSend()}
              />
              <button 
                onClick={handleSend}
                disabled={isTyping || !input.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#D4AF37] hover:text-white transition-colors disabled:opacity-20"
              >
                SEND →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Icon */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-20 h-20 rounded-none flex items-center justify-center transition-all duration-500 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative group ${
          isOpen ? 'bg-[#CE1126] -rotate-90' : 'bg-white hover:bg-[#D4AF37]'
        }`}
      >
        {!isOpen && (
          <div className="absolute -inset-2 border border-white/10 rounded-none animate-ping opacity-20" />
        )}
        <div className="flex flex-col gap-1 items-center justify-center">
           <div className={`h-[2px] w-8 transition-colors ${isOpen ? 'bg-white' : 'bg-black group-hover:bg-white'}`} />
           <div className={`h-[2px] w-4 transition-colors ${isOpen ? 'bg-white' : 'bg-black group-hover:bg-white'}`} />
        </div>
        {!isOpen && (
           <div className="absolute -top-12 right-0 bg-[#D4AF37] text-black px-4 py-2 text-[8px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-300">
             Building Support Active
           </div>
        )}
      </button>
    </div>
  );
};

export default TacticalChatbot;