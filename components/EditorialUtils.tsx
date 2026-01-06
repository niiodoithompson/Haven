// Added useState to React imports to resolve reference errors in NewsletterWidget
import React, { useState } from 'react';

export const NAV_HEIGHT = 128;
export const NAV_OFFSET = 148;

export const TraditionalBarcode: React.FC = () => {
  const bars = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 1, 4, 1, 2, 1, 3, 1, 2];
  return (
    <div className="flex items-end h-8 gap-[1px] bg-white p-1">
      {bars.map((w, i) => (
        <div key={i} className="bg-black" style={{ width: `${w}px`, height: i % 7 === 0 ? '100%' : '85%' }} />
      ))}
    </div>
  );
};

export const Barcode: React.FC<{ className?: string }> = ({ className }) => {
  const bars = [2, 5, 3, 6, 2, 4, 1, 7, 3, 5, 2, 8, 4, 6, 1, 3];
  const colors = ['#CE1126', '#D4AF37', '#006B3F'];
  return (
    <div className={`flex items-center gap-[2px] h-6 ${className || ''} group cursor-pointer`}>
      {bars.map((h, i) => (
        <div key={i} className="sound-bar w-[2px] transition-all duration-300" style={{ height: `${h * 12}%`, backgroundColor: colors[i % 3], animationDelay: `${i * 0.05}s`, animationDuration: `${0.6 + (i % 4) * 0.1}s` }} />
      ))}
    </div>
  );
};

export const ScrollPrompt: React.FC = () => (
  <div className="scroll-prompt-container my-12 flex flex-col items-center gap-4 opacity-20 hover:opacity-60 transition-opacity cursor-pointer">
    <div className="h-[1px] w-24 bg-white/20 group-hover:w-48 transition-all duration-700" />
    <div className="scroll-prompt-mouse scale-75 origin-center animate-bounce"></div>
    <span className="font-mono text-[7px] uppercase tracking-[0.6em] text-white/40">Transmission Terminus</span>
  </div>
);

const processTacticalText = (text: string, accentColor: string): string => {
  if (!text) return "";
  return text
    .replace(/\*\*(.*?)\*\*/g, `<span class="font-black" style="color: ${accentColor}">$1</span>`)
    .replace(/<b>(.*?)<\/b>/g, `<span class="font-black" style="color: ${accentColor}">$1</span>`)
    .replace(/\n/g, '<br />');
};

export const TacticalContentRenderer: React.FC<{ content: string | string[]; accentColor?: string; slice?: [number, number?] }> = ({ content, accentColor = "#D4AF37", slice }) => {
  const rawText = Array.isArray(content) ? content.join('\n\n') : content;
  if (!rawText) return null;
  let blocks = rawText.split(/\n\n+/).filter(Boolean);
  
  if (slice) {
    blocks = blocks.slice(slice[0], slice[1]);
  }

  return (
    <div className="space-y-8">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (trimmed.startsWith('##')) {
          const headerText = trimmed.replace('##', '').trim();
          return (
            <h3 key={idx} className="text-3xl lg:text-5xl font-montserrat font-black uppercase text-white tracking-tighter mt-12 mb-6 leading-[0.85] reveal-text" dangerouslySetInnerHTML={{ __html: processTacticalText(headerText, accentColor) }} />
          );
        }
        if (trimmed.startsWith('*')) {
          const items = trimmed.split('\n').filter(line => line.trim().startsWith('*'));
          return (
            <ul key={idx} className="space-y-6 my-8">
              {items.map((item, i) => (
                <li key={i} className="flex gap-5 items-start animate-in slide-in-from-left-4 duration-500 group/item" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="mt-2 w-2 h-2 bg-white/10 border border-white/20 rotate-45 shrink-0 flex items-center justify-center transition-transform group-hover/item:rotate-[225deg] group-hover/item:scale-125 duration-500">
                    <div className="w-1 h-1" style={{ backgroundColor: accentColor }} />
                  </div>
                  <span className="font-heading font-light text-lg lg:text-xl text-white/80 leading-relaxed tracking-tight group-hover/item:text-white transition-colors" dangerouslySetInnerHTML={{ __html: processTacticalText(item.replace('*', '').trim(), accentColor) }} />
                </li>
              ))}
            </ul>
          );
        }
        if (trimmed.startsWith('>')) {
          const quoteText = trimmed.replace('>', '').trim();
          return (
            <div key={idx} className="p-8 lg:p-12 bg-white/[0.02] border-l-4 border-[#CE1126] my-10 relative overflow-hidden shadow-2xl group/quote">
              <div className="scan-line opacity-5" />
              <p className="font-heading font-light text-2xl lg:text-3xl text-white/90 leading-tight italic group-hover/quote:text-white transition-colors duration-500" dangerouslySetInnerHTML={{ __html: processTacticalText(quoteText, accentColor) }} />
            </div>
          );
        }
        const hasLeadingTag = trimmed.startsWith('<');
        // Dropcap only for the absolute first paragraph of the entire content, regardless of slice
        const isAbsoluteFirst = !slice || slice[0] === 0 && idx === 0;

        return (
          <p key={idx} className={`font-heading font-light text-lg lg:text-xl text-white/70 leading-relaxed tracking-tight ${isAbsoluteFirst && !hasLeadingTag ? 'article-dropcap-alt' : ''} ${hasLeadingTag ? 'has-leading-tag' : ''}`} dangerouslySetInnerHTML={{ __html: processTacticalText(trimmed, accentColor) }} />
        );
      })}
    </div>
  );
};

