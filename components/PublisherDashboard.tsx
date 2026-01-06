
import React, { useState, useEffect, useRef } from 'react';
import { DynamicSlide, TemplateType, IntelligenceCategory, SEOData, ClusterCategory, WebCluster, PremiumAgent, AgentUplinks } from '../types';
import { automateTemplateContent } from '../services/geminiService';
import { syncSlidesToSupabase } from '../services/supabaseClient';

const TEMPLATES: { type: TemplateType; name: string; icon: string; description: string }[] = [
  { type: 'premium_agent', name: 'Expert Profile', icon: '🤖', description: 'Create a neural specialist with custom B&W terminal and voice sync.' },
  { type: 'forensic_blog', name: 'Blog Article', icon: '📄', description: 'A long-form professional guide for complex building topics.' },
  { type: 'academy_course', name: 'Start Course', icon: '🎓', description: 'A curriculum layout for educational building content.' },
  { type: 'video_gallery', name: 'Video Feed', icon: '🎥', description: 'Curate a collection of site tours and instructional videos.' },
  { type: 'blog_articles', name: 'Ad & Article', icon: '📰', description: 'A standard magazine article with a beautiful sliding photo gallery.' },
  { type: 'web_slideshow', name: 'Web Cluster', icon: '💻', description: 'Independent portal clusters with categorized standalone links.' },
  { type: 'portal_slideshow', name: 'Portal Cluster', icon: '🖥️', description: 'Slideshow terminal with unlimited portal nodes and editorial context.' },
  { type: 'iframe_terminal', name: 'Web Terminal', icon: '🌐', description: 'Single-frame terminal with technical editorial context.' },
  { type: 'full_terminal', name: 'Full Terminal', icon: '🖥️', description: 'Full-width browser view for immersive portal experiences.' },
  { type: 'cost_estimator', name: 'Web App', icon: '📱', description: 'Interactive tools and calculators for project modeling.' },
  { type: 'contact_page', name: 'Contact Page', icon: '📞', description: 'Branded contact form template with Resend email gateway uplink.' }
];

const CLUSTER_CATEGORIES: ClusterCategory[] = ['Land Portals', 'Financial Nodes', 'Gov Services', 'Vendor Matrix', 'Market Data'];
const DEFAULT_CATEGORIES: IntelligenceCategory[] = ['Legal', 'Finance', 'Construction', 'Infrastructure'];

const TacticalTextEditor: React.FC<{ 
  value: string | string[]; 
  onChange: (val: string | string[]) => void; 
  label: string; 
  placeholder?: string;
  rows?: number;
  isArray?: boolean;
}> = ({ value, onChange, label, placeholder, rows = 10, isArray = false }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const displayValue = Array.isArray(value) ? value.join('\n\n') : value;

  const handleInternalChange = (newVal: string) => {
    if (isArray) {
      onChange(newVal.split(/\n\n+/).map(s => s.trim()).filter(Boolean));
    } else {
      onChange(newVal);
    }
  };

  const insertTag = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;
    const selection = currentText.substring(start, end);
    const replacement = prefix + (selection || 'TEXT_NODE') + suffix;
    
    const newVal = currentText.substring(0, start) + replacement + currentText.substring(end);
    handleInternalChange(newVal);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + prefix.length, start + prefix.length + (selection ? selection.length : 9));
      }
    }, 0);
  };

  return (
    <div className="space-y-2 group">
      <div className="flex justify-between items-end">
        <label className="text-[9px] uppercase font-black text-white/40 tracking-widest block">{label}</label>
        <div className="flex gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity">
           <button type="button" onClick={() => insertTag('## ')} className="px-2 py-1 bg-white/5 border border-white/10 text-[8px] font-black uppercase text-white hover:bg-white hover:text-black transition-all">H3</button>
           <button type="button" onClick={() => insertTag('<b>', '</b>')} className="px-2 py-1 bg-white/5 border border-white/10 text-[8px] font-black uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black transition-all">Bold</button>
           <button type="button" onClick={() => insertTag('* ')} className="px-2 py-1 bg-white/5 border border-white/10 text-[8px] font-black uppercase text-[#006B3F] hover:bg-[#006B3F] hover:text-white transition-all">List</button>
           <button type="button" onClick={() => insertTag('> ')} className="px-2 py-1 bg-white/5 border border-white/10 text-[8px] font-black uppercase text-[#CE1126] hover:bg-[#CE1126] hover:text-white transition-all">Quote</button>
        </div>
      </div>
      <textarea 
        ref={textareaRef}
        className="w-full bg-[#050505] border border-white/10 p-5 text-emerald-500/90 font-mono text-sm leading-relaxed outline-none focus:border-[#D4AF37] transition-all shadow-inner" 
        rows={rows}
        placeholder={placeholder}
        value={displayValue || ''} 
        onChange={e => handleInternalChange(e.target.value)} 
      />
      {isArray && <p className="text-[8px] text-white/20 italic">Paragraphs separated by double-newlines become array elements.</p>}
    </div>
  );
};

