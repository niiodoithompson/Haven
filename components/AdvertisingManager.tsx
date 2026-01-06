
import React, { useState, useEffect } from 'react';
import { AdvertisingConfig, SEOData } from '../types';
import { fetchAdvertisingConfig, syncAdvertisingConfigToSupabase } from '../services/supabaseClient';
import { Barcode } from './EditorialUtils';

const DEFAULT_AD_CONFIG: AdvertisingConfig = {
  salesTitle: "The Diaspora Matrix",
  salesDescription: "Scale your brand within the world's most authoritative returnee property community.",
  salesArticle: "ASASE provides a unique, high-trust environment for brands targeting the West African diaspora. Our readers are high-net-worth individuals actively looking to build, invest, and relocate. \n\nBy advertising in our digital magazine, you place your service at the point of decision. Whether it's through spotlight articles or integration into our AI expert terminals, your brand becomes a grounded node in their development journey.",
  plans: [
    { 
      id: 'full-terminal', 
      name: 'Full-Spectrum Terminal', 
      price: '199', 
      description: "Deploy your entire digital headquarters within our matrix for maximum immersive authority and direct engagement.", 
      features: ['Full Website Integration', 'Immersive Browser View', 'Direct Command Link'],
      paypalPlanId: 'P-FULL'
    },
    { 
      id: 'portal-cluster', 
      name: 'Strategic Portal Cluster', 
      price: '99', 
      description: "Secure prioritized links within our curated website matrix, connecting returnees directly to your essential services.", 
      features: ['Left Column Portal List', 'Editorial Context Wrap', 'Network Referral Sync'],
      paypalPlanId: 'P-CLUSTER'
    },
    { 
      id: 'ad-article', 
      name: 'Visual Spotlight Dossier', 
      price: '99', 
      description: "High-impact image sequencing paired with narrative intelligence, placing your brand at the heart of circulation.", 
      features: ['Rotating Visual Gallery', 'Spotlight Article Spread', 'Mobile First Logic'],
      paypalPlanId: 'P-ADART'
    },
    { 
      id: 'elite-uplink', 
      name: 'Elite Integrated Uplink', 
      price: '199', 
      description: "Professional editorial profiling synchronized with a live website portal for seamless conversion and high-trust vetting.", 
      features: ['Double Column Spread', 'Live Terminal Uplink', 'Executive Brand Profile'],
      paypalPlanId: 'P-ELITE'
    },
    { 
      id: 'narrative-spread', 
      name: 'Narrative Impact Spread', 
      price: '179', 
      description: "Dominate the narrative with a dedicated promotional write-up anchored by bold visual advertising brand assets.", 
      features: ['Deep Narrative Profiling', 'Static Ad Anchoring', 'SEO Sentinel Indexing'],
      paypalPlanId: 'P-SPREAD'
    }
  ],
  seo: {
    searchTitle: "Advertise with ASASE | Reach Diaspora Property Investors",
    metaDescription: "Connect with high-net-worth diaspora builders and returnees. Showcase your brand in Ghana's leading property intelligence magazine.",
    focusKeywords: ["Advertise Ghana", "Diaspora Marketing", "Property Ads"],
    slug: "advertise"
  }
};