export const renderContrastedTitle = (text: string, className: string = "", isItalic: boolean = false) => {
  if (!text) return null;
  const words = text.split(' ');
  const baseClasses = `font-montserrat font-black uppercase tracking-tighter reveal-text ${isItalic ? 'italic' : ''} ${className}`;
  if (words.length <= 1) return <span className={baseClasses}>{text}</span>;
  const main = words.slice(0, -1).join(' ');
  const last = words[words.length - 1];
  return <span className={baseClasses}>{main} <span style={{ color: '#D4AF37' }}>{last}</span></span>;
};

export const AsaseLogo: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'sm' }) => (
  <div className="flex items-center gap-3 lg:gap-5 group cursor-pointer select-none text-left">
    <div className={`relative ${size === 'sm' ? 'w-10 h-10 lg:w-12 lg:h-12 text-2xl lg:text-3xl' : 'w-20 h-20 lg:w-28 lg:h-28 text-5xl lg:text-7xl'} bg-white text-black font-heading font-black flex items-center justify-center shadow-2xl transition-all duration-500 group-hover:bg-obsidian group-hover:text-white transform group-hover:scale-110 active:scale-95 group-hover:rotate-3`}>
      <span className="relative z-10 -mt-0.5 lg:-mt-1 transition-transform group-hover:-translate-y-0.5">H</span>
      <div className="absolute inset-0 bg-[#D4AF37] opacity-0 group-hover:opacity-10 rounded-full blur-xl transition-opacity" />
    </div>
    <div className="flex flex-col justify-center">
      <div className="flex items-baseline gap-1 leading-none">
        <span className={`${size === 'sm' ? 'text-2xl lg:text-4xl' : 'text-5xl lg:text-8xl'} font-heading font-[900] tracking-[-0.05em] transition-all duration-500 group-hover:text-[#D4AF37] group-hover:translate-x-1`}>Haven</span>
        <span className={`${size === 'sm' ? 'text-[7px] lg:text-[8px]' : 'text-[10px] lg:text-xs'} font-mono font-bold text-[#CE1126] mb-0.5 lg:mb-1 opacity-60 transition-opacity group-hover:opacity-100`}>TM</span>
      </div>
      <span className="font-heading font-black text-[6px] lg:text-[9px] uppercase tracking-[0.2em] text-white/40 mt-0.5 lg:mt-1 group-hover:text-white transition-colors duration-500">Design. Build. Restore.</span>
    </div>
  </div>
);

