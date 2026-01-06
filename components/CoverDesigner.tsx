import React, { useState, useEffect } from 'react';
import { DynamicSlide, CoverConfig, SEOData } from '../types';
import { fetchCoverConfig, syncCoverConfigToSupabase } from '../services/supabaseClient';
import { renderContrastedTitle } from './EditorialUtils';

const DEFAULT_COVER: CoverConfig = {
  bgImage: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000',
  issueLabel: 'Issue 01: The Strategic Returnee',
  headlineMain: 'The Intelligence',
  headlineAccent: 'Edition.',
  description: 'Expert advice on land verification, construction costs, and reliable project management in Ghana.',
  featuredNodeId: 'intel-lab',
  buttonTitle: 'Open Dossier',
  buttonLink: '',
  seo: {
    searchTitle: "ASASE | Ghana Property Intelligence",
    metaDescription: "The authoritative guide for diaspora building in Ghana.",
    focusKeywords: ["Ghana", "Property", "Diaspora"],
    slug: "home"
  }
};

const CoverDesigner: React.FC = () => {
  const [config, setConfig] = useState<CoverConfig>(DEFAULT_COVER);
  const [publishedSlides, setPublishedSlides] = useState<DynamicSlide[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const saved = await fetchCoverConfig();
      if (saved) setConfig({ ...DEFAULT_COVER, ...saved });

      const localSlides = localStorage.getItem('asase_dynamic_slides');
      if (localSlides) {
        setPublishedSlides(JSON.parse(localSlides));
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    await syncCoverConfigToSupabase(config);
    window.dispatchEvent(new CustomEvent('asase_refresh_slides'));
    setIsSaving(false);
    alert("Cover Identity Grounded.");
  };

  const updateSEOField = (field: keyof SEOData, value: any) => {
    setConfig({ 
      ...config, 
      seo: { ...(config.seo || { focusKeywords: [], metaDescription: '', searchTitle: '', slug: 'home' }), [field]: value } 
    });
  };

  const getWordCount = (text: string) => text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const wordCount = getWordCount(config.description);

  const featuredNode = publishedSlides.find(s => s.id === config.featuredNodeId);

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 text-left pb-24">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Left Control Column */}
        <div className="w-full md:w-1/3 space-y-8 bg-[#111] border border-white/10 p-10 shadow-2xl">
          <div className="space-y-1">
             <label className="text-[9px] uppercase font-black text-[#D4AF37] tracking-widest">Cover Hero Background</label>
             <input 
               type="text" 
               className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37] font-mono"
               value={config.bgImage}
               onChange={e => setConfig({...config, bgImage: e.target.value})}
               placeholder="Enter Image URL..."
             />
          </div>

          <div className="space-y-1">
             <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Issue / Series Label</label>
             <input 
               type="text" 
               className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37]"
               value={config.issueLabel}
               onChange={e => setConfig({...config, issueLabel: e.target.value})}
             />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
               <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Headline (Main)</label>
               <input 
                 type="text" 
                 className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37]"
                 value={config.headlineMain}
                 onChange={e => setConfig({...config, headlineMain: e.target.value})}
               />
            </div>
            <div className="space-y-1">
               <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Headline (Accent)</label>
               <input 
                 type="text" 
                 className="w-full bg-black border border-white/20 p-4 text-[#D4AF37] text-xs outline-none focus:border-[#D4AF37]"
                 value={config.headlineAccent}
                 onChange={e => setConfig({...config, headlineAccent: e.target.value})}
               />
            </div>
          </div>

          <div className="space-y-1">
             <div className="flex justify-between items-end">
                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Edition Brief (25 Words)</label>
                <span className={`text-[8px] font-mono font-black ${wordCount > 25 ? 'text-[#CE1126]' : 'text-white/20'}`}>
                  {wordCount}/25 WORDS
                </span>
             </div>
             <textarea 
               className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37] h-24 font-serif italic"
               value={config.description}
               onChange={e => setConfig({...config, description: e.target.value})}
               placeholder="Enter edition summary..."
             />
          </div>

          <div className="space-y-1 pt-6 border-t border-white/5">
             <label className="text-[9px] uppercase font-black text-[#CE1126] tracking-widest">Featured Dossier / Node</label>
             <select 
               className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37] appearance-none"
               value={config.featuredNodeId}
               onChange={e => setConfig({...config, featuredNodeId: e.target.value})}
             >
               <option value="">Select Target Post...</option>
               {publishedSlides.map(s => (
                 <option key={s.id} value={s.id}>{s.label} - {s.sub}</option>
               ))}
             </select>
          </div>

          <div className="grid grid-cols-1 gap-6 pt-6 border-t border-white/5">
            <div className="space-y-1">
               <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Button Title</label>
               <input 
                 type="text" 
                 className="w-full bg-black border border-white/20 p-4 text-white text-xs outline-none focus:border-[#D4AF37]"
                 value={config.buttonTitle}
                 onChange={e => setConfig({...config, buttonTitle: e.target.value})}
                 placeholder="e.g. Open Dossier"
               />
            </div>
          </div>

          {/* SEO OPTIMIZATION TERMINAL FOR COVER */}
          <div className="pt-12 border-t border-white/5 space-y-8">
             <div className="flex items-center gap-4">
                <div className="h-[1px] w-8 bg-[#D4AF37]" />
                <h4 className="font-heading font-black text-[11px] uppercase tracking-[0.4em] text-[#D4AF37]">Home Page SEO Terminal</h4>
             </div>
             
             <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Search Title</label>
                  <input type="text" className="w-full bg-black border border-white/20 p-4 text-white font-serif italic" value={config.seo?.searchTitle || ''} onChange={e => updateSEOField('searchTitle', e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Meta Description</label>
                  <textarea className="w-full h-24 bg-black border border-white/10 p-4 text-white/60 text-xs italic leading-relaxed" value={config.seo?.metaDescription || ''} onChange={e => updateSEOField('metaDescription', e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Focus Keywords</label>
                  <input type="text" className="w-full bg-black border border-white/20 p-4 text-[#D4AF37] font-mono text-[10px]" value={config.seo?.focusKeywords?.join(', ') || ''} onChange={e => updateSEOField('focusKeywords', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} />
                </div>
             </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] transition-all shadow-2xl"
          >
            {isSaving ? 'SYNCHRONIZING...' : 'Apply Identity Change →'}
          </button>
        </div>

        {/* Right Preview Column */}
        <div className="w-full md:w-2/3 space-y-6">
           <div className="flex items-center gap-4">
              <div className="h-[1px] w-8 bg-white/20" />
              <span className="font-heading font-black text-[10px] text-white/20 uppercase tracking-[0.4em]">Landing Protocol Preview</span>
           </div>
           
           <div className="aspect-[16/9] w-full bg-black border border-white/10 relative overflow-hidden group">
              <img src={config.bgImage} className="absolute inset-0 w-full h-full object-cover opacity-30 brightness-75" alt="Preview" />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
              
              <div className="absolute inset-0 p-12 flex flex-col justify-center text-left">
                <div className="space-y-4 max-w-lg">
                   <div className="flex items-center gap-3"><div className="h-[1px] w-6 bg-[#CE1126]"/><span className="text-[8px] font-black uppercase text-[#CE1126] tracking-widest">{config.issueLabel}</span></div>
                   <h2 className="font-serif font-black italic text-5xl leading-[0.9] text-white">
                     {config.headlineMain} <span className="text-[#D4AF37]">{config.headlineAccent}</span>
                   </h2>
                   <p className="font-heading font-light text-sm text-white/60 italic leading-snug">
                     {config.description || featuredNode?.sub || "Strategic intelligence synthesized for the Diaspora."}
                   </p>
                   <div className="pt-4">
                     <button className="px-8 py-3 bg-white text-black font-heading font-black text-[9px] uppercase tracking-widest">
                       {config.buttonTitle || 'Open Dossier'} →
                     </button>
                   </div>
                </div>
              </div>
              <div className="scan-line opacity-10" />
           </div>
        </div>
      </div>
    </div>
  );
};

export default CoverDesigner;