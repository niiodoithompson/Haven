
import React, { useState, useEffect } from 'react';
import { DynamicSlide, TemplateType } from '../types';
import { Barcode } from './EditorialUtils';
import { fetchSlidesFromSupabase, syncSlidesToSupabase, getSupabase } from '../services/supabaseClient';

interface ContentMasterMatrixProps {
  onEdit: (slide: DynamicSlide) => void;
  onQuickCreate: (template: TemplateType) => void;
}

const QUICK_DEPLOY_ACTIONS: { type: TemplateType; label: string; icon: string; color: string }[] = [
  { type: 'premium_agent', label: 'Deploy Agent', icon: '🤖', color: '#D4AF37' },
  { type: 'forensic_blog', label: 'Blog Article', icon: '📄', color: '#CE1126' },
  { type: 'academy_course', label: 'Start Course', icon: '🎓', color: '#006B3F' },
  { type: 'video_gallery', label: 'Video Feed', icon: '🎥', color: '#D4AF37' },
  { type: 'blog_articles', label: 'Ad & Article', icon: '📰', color: '#CE1126' },
  { type: 'web_slideshow', label: 'Web Cluster', icon: '💻', color: '#006B3F' },
  { type: 'contact_page', label: 'Contact Hub', icon: '📞', color: '#CE1126' },
  { type: 'iframe_terminal', label: 'Web Terminal', icon: '🌐', color: '#006B3F' }
];

