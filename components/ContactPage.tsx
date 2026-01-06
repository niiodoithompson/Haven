import React, { useState } from 'react';
import { renderContrastedTitle, Barcode, MagazineFooter, ScrollPrompt } from './EditorialUtils';
import { sendContactEmail, ContactFormData } from '../services/emailService';

interface ContactPageProps {
  data?: {
    title?: string;
    description?: string;
    editorialTag?: string;
    bgImage?: string;
  };
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const ContactPage: React.FC<ContactPageProps> = ({ data, footerProps }) => {
  const [form, setForm] = useState<ContactFormData>({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const title = data?.title || "Establish Direct Uplink";
  const description = data?.description || "Ready to ground your next project in Ghana? Initialize a tactical communication link with our editorial team for premium consultation, verification, and logistics support.";
  const editorialTag = data?.editorialTag || "Communications / Hub";
  const bgImage = data?.bgImage || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;

    setStatus('sending');
    setErrorMessage('');
    
    const result = await sendContactEmail(form);
    
    if (result.success) {
      setStatus('success');
      setForm({ name: '', email: '', subject: '', message: '' });
    } else {
      setStatus('error');
      setErrorMessage(result.error || "Tunnel connection refused.");
    }
  };

  return (
    <div className="w-full h-full bg-obsidian flex flex-col lg:grid lg:grid-cols-12 animate-in fade-in duration-1000 overflow-x-hidden text-left">
      {/* LEFT COLUMN: Mission Control Visual */}
      <div className="lg:col-span-6 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[65vh] lg:h-screen shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 animate-pulse bg-[#CE1126] shadow-[0_0_10px_#CE1126]" />
           <span className="font-mono text-[8px] lg:text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-3 lg:px-4 py-1 border border-white/10 backdrop-blur-md">Uplink Station / Active</span>
        </div>

        <div className="flex-grow relative overflow-hidden flex flex-col justify-end">
          <img 
            src={bgImage} 
            className="absolute inset-0 w-full h-full object-cover grayscale brightness-[0.3] contrast-125 transition-all duration-[2000ms] group-hover:scale-105 group-hover:grayscale-0 group-hover:brightness-75 group-hover:contrast-100" 
            alt="Accra Logistics" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100" />
          
          <div className="hidden lg:block relative z-20 px-12 pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="space-y-4">
                <h3 className="font-montserrat font-black italic uppercase text-8xl tracking-tighter text-white drop-shadow-2xl leading-[0.85]">
                  {renderContrastedTitle(title, "", true)}
                </h3>
                <div className="max-w-md p-8 border-l-2 border-[#D4AF37] bg-obsidian/40 backdrop-blur-md">
                   <p className="font-heading font-light text-lg leading-tight text-[#D4AF37] italic">
                     {description}
                   </p>
                </div>
             </div>
          </div>
          <div className="scan-line pointer-events-none opacity-20" />
        </div>

        <div className="hidden lg:flex p-8 bg-obsidian border-t border-white/5 items-center justify-between">
           <span className="font-mono text-[9px] text-white/20 uppercase tracking-widest">COMMS_LINK_STABLE.GHA</span>
           <div className="flex gap-1">
             {[1,2,3].map(i => <div key={i} className="w-1 h-3 bg-[#CE1126]/40" />)}
           </div>
        </div>
      </div>

      {/* MOBILE BLOCK */}
      <div className="lg:hidden p-8 bg-stone-deep border-b border-white/10 space-y-4 pt-32">
        <div className="flex items-center gap-4">
           <div className="h-[2px] w-8 bg-[#CE1126]" />
           <span className="font-heading text-[10px] uppercase tracking-[0.3em] font-black text-[#CE1126]">Tactical Gateway</span>
        </div>
        <h4 className="font-montserrat font-black uppercase text-4xl tracking-tighter text-white">
           Direct <span className="text-[#D4AF37]">Link</span>
        </h4>
        <p className="font-heading font-light text-lg text-white/80 leading-tight">
           Establish a direct line to Haven Command for forensic property support.
        </p>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:col-span-6 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner pt-0">
         <div className="p-8 lg:px-24 pt-20 lg:pt-24 lg:pb-0 flex flex-col">
            <div className="space-y-4 mb-12">
               <div className="scale-75 lg:scale-100 origin-left"><Barcode className="mb-6 opacity-80" /></div>
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#D4AF37]" />
                  <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-4xl lg:text-[75px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle("Contact Headquarters")}
               </h2>
            </div>

            {status === 'success' ? (
               <div className="bg-white/5 border-l-4 border-emerald-500 p-12 lg:p-16 space-y-8 animate-in zoom-in-95 duration-700 shadow-2xl mb-20">
                  <div className="w-20 h-20 bg-emerald-500 text-black flex items-center justify-center text-4xl font-black rounded-none">✓</div>
                  <div className="space-y-4">
                     <h3 className="text-4xl font-montserrat font-black uppercase text-white tracking-tighter leading-none">Handshake Successful</h3>
                     <p className="text-white/60 font-heading font-light text-xl leading-tight italic">
                        "Your mission brief has been received and routed to Haven Command. A liaison will initialize contact via your provided email portal within 24 operational hours."
                     </p>
                  </div>
               </div>
            ) : (
               <form onSubmit={handleSubmit} className="space-y-6 lg:space-y-8 pb-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                     <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/30 tracking-widest block px-1">Operative Name</label>
                        <input type="text" required className="w-full bg-obsidian border border-white/10 p-5 text-white font-heading font-light text-lg outline-none focus:border-[#D4AF37] transition-all" placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/30 tracking-widest block px-1">Email</label>
                        <input type="email" required className="w-full bg-obsidian border border-white/10 p-5 text-white font-mono text-sm outline-none focus:border-[#D4AF37] transition-all" placeholder="your@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] uppercase font-black text-white/30 tracking-widest block px-1">Subject</label>
                     <input type="text" className="w-full bg-obsidian border border-white/10 p-5 text-white font-heading font-black uppercase text-xs tracking-widest outline-none focus:border-[#D4AF37] transition-all" placeholder="Mission Subject" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] uppercase font-black text-white/30 tracking-widest block px-1">Brief</label>
                     <textarea required className="w-full h-48 bg-obsidian border border-white/10 p-5 text-white font-heading font-light text-lg leading-tight outline-none focus:border-[#D4AF37] transition-all" placeholder="Detail your requirements..." value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
                  </div>
                  <button type="submit" disabled={status === 'sending'} className="w-full py-8 bg-white text-black font-heading font-black text-sm uppercase tracking-[0.4em] hover:bg-[#D4AF37] transition-all shadow-2xl disabled:opacity-50">
                     {status === 'sending' ? 'TRANSMITTING...' : 'Initialize Secure Uplink →'}
                  </button>
               </form>
            )}
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default ContactPage;