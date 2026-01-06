import React, { useState } from 'react';
import { AdvertisingConfig } from '../types';
import { initiatePayPalCheckout } from '../services/monetizationService';
import { saveAdSubscription } from '../services/supabaseClient';
import { Barcode, renderContrastedTitle, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface AdvertisingPageProps {
  config: AdvertisingConfig;
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const AdvertisingPage: React.FC<AdvertisingPageProps> = ({ config }) => {
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ 
    contactName: '', 
    contactEmail: '', 
    businessName: '',
    phoneNumber: '',
    website: '',
    tagline: '',
    adDescription: ''
  });

  const handleOpenForm = (plan: any) => {
    setSelectedPlan(plan);
    setIsSuccess(false);
  };

  const getWordCount = (text: string) => text.trim() === '' ? 0 : text.trim().split(/\s+/).filter(Boolean).length;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || isProcessing) return;

    const words = getWordCount(formData.adDescription);
    if (words > 25) {
      alert("AD Description exceeds 25 word limit. Synthesize further.");
      return;
    }

    setIsProcessing(true);
    console.log("Initializing ASASE Ad Tunnel...");

    try {
      // 1. Record Lead in Supabase (Non-blocking)
      saveAdSubscription({
        ...formData,
        planId: selectedPlan.id,
        amount: selectedPlan.price
      }).catch(err => console.warn("Background persistence failed, continuing to payment."));

      // 2. Trigger PayPal Tunnel
      const session = await initiatePayPalCheckout(selectedPlan.id, selectedPlan.price);
      
      if (session && session.approvalUrl) {
        setIsSuccess(true);
        const win = window.open(session.approvalUrl, '_blank');
        if (!win || win.closed || typeof win.closed === 'undefined') {
          console.warn("Popup blocked. Providing manual link.");
        } else {
          setTimeout(() => {
            setSelectedPlan(null);
            setIsProcessing(false);
            setFormData({ 
              contactName: '', 
              contactEmail: '', 
              businessName: '',
              phoneNumber: '',
              website: '',
              tagline: '',
              adDescription: '' 
            });
          }, 2000);
        }
      } else {
        throw new Error("Invalid session returned.");
      }
    } catch (err) {
      console.error("Ad Tunnel Error:", err);
      alert("Transmission Failure. Protocol interrupted. Check network or vault config.");
      setIsProcessing(false);
    }
  };

  const adWords = getWordCount(formData.adDescription);

  return (
    <div className="w-full h-full lg:h-screen bg-black flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left relative">
      {/* SUBSCRIPTION POPUP MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 z-[2000] bg-black/98 backdrop-blur-3xl overflow-y-auto flex flex-col items-center pt-32 lg:pt-48 pb-24 px-6 animate-in fade-in duration-500">
           <div className="max-w-2xl w-full bg-[#0a0a0a] border border-white/10 p-10 lg:p-16 relative shadow-[0_50px_100px_rgba(0,0,0,1)] heritage-grain text-left h-fit transition-transform transform scale-100">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#D4AF37] transition-all group-hover:scale-110" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
              
              {isSuccess ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="w-20 h-20 bg-emerald-500 text-black flex items-center justify-center text-4xl font-black mb-8 animate-bounce">✓</div>
                  <div className="space-y-4">
                    <h2 className="text-4xl font-serif font-black italic tracking-tighter text-white uppercase leading-none">Tunnel <span className="text-emerald-500">Opened.</span></h2>
                    <p className="text-white/60 font-heading font-light text-xl leading-tight italic">
                      "Lead recorded. Your browser should have initialized the PayPal secure portal. If not, use the manual override below."
                    </p>
                  </div>
                  <div className="pt-8 flex flex-col gap-4">
                    <button 
                      onClick={() => setSelectedPlan(null)}
                      className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-widest hover:bg-[#D4AF37] hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      Return to Matrix
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2 mb-12">
                     <div className="flex items-center gap-3">
                        <div className="h-[1px] w-6 bg-[#D4AF37]" />
                        <span className="font-heading font-black text-[9px] text-[#D4AF37] uppercase tracking-[0.4em]">Activation Protocol</span>
                     </div>
                     <h2 className="text-4xl font-serif font-black italic tracking-tighter text-white uppercase leading-none">
                        Decryption <span className="text-[#D4AF37]">Form.</span>
                     </h2>
                     <p className="text-white/30 font-serif italic text-sm">Initializing "{selectedPlan.name}" uplink for ${selectedPlan.price}/mo.</p>
                  </div>

                  <form onSubmit={handleFormSubmit} className="space-y-8">
                     <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Contact Name</label>
                              <input 
                                type="text" required 
                                disabled={isProcessing}
                                className="w-full bg-black border border-white/10 p-5 text-white font-heading text-sm outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                                placeholder="Full Name" 
                                value={formData.contactName}
                                onChange={e => setFormData({...formData, contactName: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Company Name</label>
                              <input 
                                type="text" required 
                                disabled={isProcessing}
                                className="w-full bg-black border border-white/10 p-5 text-white font-heading text-sm outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                                placeholder="Business Identity" 
                                value={formData.businessName}
                                onChange={e => setFormData({...formData, businessName: e.target.value})}
                              />
                           </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Phone Number</label>
                              <input 
                                type="tel" required 
                                disabled={isProcessing}
                                className="w-full bg-black border border-white/10 p-5 text-white font-mono text-xs outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                                placeholder="+233..." 
                                value={formData.phoneNumber}
                                onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
                              />
                           </div>
                           <div className="space-y-1">
                              <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Website</label>
                              <input 
                                type="url" required 
                                disabled={isProcessing}
                                className="w-full bg-black border border-white/10 p-5 text-white font-mono text-xs outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                                placeholder="https://..." 
                                value={formData.website}
                                onChange={e => setFormData({...formData, website: e.target.value})}
                              />
                           </div>
                        </div>

                        <div className="space-y-1">
                           <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Email Address</label>
                           <input 
                             type="email" required 
                             disabled={isProcessing}
                             className="w-full bg-black border border-white/10 p-5 text-white font-mono text-xs outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                             placeholder="email@provider.com" 
                             value={formData.contactEmail}
                             onChange={e => setFormData({...formData, contactEmail: e.target.value})}
                           />
                        </div>

                        <div className="space-y-1">
                           <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Brand Tagline</label>
                           <input 
                             type="text" required 
                             disabled={isProcessing}
                             className="w-full bg-black border border-white/10 p-5 text-white font-heading text-sm italic outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5" 
                             placeholder="Your brand's mission in one line" 
                             value={formData.tagline}
                             onChange={e => setFormData({...formData, tagline: e.target.value})}
                           />
                        </div>

                        <div className="space-y-1">
                           <div className="flex justify-between items-end px-1">
                              <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">AD Description</label>
                              <span className={`font-mono text-[8px] font-black transition-colors ${adWords > 25 ? 'text-[#CE1126]' : 'text-emerald-500'}`}>
                                 {adWords} / 25 WORDS
                              </span>
                           </div>
                           <textarea 
                             required 
                             disabled={isProcessing}
                             rows={4}
                             className="w-full bg-black border border-white/10 p-5 text-white font-serif text-sm italic outline-none focus:border-[#D4AF37] focus:bg-white/5 transition-all placeholder:text-white/5 resize-none leading-relaxed" 
                             placeholder="Synthesize your value proposition for the Diaspora community..." 
                             value={formData.adDescription}
                             onChange={e => setFormData({...formData, adDescription: e.target.value})}
                           />
                        </div>
                     </div>

                     <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button 
                          type="submit" 
                          disabled={isProcessing}
                          className="flex-grow py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] hover:scale-[1.02] active:scale-95 transition-all shadow-2xl disabled:opacity-50"
                        >
                          {isProcessing ? 'SYNCHRONIZING...' : 'Establish Secure Tunnel →'}
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setSelectedPlan(null)}
                          disabled={isProcessing}
                          className="px-8 py-6 bg-white/5 border border-white/10 text-white font-heading font-black text-xs uppercase tracking-widest hover:bg-white/10 hover:border-white/30 active:scale-95 transition-all disabled:opacity-20"
                        >
                          Abort
                        </button>
                     </div>

                     <div className="flex justify-between items-center opacity-20 px-1 mt-4 group">
                        <Barcode className="h-4 transition-opacity group-hover:opacity-100" />
                        <span className="font-mono text-[7px] uppercase tracking-widest text-[#D4AF37] group-hover:text-white transition-colors">PayPal Secured Gateway</span>
                     </div>
                  </form>
                </>
              )}
           </div>
        </div>
      )}

      {/* PUBLIC TIER DISPLAY */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-y-auto invisible-scrollbar bg-[#050505] relative h-[70vh] lg:h-full shrink-0">
        <div className="flex-grow flex flex-col px-8 lg:px-24 pt-[30px] pb-32">
           <div className="space-y-4 mb-12">
              <div className="scale-75 lg:scale-100 origin-left opacity-0 pointer-events-none select-none" aria-hidden="true">
                 <Barcode className="mb-6" />
              </div>
              
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-[#D4AF37] animate-pulse shadow-[0_0_10px_#D4AF37]" />
                 <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-[#D4AF37] bg-[#D4AF37]/10 px-4 py-1 border border-[#D4AF37]/20 backdrop-blur-md">Ad Operations Hub</span>
              </div>
              
              <div className="pt-8 space-y-4">
                 <h3 className="text-3xl lg:text-5xl font-montserrat font-black uppercase text-white tracking-tighter leading-none">Circulation <span className="text-[#D4AF37]">Tiers.</span></h3>
                 <p className="font-serif italic text-white/40 text-lg group-hover:text-white/60 transition-colors">Secure your brand's presence in the property intelligence matrix.</p>
              </div>
           </div>

           <div className="grid gap-8">
              {(config.plans || []).map((plan) => (
                <div key={plan.id} className="group p-8 lg:p-10 bg-white/[0.02] border border-white/10 hover:border-[#D4AF37] hover:bg-white/[0.04] transition-all duration-500 relative overflow-hidden transform hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(212,175,55,0.05)]">
                   <div className="absolute top-0 right-0 w-12 h-12 bg-white/5 group-hover:bg-[#D4AF37]/20 transition-all duration-500" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
                   
                   <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10 border-b border-white/5 pb-8">
                      <div className="space-y-1">
                         <span className="font-mono text-[9px] text-[#D4AF37] uppercase tracking-[0.4em] font-black transition-colors group-hover:text-white">{plan.name}</span>
                         <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black tracking-tighter text-white transition-transform group-hover:scale-105 duration-500">${plan.price}</span>
                            <span className="font-serif italic text-sm text-white/20">/ month</span>
                         </div>
                      </div>
                      <button 
                        onClick={() => handleOpenForm(plan)}
                        className="w-full lg:w-auto px-10 py-5 bg-white text-black font-heading font-black text-[10px] uppercase tracking-widest hover:bg-[#D4AF37] hover:scale-105 active:scale-95 transition-all shadow-lg"
                      >
                        INITIALIZE →
                      </button>
                   </div>

                   <div className="space-y-6">
                      <div className="p-4 bg-black/40 border-l-2 border-[#D4AF37] group-hover:bg-black/60 transition-all">
                         <p className="font-serif italic text-[13px] leading-relaxed text-white/70 group-hover:text-white transition-colors">
                            "{plan.description}"
                         </p>
                      </div>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                         {plan.features.map((feat, i) => (
                           <li key={i} className="flex items-center gap-3 text-[9px] font-black uppercase text-white/40 tracking-widest group-hover:text-white/60 transition-colors">
                              <span className="text-[#D4AF37] group-hover:scale-150 transition-transform">■</span> {feat}
                           </li>
                         ))}
                      </ul>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-[#0a0a0a] heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12 group/header">
               <div className="scale-75 lg:scale-100 origin-left transition-transform group-hover/header:translate-x-2 duration-700"><Barcode className="mb-6 opacity-80" /></div>
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#CE1126] group-hover/header:w-16 transition-all duration-700" />
                  <span className="font-heading text-[10px] text-[#CE1126] uppercase tracking-[0.5em] font-black italic">Partnership / Scale</span>
               </div>
               <h2 className="text-[40px] lg:text-[75px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white transition-transform group-hover/header:-translate-y-1 duration-700">
                  {renderContrastedTitle(config.salesTitle || "Advertise with ASASE")}
               </h2>
               <p className="font-heading font-light text-xl lg:text-3xl text-white/60 leading-tight italic transition-colors group-hover/header:text-white/80">"{config.salesDescription}"</p>
            </div>
            
            <TacticalContentRenderer content={config.salesArticle} accentColor="#CE1126" />
            
            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default AdvertisingPage;