const AdvertisingManager: React.FC = () => {
  const [config, setConfig] = useState<AdvertisingConfig>(DEFAULT_AD_CONFIG);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const saved = await fetchAdvertisingConfig();
      if (saved) setConfig(prev => ({ ...prev, ...saved }));
    };
    load();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    await syncAdvertisingConfigToSupabase(config);
    window.dispatchEvent(new CustomEvent('asase_refresh_advertising'));
    setIsSaving(false);
    alert("Ad Matrix Grounded.");
  };

  const updateSEOField = (field: keyof SEOData, value: any) => {
    setConfig({ 
      ...config, 
      seo: { ...(config.seo || { focusKeywords: [], metaDescription: '', searchTitle: '', slug: 'advertise' }), [field]: value } 
    });
  };

  const getWordCount = (text: string) => text.trim() === '' ? 0 : text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 text-left pb-24">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Sales Config */}
        <div className="w-full md:w-1/2 space-y-8 bg-[#111] border border-white/10 p-10 shadow-2xl">
          <div className="space-y-2 border-b border-white/5 pb-6">
             <h3 className="text-[10px] font-black uppercase text-[#CE1126] tracking-widest">Sales Narrative Config</h3>
             <p className="text-[8px] text-white/20 uppercase tracking-widest italic">Configure the right column editorial page.</p>
          </div>

          <div className="space-y-6">
             <div className="space-y-1">
                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Main Sales Title</label>
                <input type="text" className="w-full bg-black border border-white/20 p-4 text-white text-xs" value={config.salesTitle} onChange={e => setConfig({...config, salesTitle: e.target.value})} />
             </div>
             <div className="space-y-1">
                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Brief Impact Statement</label>
                <textarea className="w-full h-24 bg-black border border-white/20 p-4 text-white text-xs font-serif italic" value={config.salesDescription} onChange={e => setConfig({...config, salesDescription: e.target.value})} />
             </div>
             <div className="space-y-1">
                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Full Sales Article</label>
                <textarea className="w-full h-64 bg-black border border-white/20 p-4 text-emerald-500 font-mono text-[10px]" value={config.salesArticle} onChange={e => setConfig({...config, salesArticle: e.target.value})} />
             </div>
          </div>

          {/* SEO SECTION FOR ADVERTISING PAGE */}
          <div className="pt-12 border-t border-white/5 space-y-8">
             <div className="flex items-center gap-4">
                <div className="h-[1px] w-8 bg-[#CE1126]" />
                <h4 className="font-heading font-black text-[11px] uppercase tracking-[0.4em] text-[#CE1126]">Ad Page SEO Terminal</h4>
             </div>
             
             <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Search Title</label>
                  <input type="text" className="w-full bg-black border border-white/20 p-4 text-white font-serif italic" value={config.seo?.searchTitle || ''} onChange={e => updateSEOField('searchTitle', e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Meta Description</label>
                  <textarea className="w-full h-24 bg-black border border-white/20 p-4 text-white/60 text-xs italic leading-relaxed" value={config.seo?.metaDescription || ''} onChange={e => updateSEOField('metaDescription', e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Focus Keywords</label>
                  <input type="text" className="w-full bg-black border border-white/20 p-4 text-[#D4AF37] font-mono text-[10px]" value={config.seo?.focusKeywords?.join(', ') || ''} onChange={e => updateSEOField('focusKeywords', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
                </div>
             </div>
          </div>
        </div>

        {/* Pricing Matrix Config */}
        <div className="w-full md:w-1/2 space-y-8">
           <div className="space-y-8">
              {(config.plans || []).map((plan, idx) => (
                <div key={plan.id} className="bg-black border border-white/10 p-8 space-y-6 relative group">
                   <div className="absolute top-0 right-0 w-8 h-8 bg-white/5 group-hover:bg-[#D4AF37]/40 transition-colors" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[8px] uppercase font-black text-white/20">Plan Name</label>
                        <input type="text" className="w-full bg-white/5 border border-white/10 p-3 text-white text-[10px] font-black uppercase" value={plan.name} onChange={e => {
                          const p = [...config.plans]; p[idx].name = e.target.value; setConfig({...config, plans: p});
                        }} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] uppercase font-black text-[#D4AF37]">Monthly Cost (USD)</label>
                        <input type="text" className="w-full bg-white/5 border border-white/10 p-3 text-[#D4AF37] text-[10px] font-black" value={plan.price} onChange={e => {
                          const p = [...config.plans]; p[idx].price = e.target.value; setConfig({...config, plans: p});
                        }} />
                      </div>
                   </div>

                   <div className="space-y-1">
                      <div className="flex justify-between items-end">
                         <label className="text-[8px] uppercase font-black text-white/20">Widget Description (Strictly 15 Words)</label>
                         <span className={`text-[7px] font-mono font-bold ${getWordCount(plan.description) !== 15 ? 'text-[#CE1126]' : 'text-emerald-500'}`}>
                            {getWordCount(plan.description)}/15 WORDS
                         </span>
                      </div>
                      <textarea className="w-full h-20 bg-white/5 border border-white/10 p-3 text-white text-[10px] font-serif italic" value={plan.description} onChange={e => {
                        const p = [...config.plans]; p[idx].description = e.target.value; setConfig({...config, plans: p});
                      }} />
                   </div>
                </div>
              ))}
           </div>

           <button 
             onClick={handleSave}
             disabled={isSaving}
             className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] transition-all shadow-2xl"
           >
             {isSaving ? 'SYNCHRONIZING...' : 'Apply Ad Logic Change →'}
           </button>
        </div>
      </div>
    </div>
  );
};

export default AdvertisingManager;