const ContentMasterMatrix: React.FC<ContentMasterMatrixProps> = ({ onEdit, onQuickCreate }) => {
  const [slides, setSlides] = useState<DynamicSlide[]>([]);
  const [filterType, setFilterType] = useState<string>('All');
  const [isSyncing, setIsSyncing] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const loadData = async () => {
    setIsSyncing(true);
    try {
      const dbSlides = await fetchSlidesFromSupabase();
      if (dbSlides !== null) {
        setSlides(dbSlides);
        localStorage.setItem('asase_dynamic_slides', JSON.stringify(dbSlides));
      } else {
        const saved = localStorage.getItem('asase_dynamic_slides');
        if (saved) setSlides(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Database retrieval error:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleRefresh = (e: any) => {
      if (e.detail?.source !== 'matrix_delete') {
        loadData();
      }
    };
    window.addEventListener('asase_refresh_slides', handleRefresh as EventListener);
    return () => window.removeEventListener('asase_refresh_slides', handleRefresh as EventListener);
  }, []);

  const saveToStorage = async (updatedSlides: DynamicSlide[]) => {
    setSlides(updatedSlides);
    localStorage.setItem('asase_dynamic_slides', JSON.stringify(updatedSlides));
    
    const supabase = getSupabase();
    if (supabase) {
      setIsSyncing(true);
      try {
        await syncSlidesToSupabase(updatedSlides);
        window.dispatchEvent(new CustomEvent('asase_refresh_slides', { detail: { source: 'matrix_save' } }));
      } catch (err) {
        console.error("Matrix Cloud Sync Failure:", err);
      } finally {
        setIsSyncing(false);
      }
    } else {
      window.dispatchEvent(new CustomEvent('asase_refresh_slides', { detail: { source: 'matrix_save' } }));
    }
  };

  const deleteNode = async (id: string) => {
    if (!window.confirm("Permanently decommission this intelligence node from the matrix?")) return;

    setIsSyncing(true);
    try {
      const supabase = getSupabase();
      if (supabase) {
        const { error } = await supabase.from('dynamic_slides').delete().eq('id', id);
        if (error) {
          console.error("Supabase Deletion Protocol Error:", error);
          throw new Error(error.message || "Cloud deletion failed.");
        }
      }

      const updated = slides.filter(s => s.id !== id);
      setSlides(updated);
      localStorage.setItem('asase_dynamic_slides', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('asase_refresh_slides', { detail: { source: 'matrix_delete' } }));
      
    } catch (err: any) {
      console.error("Node Decommission Failure:", err);
      alert(`Critical Deletion Error: ${err.message || 'System Timeout'}`);
      await loadData();
    } finally {
      setIsSyncing(false);
    }
  };

  const toggleVisibility = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = slides.map(s => s.id === id ? { ...s, published: !s.published } : s);
    await saveToStorage(updated);
  };

  const moveNode = async (id: string, direction: 'up' | 'down') => {
    const updated = [...slides];
    const actualIndex = updated.findIndex(s => s.id === id);
    if (actualIndex === -1) return;

    const newIndex = direction === 'up' ? actualIndex - 1 : actualIndex + 1;
    if (newIndex < 0 || newIndex >= updated.length) return;
    
    [updated[actualIndex], updated[newIndex]] = [updated[newIndex], updated[actualIndex]];
    await saveToStorage(updated);
  };

  const duplicateNode = async (slide: DynamicSlide) => {
    const newNode: DynamicSlide = { ...slide, id: `node_${Date.now()}`, label: `${slide.label} (Copy)`, createdAt: Date.now() };
    const updated = [newNode, ...slides];
    await saveToStorage(updated);
  };

  const copyLink = (slide: DynamicSlide) => {
    const slug = slide.seo?.slug || slide.id;
    const url = `${window.location.origin}${window.location.pathname}#${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopyStatus(slide.id);
      setTimeout(() => setCopyStatus(null), 2000);
    });
  };

  const filtered = slides.filter(s => filterType === 'All' || s.template === filterType);
  const uniqueTypes: string[] = ['All', ...Array.from(new Set(slides.map(s => s.template))) as string[]];

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 text-left">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
           <div className="flex items-center gap-4">
              <div className="h-[1px] w-8 bg-[#D4AF37]" />
              <span className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-[0.4em]">Tactical Deployment / New Node</span>
           </div>
           {isSyncing && (
             <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping" />
                <span className="font-mono text-[8px] uppercase tracking-widest text-[#D4AF37]">Vault Sync Active</span>
             </div>
           )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-8 gap-1 bg-white/5 border border-white/5">
           {QUICK_DEPLOY_ACTIONS.map(action => (
             <button 
               key={action.type} 
               onClick={() => onQuickCreate(action.type)}
               className="group p-6 lg:p-8 bg-black/40 hover:bg-white text-left transition-all relative overflow-hidden"
             >
               <span className="text-3xl mb-4 block group-hover:scale-110 transition-transform grayscale group-hover:grayscale-0">{action.icon}</span>
               <h4 className="font-heading font-black text-[9px] lg:text-[10px] uppercase tracking-widest text-white/40 group-hover:text-black leading-tight">{action.label}</h4>
               <div className="absolute bottom-0 left-0 w-full h-[2px] opacity-20" style={{ backgroundColor: action.color }} />
             </button>
           ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-end gap-8 border-b border-white/10 pb-8 mt-20">
        <div className="space-y-2">
          <h2 className="text-5xl font-black uppercase italic tracking-tighter">Editorial Headquarters</h2>
          <p className="font-serif italic text-xl text-white/40">Manage established intelligence nodes and orchestrate the magazine sequence.</p>
        </div>
        <div className="flex flex-col gap-2">
           <label className="text-[9px] uppercase font-black text-white/20 tracking-widest text-right">Filter Node Type</label>
           <select className="bg-white/5 border border-white/10 text-white text-[10px] uppercase font-black px-6 py-3 outline-none focus:border-[#D4AF37] appearance-none" value={filterType} onChange={e => setFilterType(e.target.value)}>
             {uniqueTypes.map(t => <option key={t} value={t} className="bg-[#1a1a1a]">{t.replace('_', ' ')}</option>)}
           </select>
        </div>
      </div>

      <div className="bg-black border border-white/10 overflow-hidden shadow-2xl relative">
         <div className="scan-line opacity-5" />
         <table className="w-full text-left border-collapse relative z-10">
            <thead>
               <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-8 py-6 font-heading font-black text-[10px] uppercase tracking-widest text-white/30 w-24">Seq</th>
                  <th className="px-8 py-6 font-heading font-black text-[10px] uppercase tracking-widest text-white/30">Intelligence Node / Target</th>
                  <th className="px-8 py-6 font-heading font-black text-[10px] uppercase tracking-widest text-white/30">Type Vector</th>
                  <th className="px-8 py-6 font-heading font-black text-[10px] uppercase tracking-widest text-white/30">Sync Status</th>
                  <th className="px-8 py-6 font-heading font-black text-[10px] uppercase tracking-widest text-white/30 text-right">Operations</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
               {filtered.length === 0 ? (
                 <tr><td colSpan={5} className="px-8 py-32 text-center font-serif italic text-2xl text-white/10">Archive database empty.</td></tr>
               ) : (
                 filtered.map((s, idx) => {
                   const actualIndexInSlides = slides.findIndex(orig => orig.id === s.id);
                   return (
                    <tr key={s.id} className={`group hover:bg-white/[0.03] transition-colors ${!s.published ? 'bg-red-950/10' : ''}`}>
                       <td className="px-8 py-8">
                         <div className="flex flex-col gap-2 items-center">
                           <button 
                             disabled={actualIndexInSlides === 0}
                             onClick={() => moveNode(s.id, 'up')}
                             className="w-7 h-7 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black disabled:opacity-5 transition-all text-[10px] font-black"
                             title="Move Up"
                           >▲</button>
                           <span className="font-mono text-xs text-white/20">{actualIndexInSlides + 1}</span>
                           <button 
                             disabled={actualIndexInSlides === slides.length - 1}
                             onClick={() => moveNode(s.id, 'down')}
                             className="w-7 h-7 border border-white/10 flex items-center justify-center hover:bg-white hover:text-black disabled:opacity-5 transition-all text-[10px] font-black"
                             title="Move Down"
                           >▼</button>
                         </div>
                       </td>
                       <td className="px-8 py-8">
                         <div className="flex items-center gap-6">
                            <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center text-xl grayscale group-hover:grayscale-0 transition-all">
                               {QUICK_DEPLOY_ACTIONS.find(a => a.type === s.template)?.icon || '📂'}
                            </div>
                            <div>
                               <h4 className={`font-heading font-black text-xl uppercase tracking-tight leading-none transition-colors ${s.published ? 'text-white group-hover:text-[#D4AF37]' : 'text-white/20'}`}>
                                 {s.label}
                               </h4>
                               <p className="font-mono text-[9px] text-white/20 uppercase mt-2 tracking-widest">{s.sub}</p>
                            </div>
                         </div>
                       </td>
                       <td className="px-8 py-8"><span className={`inline-block px-4 py-1.5 bg-white/5 border border-white/5 font-heading font-black text-[9px] uppercase tracking-widest transition-colors ${s.published ? 'text-white/40 group-hover:border-[#D4AF37]' : 'text-white/10'}`}>{s.template.replace('_', ' ')}</span></td>
                       <td className="px-8 py-8">
                         <button 
                           onClick={(e) => toggleVisibility(s.id, e)}
                           className={`flex items-center gap-3 transition-all hover:scale-105 px-4 py-2 border rounded-none min-w-[120px] ${s.published ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-white/5 bg-white/5'}`}
                         >
                           <div className={`w-2 h-2 rounded-full ${s.published ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-white/20'}`} />
                           <span className={`font-mono text-[9px] font-black uppercase tracking-widest ${s.published ? 'text-emerald-500' : 'text-white/20'}`}>
                             {s.published ? 'VISIBLE' : 'DISABLED'}
                           </span>
                         </button>
                       </td>
                       <td className="px-8 py-8 text-right space-x-6">
                         <button onClick={() => copyLink(s)} className={`text-[10px] font-black uppercase transition-colors ${copyStatus === s.id ? 'text-emerald-500' : 'text-white/20 hover:text-white'}`}>
                           {copyStatus === s.id ? 'Linked!' : 'Copy Link'}
                         </button>
                         <button onClick={() => duplicateNode(s)} className="text-[10px] font-black uppercase text-white/20 hover:text-emerald-500 transition-colors">Duplicate</button>
                         <button onClick={() => onEdit(s)} className="text-[10px] font-black uppercase text-white/20 hover:text-[#D4AF37] transition-colors">Edit</button>
                         <button onClick={() => deleteNode(s.id)} disabled={isSyncing} className="text-[10px] font-black uppercase text-[#CE1126]/30 hover:text-[#CE1126] transition-colors disabled:opacity-10">Delete</button>
                       </td>
                    </tr>
                  );
                 })
               )}
            </tbody>
         </table>
      </div>
      <div className="flex justify-between items-center px-4 pt-4"><Barcode className="opacity-20" /><span className="font-mono text-[9px] text-white/10 uppercase tracking-[0.8em]">End of Operation Headquarters</span></div>
    </div>
  );
};

export default ContentMasterMatrix;