export const MagazineFooter: React.FC<{ 
  onNavigate: (idx: number) => void; 
  slideCount: number;
  currentSlug?: string;
}> = ({ onNavigate, slideCount, currentSlug }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!currentSlug) return;
    const url = `${window.location.origin}${window.location.pathname}#${currentSlug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <footer className="w-full text-left relative z-10 overflow-hidden border-t border-white/5 bg-obsidian">
      <div className="absolute inset-0 heritage-grain opacity-95 pointer-events-none" />
      <div className="relative z-20 flex flex-col">
        <div className="px-6 lg:px-24 pt-12 lg:pt-20 pb-10 lg:pb-16 border-b border-white/5">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-12 lg:gap-16">
            <div className="flex flex-col gap-8">
              <div onClick={() => onNavigate(0)} className="cursor-pointer inline-block transition-transform hover:scale-110 active:scale-95">
                <AsaseLogo size="sm" />
              </div>
              
              {/* Copy Link Feature */}
              <div className="flex flex-col gap-3">
                 <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/30">Node Persistence</span>
                 <button 
                   onClick={handleCopy}
                   className={`group flex items-center gap-4 px-6 py-4 border transition-all relative overflow-hidden ${copied ? 'bg-[#006B3F] border-[#006B3F] text-white' : 'bg-white/5 border-white/10 hover:border-[#D4AF37] text-white/60 hover:text-white'}`}
                 >
                    <span className="font-heading font-black text-[10px] uppercase tracking-widest">{copied ? 'Link Captured' : 'Copy Node Link'}</span>
                    <svg className={`w-3.5 h-3.5 transition-transform ${copied ? 'scale-125' : 'group-hover:translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       {copied ? (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                       ) : (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                       )}
                    </svg>
                 </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-12 gap-y-8 flex-grow max-w-4xl lg:px-12 lg:border-l lg:border-white/10">
              <div className="flex flex-col gap-3 group/nav">
                <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-[#D4AF37] font-bold group-hover/nav:text-white transition-colors duration-500">Expert Guides</span>
                <div className="flex flex-col gap-1.5">
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#D4AF37] hover:translate-x-2 transition-all duration-300">Guide Archive</button>
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#D4AF37] hover:translate-x-2 transition-all duration-300">Editorial Content</button>
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#D4AF37] hover:translate-x-2 transition-all duration-300">Project Analysis</button>
                </div>
              </div>
              <div className="flex flex-col gap-3 group/nav">
                <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-[#CE1126] font-bold group-hover/nav:text-white transition-colors duration-500">Building Services</span>
                <div className="flex flex-col gap-1.5">
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#CE1126] hover:translate-x-2 transition-all duration-300">Personnel Network</button>
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#CE1126] hover:translate-x-2 transition-all duration-300">Site Monitoring</button>
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#CE1126] hover:translate-x-2 transition-all duration-300">Financial Advisory</button>
                </div>
              </div>
              <div className="flex flex-col gap-3 group/nav">
                <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-[#006B3F] font-bold group-hover/nav:text-white transition-colors duration-500">Property Tools</span>
                <div className="flex flex-col gap-1.5">
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#006B3F] hover:translate-x-2 transition-all duration-300">Lands Registry Hub</button>
                  <button onClick={() => onNavigate(slideCount - 1)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#006B3F] hover:translate-x-2 transition-all duration-300">Control Center</button>
                  <button onClick={() => onNavigate(0)} className="text-left font-heading text-[13px] text-white/30 hover:text-[#006B3F] hover:translate-x-2 transition-all duration-300">Vendor Matrix</button>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 lg:gap-10 bg-white p-5 lg:p-6 shadow-[0_30px_70px_rgba(0,0,0,0.8)] border-l-[8px] border-[#CE1126] w-full lg:w-auto group transition-all hover:-translate-y-2 hover:shadow-[0_40px_80px_rgba(0,0,0,0.9)] hover:border-[#D4AF37] cursor-pointer">
              <div className="flex flex-col text-black pr-6 lg:pr-10 border-r border-black/10">
                <span className="font-mono text-[8px] lg:text-[9px] font-black uppercase tracking-widest opacity-30 leading-none mb-1.5 lg:mb-2 transition-opacity group-hover:opacity-100">Monthly Subscription</span>
                <div className="flex items-baseline gap-1">
                   <span className="font-heading font-black text-3xl lg:text-4xl tracking-tighter transition-transform group-hover:scale-105">$29.99</span>
                   <span className="font-heading font-bold text-[10px] lg:text-[11px] opacity-60">USD</span>
                </div>
              </div>
              <div className="flex flex-col items-center group-hover:scale-110 transition-transform duration-500">
                <div className="scale-75 lg:scale-100 origin-center"><TraditionalBarcode /></div>
                <span className="font-mono text-[7px] lg:text-[8px] text-black font-bold tracking-[0.4em] mt-2 uppercase opacity-40">9 771234 567003 01</span>
              </div>
            </div>
          </div>
        </div>
        <div className="px-6 lg:px-24 py-8 lg:py-12 bg-black/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 lg:gap-10">
            <div className="flex flex-col gap-3 max-w-2xl text-center md:text-left group">
              <span className="font-mono text-[9px] lg:text-[10px] uppercase tracking-[0.4em] lg:tracking-[0.5em] text-[#D4AF37] font-black group-hover:text-white transition-colors duration-500">
                Haven Digital Property Matrix / Vol.01 / Issue 0024
              </span>
              <p className="font-heading font-light text-[10px] lg:text-[11px] text-white/20 max-w-lg leading-tight group-hover:text-white/40 transition-colors duration-500">
                Haven serves as the authoritative orchestrator for the global diaspora investor navigating West African property markets. All advice is grounded in verified data and local expert verified telemetry.
              </p>
            </div>
            <div className="flex flex-col items-center md:items-end gap-3">
               <div className="flex items-center gap-6">
                  <span className="font-mono text-[8px] lg:text-[9px] uppercase tracking-[0.4em] text-white/10">Data Integrity Status</span>
                  <span className="h-4 opacity-40 hover:opacity-100 transition-opacity"><Barcode /></span>
               </div>
               <span className="font-mono text-[7px] lg:text-[8px] text-white/5 uppercase tracking-widest hover:text-white/20 transition-colors">©2024 Haven Publishing House GHA. All Rights Reserved.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const NewsletterWidget: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    setTimeout(() => setStatus('success'), 1500);
  };
  return (
    <div className="mt-6 px-6 lg:px-24">
      <div className="bg-stone-deep border border-white/10 border-t-2 border-t-[#D4AF37] p-8 lg:p-16 relative overflow-hidden group shadow-2xl transition-all duration-500 hover:border-white/20">
        <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/5 to-transparent pointer-events-none" />
        <div className="scan-line opacity-5" />
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12 text-left">
          <div className="space-y-4 lg:space-y-6 max-w-2xl">
            <div className="flex items-center gap-3 lg:gap-4">
              <div className="h-[2px] w-6 lg:w-8 bg-[#D4AF37] group-hover:w-16 transition-all duration-700" />
              <span className="font-heading text-[9px] lg:text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.4em] lg:tracking-[0.5em] italic">Join the Network</span>
            </div>
            <h3 className="text-3xl lg:text-5xl font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white transition-transform group-hover:-translate-y-1">
              Join The <span style={{ color: '#D4AF37' }}>Property</span> Network.
            </h3>
            <p className="font-heading font-light text-lg lg:text-2xl text-white/50 leading-tight max-w-xl group-hover:text-white/70 transition-colors">
              Secure weekly guides on litigation-free land, material benchmarks, and project management updates. 
            </p>
          </div>
          <form onSubmit={handleSubmit} className="w-full lg:w-1/3 flex flex-col gap-4">
            {status === 'success' ? (
              <div className="bg-white p-6 lg:p-8 text-black animate-in fade-in zoom-in-95 duration-500 text-center shadow-[0_0_40px_rgba(255,255,255,0.2)]">
                 <span className="text-2xl lg:text-3xl block mb-2">✨</span>
                 <p className="font-heading font-black text-[10px] lg:text-xs uppercase tracking-widest">Connection Established</p>
                 <p className="font-heading text-xs lg:text-sm opacity-60">Property guides synced to your inbox.</p>
              </div>
            ) : (
              <>
                <div className="relative transform transition-transform hover:scale-[1.02] focus-within:scale-[1.02]">
                  <input type="email" placeholder="ENTER_EMAIL_FOR_GUIDES" className="w-full bg-white/5 border border-white/10 px-5 lg:px-6 py-4 lg:py-5 text-[10px] lg:text-xs font-mono text-white outline-none focus:border-[#D4AF37] focus:bg-white/10 transition-all placeholder:text-white/20 uppercase tracking-widest shadow-inner" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <button disabled={status === 'loading'} className="w-full py-4 lg:py-5 bg-white text-black font-heading font-black text-[10px] lg:text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] hover:scale-[1.03] active:scale-95 transition-all shadow-xl disabled:opacity-50">
                  {status === 'loading' ? 'Connecting...' : 'Subscribe to Guides →'}
                </button>
              </>
            )}
            <div className="flex justify-between items-center opacity-20 px-1 lg:px-2 mt-2 group-hover:opacity-40 transition-opacity"><div className="scale-75 lg:scale-100 origin-left"><Barcode className="h-3" /></div><span className="font-mono text-[6px] lg:text-[7px] uppercase tracking-widest">Sync_Status: Online</span></div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const PageHero: React.FC<{
  category: string;
  title: string;
  description: string;
  bgImage: string;
  accentColor: string;
}> = ({ category, title, description, bgImage, accentColor }) => (
  <div className="relative min-h-[50vh] lg:h-[65vh] flex flex-col justify-end px-6 lg:px-24 pb-12 lg:pb-20 overflow-hidden text-left bg-obsidian group">
    <img src={bgImage} className="absolute inset-0 w-full h-full object-cover brightness-[0.5] transition-all duration-[4000ms] group-hover:brightness-100 transform group-hover:scale-110" alt="Hero" />
    <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent group-hover:opacity-40 transition-opacity duration-1000" />
    <div className="relative z-10 space-y-4 lg:space-y-6 max-w-5xl">
      <div className="flex items-center gap-4 lg:gap-6">
        <div className="h-[2px] w-8 lg:w-12 group-hover:w-24 transition-all duration-1000" style={{ backgroundColor: accentColor }} />
        <span className="font-heading text-[10px] lg:text-[11px] font-black uppercase tracking-[0.5em] transition-colors group-hover:text-white" style={{ color: accentColor }}>{category}</span>
      </div>
      <h1 className="leading-[0.9] lg:leading-[0.8] tracking-tighter text-white transform transition-transform group-hover:-translate-y-2 duration-700">
        {renderContrastedTitle(title, "text-5xl lg:text-[8vw]")}
      </h1>
      <p className="font-heading font-light text-xl lg:text-3xl text-white/50 leading-tight max-w-3xl group-hover:text-white/80 transition-colors duration-700">"{description}"</p>
    </div>
    <div className="scan-line opacity-10" />
  </div>
);