const UnsplashHelper: React.FC<{ onGenerated: (url: string) => void }> = ({ onGenerated }) => {
  const [show, setShow] = useState(false);
  const [keyword, setKeyword] = useState('');

  const handleApply = () => {
    if (!keyword) return;
    const formatted = keyword.trim().replace(/\s+/g, ',');
    const url = `https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000&sig=${Math.random()}&kw=${formatted}`;
    onGenerated(url);
    setShow(false);
    setKeyword('');
  };

  return (
    <div className="relative">
      <button 
        type="button"
        onClick={() => setShow(!show)}
        className="flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-white/5 hover:bg-white/10 transition-all rounded-sm group"
      >
        <span className="text-[10px] grayscale group-hover:grayscale-0">📸</span>
        <span className="font-heading font-black text-[8px] uppercase tracking-widest text-white/40 group-hover:text-white">Assets</span>
      </button>
      
      {show && (
        <div className="absolute bottom-full mb-2 left-0 z-[200] w-64 bg-black border border-white/20 p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
           <div className="space-y-3">
              <label className="text-[8px] uppercase font-black text-[#D4AF37] tracking-widest block">Input Asset Keyword</label>
              <input 
                type="text" 
                placeholder="e.g. Accra, Construction..."
                className="w-full bg-white/5 border border-white/10 p-2 text-white text-xs outline-none focus:border-[#D4AF37]"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleApply()}
              />
              <div className="flex gap-2">
                <button onClick={handleApply} className="flex-grow py-2 bg-white text-black font-heading font-black text-[9px] uppercase tracking-widest hover:bg-[#D4AF37] transition-all">Apply</button>
                <button onClick={() => setShow(false)} className="px-3 py-2 bg-white/5 text-white/40 font-heading font-black text-[9px] uppercase tracking-widest hover:bg-white hover:text-black">Cancel</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

interface PublisherDashboardProps {
  initialSlide?: DynamicSlide | null;
  onFinished?: () => void;
}

const PublisherDashboard: React.FC<PublisherDashboardProps> = ({ initialSlide, onFinished }) => {
  const [editingSlide, setEditingSlide] = useState<Partial<DynamicSlide> | null>(initialSlide || null);
  const [editMode, setEditMode] = useState<'manual' | 'automation'>('manual');
  const [automationDirective, setAutomationDirective] = useState('');
  const [isAutomating, setIsAutomating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    if (initialSlide) setEditingSlide(initialSlide);
  }, [initialSlide]);

  const startNewSlide = (template: TemplateType) => {
    let initialData: any = {};
    if (template === 'iframe_terminal') initialData = { title: 'Terminal Title', editorialTag: 'Registry / Portal', url: 'https://www.lc.gov.gh/', description: 'Editorial context for this specific portal node...' };
    if (template === 'full_terminal') initialData = { title: 'Immersive Portal', editorialTag: 'Source / Terminal', url: 'https://www.lc.gov.gh/' };
    if (template === 'web_slideshow') initialData = { title: 'New Web Cluster', editorialTag: 'Intelligence Cluster', description: 'A curated cluster of strategic portals...', category: CLUSTER_CATEGORIES[0], slides: [{ title: 'Primary Portal', url: 'https://www.lc.gov.gh/' }], sheetUrl: '' };
    if (template === 'portal_slideshow') initialData = { title: 'New Portal Cluster', editorialTag: 'Registry / Cluster', article: 'Enter tactical article content here...', category: CLUSTER_CATEGORIES[0], slides: [{ title: 'Primary Portal', url: 'https://www.lc.gov.gh/' }], sheetUrl: '' };
    if (template === 'forensic_blog') initialData = { title: 'Editorial Dossier', editorialTag: 'Dossier / Decree', overlayTitle: 'Title Reveal', overlayDescription: 'A concise 15-word impact statement summarizing the forensic findings of this heritage intelligence dossier.', content: ['First section content...', 'Second section content...'], bgImage: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000' };
    if (template === 'video_gallery') initialData = { title: 'Editorial Title', editorialTag: 'Media / Archive', description: 'Editorial context for the video collection...', overlayTitle: 'Visual Feed', overlayDescription: 'A concise 15-word mission summary defining the visual outcome of this intelligence video gallery node.', bgImage: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000', videos: [{ title: 'Initial Feed', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', isFeatured: true }] };
    if (template === 'academy_course') initialData = { title: 'Course Masterclass', editorialTag: 'Curriculum / Grounding', overlayTitle: 'Impact Visual', overlayDescription: 'A concise 15-word mission summary defining the outcome of this academy masterclass for the user.', description: 'Long form editorial description for the right column course overview...', imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000', level: 'Beginner', isPaid: false, price: '0.00', modules: [{ title: 'Module 01', duration: '30m', description: 'Intro...' }] };
    if (template === 'blog_articles') initialData = { title: 'Editorial Title', editorialTag: 'Editorial / Spotlight', article: 'Long narrative for the right column...', slides: [{ title: 'Promo Headline', description: 'Enter 15-word promo brief...', imageUrl: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000', buttonLabel: 'Explore Node', buttonLink: '#' }] };
    if (template === 'cost_estimator') initialData = { title: 'Ghana Home Build AI', editorialTag: 'Building Intelligence / Analysis', article: 'Technical editorial context for the calculator app...' };
    if (template === 'contact_page') initialData = { title: 'Establish Direct Uplink', editorialTag: 'Communications / Hub', description: 'Tactical communication link mission brief...', bgImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000' };

    if (template === 'premium_agent') {
      initialData = {
        enabled: true,
        name: 'New Agent Operative',
        title: 'Neural Liaison Specialist',
        editorialTag: 'Neural Terminal / Direct Link',
        description: 'A strictly fifteen word expert summary outlining the specific intelligence mission of this tactical neural node.',
        imageUrl: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&q=80&w=600',
        painPoint: 'Structural uncertainty.',
        logic: 'Neural verification.',
        outcome: 'Grounded projects.',
        systemInstruction: 'You are an autonomous intelligence agent...',
        tools: { webScraping: true, googleSearch: true, googleMaps: true, fileAnalysis: true },
        uplinks: { websiteUrls: [], googleSheets: [], googleDrive: [], uploadedPdfs: [], webhooks: [], mcpServers: [] },
        voice: { enabled: true, voiceName: 'Kore', pitch: 1, rate: 1 }
      };
    }

    setEditingSlide({ 
      id: `node_${Date.now()}`, 
      template, 
      label: template === 'premium_agent' ? 'Operative' : 'New Node', 
      sub: 'Pending Protocol', 
      category: DEFAULT_CATEGORIES[0], 
      accentColor: '#D4AF37', 
      published: true, 
      isPaid: false, 
      price: '0.00', 
      createdAt: Date.now(), 
      data: initialData,
      seo: { focusKeywords: [], metaDescription: '', searchTitle: '', slug: '' }
    });
  };

  const updateDataField = (field: string, value: any) => {
    if (editingSlide?.data) {
      setEditingSlide({ ...editingSlide, data: { ...editingSlide.data, [field]: value } });
    }
  };

  const updateSEOField = (field: keyof SEOData, value: any) => {
    if (editingSlide) {
      setEditingSlide({ 
        ...editingSlide, 
        seo: { ...(editingSlide.seo || { focusKeywords: [], metaDescription: '', searchTitle: '', slug: '' }), [field]: value } 
      });
    }
  };

  const handlePublishMain = async () => {
    if (!editingSlide?.id) return;
    setIsPublishing(true);
    
    const savedLocal = localStorage.getItem('asase_dynamic_slides');
    const existingNodes: DynamicSlide[] = savedLocal ? JSON.parse(savedLocal) : [];
    
    const finalNode = { ...editingSlide } as DynamicSlide;
    const updated = [finalNode, ...existingNodes.filter(s => s.id !== editingSlide.id)];
    
    localStorage.setItem('asase_dynamic_slides', JSON.stringify(updated));
    
    try {
      await syncSlidesToSupabase(updated);
    } catch (e) {
      console.error("Cloud Matrix Sync Failed.");
    }

    window.dispatchEvent(new CustomEvent('asase_refresh_slides'));
    setIsPublishing(false);
    setEditingSlide(null);
    if (onFinished) onFinished();
  };

  const runAutomation = async () => {
    if (!automationDirective || !editingSlide) return;
    setIsAutomating(true);
    try {
      const result = await automateTemplateContent(editingSlide.template!, automationDirective);
      const { seo, ...contentData } = result;
      setEditingSlide({ 
        ...editingSlide, 
        data: contentData, 
        seo: seo || editingSlide.seo, 
        label: contentData.title || editingSlide.label 
      });
      setEditMode('manual');
      setAutomationDirective('');
    } catch (e) {
      alert("CrewAI Agent failed to synthesize node.");
    } finally {
      setIsAutomating(false);
    }
  };

  const addListItem = (field: string, newItem: any) => {
    const current = editingSlide?.data?.[field] || [];
    updateDataField(field, [...current, newItem]);
  };

  const removeListItem = (field: string, index: number) => {
    const current = editingSlide?.data?.[field] || [];
    updateDataField(field, current.filter((_: any, i: number) => i !== index));
  };

  const updateListItem = (field: string, index: number, itemUpdate: any) => {
    const current = [...(editingSlide?.data?.[field] || [])];
    current[index] = { ...current[index], ...itemUpdate };
    updateDataField(field, current);
  };

  const getWordCount = (text: string) => text ? text.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      {!editingSlide ? (
        <div className="p-4 lg:p-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {TEMPLATES.map(t => (
              <button key={t.type} onClick={() => startNewSlide(t.type)} className="group p-8 lg:p-10 bg-[#111] border border-white/10 hover:border-[#D4AF37] text-left transition-all shadow-xl">
                 <span className="text-4xl block mb-6 group-hover:scale-110 transition-transform">{t.icon}</span>
                 <h3 className="font-heading font-black text-[11px] uppercase text-white tracking-widest">{t.name}</h3>
                 <p className="font-serif italic text-xs text-white/40 mt-3 leading-relaxed">{t.description}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start p-4 lg:p-12">
          {/* LEFT CONFIG COLUMN */}
          <div className="lg:col-span-3 space-y-6 text-left">
            <div className="p-6 lg:p-10 bg-[#111] border border-white/10 space-y-8 shadow-2xl">
              <div className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest">Node Label (TOC)</label>
                  <input type="text" className="w-full bg-black border border-white/20 px-4 py-4 text-white text-sm outline-none focus:border-[#D4AF37]" value={editingSlide.label} onChange={e => setEditingSlide({...editingSlide, label: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest">Sub Headline</label>
                  <input type="text" className="w-full bg-black border border-white/20 px-4 py-4 text-white text-sm outline-none focus:border-[#D4AF37]" value={editingSlide.sub} onChange={e => setEditingSlide({...editingSlide, sub: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest">Category</label>
                  <input list="categories-list" className="w-full bg-black border border-white/20 px-4 py-4 text-white text-sm outline-none focus:border-[#D4AF37]" value={editingSlide.category} onChange={e => setEditingSlide({...editingSlide, category: e.target.value})} />
                  <datalist id="categories-list">
                    {DEFAULT_CATEGORIES.map(cat => <option key={cat} value={cat} />)}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-white/20 tracking-widest">Accent Vector</label>
                  <div className="flex gap-2">
                    {['#CE1126', '#D4AF37', '#006B3F', '#FFFFFF'].map(c => (
                      <button key={c} onClick={() => setEditingSlide({...editingSlide, accentColor: c})} className={`w-6 h-6 border ${editingSlide.accentColor === c ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                   <div className="flex items-center justify-between">
                      <label className="text-[9px] uppercase font-black text-[#CE1126] tracking-widest">Access Protocol</label>
                      <div className="flex gap-2">
                         <button onClick={() => setEditingSlide({...editingSlide, isPaid: false})} className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border transition-all ${!editingSlide.isPaid ? 'bg-white text-black' : 'text-white/20 border-white/10'}`}>FREE</button>
                         <button onClick={() => setEditingSlide({...editingSlide, isPaid: true})} className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border transition-all ${editingSlide.isPaid ? 'bg-[#D4AF37] text-black' : 'text-white/20 border-white/10'}`}>PAID</button>
                      </div>
                   </div>
                   {editingSlide.isPaid && (
                     <div className="space-y-2 animate-in fade-in">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Price (USD)</label>
                        <input type="text" className="w-full bg-black border border-white/20 px-4 py-4 text-[#D4AF37] font-black text-sm outline-none focus:border-[#D4AF37]" value={editingSlide.price} onChange={e => setEditingSlide({...editingSlide, price: e.target.value})} />
                     </div>
                   )}
                </div>
              </div>
              
              <div className="pt-10 border-t border-white/5 space-y-4">
                <button onClick={handlePublishMain} disabled={isPublishing} className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] transition-all disabled:opacity-50">
                  {isPublishing ? 'PUBLISHING...' : 'Publish Node →'}
                </button>
                <button onClick={() => setEditingSlide(null)} className="w-full py-4 text-white/40 uppercase font-black text-[9px] hover:text-[#CE1126]">Abort Session</button>
              </div>
            </div>
          </div>

          {/* RIGHT EDITOR COLUMN */}
          <div className="lg:col-span-9 bg-[#111] border border-white/10 p-6 lg:p-12 shadow-2xl min-h-[600px] text-left">
             <div className="flex border-b border-white/5 bg-black/40 mb-12">
               <button onClick={() => setEditMode('manual')} className={`px-8 py-4 font-heading font-black text-[10px] uppercase tracking-widest transition-all relative ${editMode === 'manual' ? 'text-white' : 'text-white/30'}`}>Manual Input {editMode === 'manual' && <div className="absolute bottom-0 left-0 w-full h-1 bg-white" />}</button>
               <button onClick={() => setEditMode('automation')} className={`px-8 py-4 font-heading font-black text-[10px] uppercase tracking-widest transition-all relative ${editMode === 'automation' ? 'text-[#D4AF37]' : 'text-white/30'}`}>CrewAI Automation {editMode === 'automation' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#D4AF37]" />}</button>
             </div>

             <div className="space-y-16 animate-in fade-in">
               {editMode === 'automation' ? (
                 <div className="p-8 lg:p-12 space-y-12">
                    <textarea className="w-full h-40 bg-[#050505] border border-white/10 p-8 text-emerald-500 font-mono text-lg outline-none focus:border-[#D4AF37] shadow-inner" placeholder="Mission Directive for Agentic Crew..." value={automationDirective} onChange={e => setAutomationDirective(e.target.value)} />
                    <button onClick={runAutomation} disabled={isAutomating || !automationDirective} className="w-full py-8 bg-white text-black font-heading font-black text-sm uppercase tracking-[0.4em] hover:bg-[#D4AF37] transition-all">
                      {isAutomating ? 'SYNTHESIZING...' : 'DEPLOY AGENTS →'}
                    </button>
                 </div>
               ) : (
                 <div className="space-y-16">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
                        <div className="space-y-12">
                          {/* Visual Assets Section */}
                          <div className="space-y-8">
                              <h4 className="font-heading font-black text-[10px] uppercase tracking-widest text-[#D4AF37]">Visual Assets</h4>
                              <div className="p-6 lg:p-8 bg-black/40 border border-white/5 space-y-6">
                                  {editingSlide.template === 'blog_articles' ? (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                                          <span className="text-[8px] uppercase font-black text-white/20">Promotion Slide Matrix</span>
                                          <button 
                                              onClick={() => addListItem('slides', { title: 'New Promo', description: '', imageUrl: '', buttonLabel: 'Explore', buttonLink: '#' })}
                                              className="px-3 py-1 bg-[#D4AF37] text-black text-[7px] font-black uppercase tracking-widest hover:bg-white transition-all"
                                          >+ Add Slide</button>
                                        </div>
                                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                          {(editingSlide.data.slides || []).map((slide: any, idx: number) => (
                                            <div key={idx} className="p-5 bg-black/60 border border-white/10 space-y-4 relative group hover:border-[#D4AF37] transition-all">
                                                <button onClick={() => removeListItem('slides', idx)} className="absolute top-2 right-2 text-white/10 hover:text-[#CE1126] transition-colors text-sm font-black">×</button>
                                                
                                                <div className="space-y-1">
                                                  <label className="text-[7px] uppercase font-black text-white/20">Asset Source URL</label>
                                                  <div className="flex gap-2">
                                                      <input type="text" className="flex-grow bg-black border border-white/10 p-2 text-emerald-500 font-mono text-[9px] outline-none" value={slide.imageUrl} onChange={e => updateListItem('slides', idx, { imageUrl: e.target.value })} />
                                                      <UnsplashHelper onGenerated={(url) => updateListItem('slides', idx, { imageUrl: url })} />
                                                  </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                  <div className="space-y-1">
                                                      <label className="text-[7px] uppercase font-black text-white/20">Promo Title</label>
                                                      <input type="text" className="w-full bg-black border border-white/10 p-2 text-white text-[9px] outline-none" value={slide.title} onChange={e => updateListItem('slides', idx, { title: e.target.value })} />
                                                  </div>
                                                  <div className="space-y-1">
                                                      <label className="text-[7px] uppercase font-black text-white/20">CTA Link</label>
                                                      <input type="text" className="w-full bg-black border border-white/10 p-2 text-white text-[9px] font-mono outline-none" value={slide.buttonLink || slide.link} onChange={e => updateListItem('slides', idx, { buttonLink: e.target.value })} />
                                                  </div>
                                                </div>

                                                <div className="space-y-1">
                                                  <div className="flex justify-between items-center px-1">
                                                      <label className="text-[7px] uppercase font-black text-white/20">Promo Brief (15 Words)</label>
                                                      <span className={`text-[7px] font-mono font-bold ${getWordCount(slide.description) > 15 ? 'text-[#CE1126]' : 'text-white/10'}`}>
                                                        {getWordCount(slide.description)}/15 WORDS
                                                      </span>
                                                  </div>
                                                  <textarea 
                                                      className="w-full h-20 bg-black border border-white/10 p-2 text-white/70 text-[9px] font-serif italic leading-relaxed outline-none focus:border-[#D4AF37]" 
                                                      value={slide.description} 
                                                      onChange={e => updateListItem('slides', idx, { description: e.target.value })} 
                                                  />
                                                </div>
                                            </div>
                                          ))}
                                        </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-6">
                                        <div className="space-y-1">
                                          <label className="text-[8px] uppercase font-black text-white/20">Hero Image URL</label>
                                          <input type="text" className="w-full bg-black border border-white/10 p-4 text-white text-xs font-mono" value={editingSlide.data.bgImage || editingSlide.data.imageUrl || ''} onChange={e => {
                                              updateDataField(editingSlide.template === 'forensic_blog' || editingSlide.template === 'video_gallery' || editingSlide.template === 'contact_page' || editingSlide.template === 'academy_course' ? 'bgImage' : 'imageUrl', e.target.value);
                                          }} />
                                          <UnsplashHelper onGenerated={(url) => updateDataField(editingSlide.template === 'forensic_blog' || editingSlide.template === 'video_gallery' || editingSlide.template === 'contact_page' || editingSlide.template === 'academy_course' ? 'bgImage' : 'imageUrl', url)} />
                                        </div>
                                        {(editingSlide.template === 'forensic_blog' || editingSlide.template === 'video_gallery' || editingSlide.template === 'academy_course') && (
                                          <div className="space-y-6 pt-6 border-t border-white/5">
                                            <div className="space-y-1">
                                              <label className="text-[8px] uppercase font-black text-white/20">Overlay Title</label>
                                              <input type="text" className="w-full bg-black border border-white/10 p-4 text-white font-serif italic" value={editingSlide.data.overlayTitle} onChange={e => updateDataField('overlayTitle', e.target.value)} />
                                            </div>
                                            <div className="space-y-1">
                                              <label className="text-[8px] uppercase font-black text-white/20">Overlay Brief (15 Words)</label>
                                              <textarea className="w-full bg-black border border-white/10 p-4 text-white text-xs font-serif italic leading-relaxed" value={editingSlide.data.overlayDescription} onChange={e => updateDataField('overlayDescription', e.target.value)} />
                                            </div>
                                          </div>
                                        )}
                                    </div>
                                  )}
                              </div>
                          </div>

                          {/* Technical Handshake for Terminal Templates */}
                          {(editingSlide.template === 'iframe_terminal' || editingSlide.template === 'full_terminal') && (
                              <div className="space-y-8">
                                <h4 className="font-heading font-black text-[10px] uppercase tracking-widest text-[#006B3F]">Technical Handshake</h4>
                                <div className="p-6 lg:p-8 bg-black/40 border border-white/5 space-y-4">
                                    <div className="space-y-1">
                                      <label className="text-[8px] uppercase font-black text-white/20">Target Resource URL</label>
                                      <input 
                                        type="text" 
                                        className="w-full bg-black border border-white/10 p-4 text-emerald-500 font-mono text-xs outline-none focus:border-emerald-500" 
                                        value={editingSlide.data.url || ''} 
                                        onChange={e => updateDataField('url', e.target.value)} 
                                        placeholder="https://..."
                                      />
                                    </div>
                                </div>
                              </div>
                          )}

                          {/* Portal Nodes Manager for Slideshows */}
                          {(editingSlide.template === 'web_slideshow' || editingSlide.template === 'portal_slideshow') && (
                            <div className="space-y-8">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-heading font-black text-[10px] uppercase tracking-widest text-[#006B3F]">Portal Nodes</h4>
                                  <button 
                                    onClick={() => addListItem('slides', { title: 'New Portal', url: '' })} 
                                    className="px-3 py-1 bg-[#006B3F] text-white text-[8px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all"
                                  >
                                    + Add Portal
                                  </button>
                                </div>
                                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                  {(editingSlide.data.slides || []).map((node: any, idx: number) => (
                                    <div key={idx} className="p-4 bg-black/60 border border-white/5 space-y-3 relative hover:border-[#006B3F] transition-all group">
                                        <button onClick={() => removeListItem('slides', idx)} className="absolute top-2 right-2 text-white/10 hover:text-[#CE1126] transition-colors text-sm font-black">×</button>
                                        <div className="grid grid-cols-2 gap-4">
                                          <div className="space-y-1">
                                            <label className="text-[7px] uppercase font-black text-white/20">Display Title</label>
                                            <input type="text" className="w-full bg-black border border-white/10 p-2 text-white text-[10px]" value={node.title} onChange={e => updateListItem('slides', idx, { title: e.target.value })} />
                                          </div>
                                          <div className="space-y-1">
                                            <label className="text-[7px] uppercase font-black text-white/20">Target URL</label>
                                            <input type="text" className="w-full bg-black border border-white/10 p-2 text-emerald-500 font-mono text-[10px]" value={node.url} onChange={e => updateListItem('slides', idx, { url: e.target.value })} />
                                          </div>
                                        </div>
                                    </div>
                                  ))}
                                  <div className="pt-4 border-t border-white/5">
                                     <label className="text-[8px] uppercase font-black text-white/20 block mb-2">Matrix Sync Uplink (Google Sheets CSV)</label>
                                     <input type="text" className="w-full bg-black border border-white/10 p-3 text-white text-[10px] font-mono outline-none focus:border-[#D4AF37]" placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv" value={editingSlide.data.sheetUrl || ''} onChange={e => updateDataField('sheetUrl', e.target.value)} />
                                  </div>
                                </div>
                            </div>
                          )}

                          {/* Academy Modules */}
                          {editingSlide.template === 'academy_course' && (
                            <div className="space-y-8">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-heading font-black text-[10px] uppercase tracking-widest text-[#006B3F]">Syllabus Modules</h4>
                                  <button 
                                    onClick={() => addListItem('modules', { title: 'New Module', duration: '30m', description: '' })} 
                                    className="px-3 py-1 bg-white/5 border border-white/10 text-[8px] font-black text-white uppercase hover:bg-[#006B3F] transition-all"
                                  >
                                    + Add Module
                                  </button>
                                </div>
                                <div className="space-y-4">
                                  {(editingSlide.data.modules || []).map((mod: any, idx: number) => (
                                    <div key={idx} className="p-4 bg-black/40 border border-white/5 space-y-3 relative">
                                        <button onClick={() => removeListItem('modules', idx)} className="absolute top-2 right-2 text-white/10 hover:text-[#CE1126] transition-colors text-sm font-black">×</button>
                                        <div className="flex gap-4">
                                          <div className="flex-grow space-y-1">
                                            <label className="text-[7px] uppercase font-black text-white/20">Title</label>
                                            <input type="text" className="w-full bg-black/40 border border-white/10 p-2 text-white text-[10px]" value={mod.title} onChange={e => updateListItem('modules', idx, { title: e.target.value })} />
                                          </div>
                                          <div className="w-20 space-y-1">
                                            <label className="text-[7px] uppercase font-black text-white/20">Duration</label>
                                            <input type="text" className="w-full bg-black/40 border border-white/10 p-2 text-white text-[10px]" value={mod.duration} onChange={e => updateListItem('modules', idx, { duration: e.target.value })} />
                                          </div>
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[7px] uppercase font-black text-white/20">Brief Summary</label>
                                          <textarea className="w-full bg-black/40 border border-white/10 p-2 text-white/70 text-[9px] h-16" value={mod.description} onChange={e => updateListItem('modules', idx, { description: e.target.value })} />
                                        </div>
                                    </div>
                                  ))}
                                </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-8">
                          <h4 className="font-heading font-black text-[10px] uppercase tracking-widest text-[#D4AF37]">Editorial Content</h4>
                          <div className="space-y-6">
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Editorial Tag</label>
                                <input type="text" className="w-full bg-black border border-white/20 p-5 text-[#CE1126] font-heading font-black uppercase text-xs" value={editingSlide.data.editorialTag} onChange={e => updateDataField('editorialTag', e.target.value)} />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-black text-white/40 tracking-widest">Main Title</label>
                                <input type="text" className="w-full bg-black border border-white/20 p-5 text-white font-serif text-3xl" value={editingSlide.data.title} onChange={e => updateDataField('title', e.target.value)} />
                              </div>
                              {editingSlide.template === 'forensic_blog' ? (
                                <TacticalTextEditor label="Analysis Content" isArray={true} value={editingSlide.data.content} onChange={val => updateDataField('content', val)} />
                              ) : (editingSlide.template !== 'full_terminal' && editingSlide.template !== 'web_slideshow') ? (
                                <TacticalTextEditor label="Narrative Text" value={editingSlide.data.article || editingSlide.data.description} onChange={val => updateDataField(editingSlide.data.article !== undefined ? 'article' : 'description', val)} />
                              ) : null}
                          </div>
                        </div>
                    </div>

                    {/* SEO OPTIMIZATION TERMINAL */}
                    <div className="border-t border-white/5 pt-12 mt-12 space-y-12">
                       <div className="flex items-center gap-4">
                          <div className="h-[1px] w-8 bg-[#CE1126]" />
                          <h4 className="font-heading font-black text-[11px] uppercase tracking-[0.4em] text-[#CE1126]">SEO Optimization Terminal</h4>
                       </div>
                       
                       <div className="grid lg:grid-cols-2 gap-12">
                          <div className="space-y-8">
                             <div className="space-y-2">
                                <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Search Title (Title Tag)</label>
                                <input 
                                   type="text" 
                                   className="w-full bg-black border border-white/10 p-5 text-white font-serif italic text-lg outline-none focus:border-[#CE1126] transition-all" 
                                   value={editingSlide.seo?.searchTitle || ''} 
                                   onChange={e => updateSEOField('searchTitle', e.target.value)}
                                   placeholder="Title displayed in search results..."
                                />
                                <p className="text-[7px] text-white/10 uppercase tracking-widest">Optimal: 50-60 Characters</p>
                             </div>

                             <div className="space-y-2">
                                <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Meta Description</label>
                                <textarea 
                                   className="w-full h-32 bg-black border border-white/10 p-5 text-white/60 font-serif italic text-sm leading-relaxed outline-none focus:border-[#CE1126] transition-all" 
                                   value={editingSlide.seo?.metaDescription || ''} 
                                   onChange={e => updateSEOField('metaDescription', e.target.value)}
                                   placeholder="Concise summary for search engines and social cards..."
                                />
                                <p className="text-[7px] text-white/10 uppercase tracking-widest">Optimal: 150-160 Characters</p>
                             </div>
                          </div>

                          <div className="space-y-8">
                             <div className="space-y-2">
                                <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Focus Keywords (Comma Separated)</label>
                                <input 
                                   type="text" 
                                   className="w-full bg-black border border-white/10 p-5 text-[#D4AF37] font-mono text-[10px] outline-none focus:border-[#CE1126] transition-all" 
                                   value={editingSlide.seo?.focusKeywords?.join(', ') || ''} 
                                   onChange={e => updateSEOField('focusKeywords', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                                   placeholder="Keyword_01, Keyword_02..."
                                />
                             </div>

                             <div className="space-y-2">
                                <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">URL Slug</label>
                                <div className="flex">
                                   <div className="bg-white/5 border border-white/10 border-r-0 px-4 flex items-center text-[9px] font-mono text-white/20">asase.com/</div>
                                   <input 
                                      type="text" 
                                      className="flex-grow bg-black border border-white/10 p-5 text-emerald-500 font-mono text-[10px] outline-none focus:border-[#CE1126] transition-all" 
                                      value={editingSlide.seo?.slug || ''} 
                                      onChange={e => updateSEOField('slug', e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
                                      placeholder="custom-url-path"
                                   />
                                </div>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
               )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublisherDashboard;
