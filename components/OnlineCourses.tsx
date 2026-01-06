import React, { useState, useEffect } from 'react';
import { OnlineCourse, DynamicSlide } from '../types';
import { renderContrastedTitle, Barcode, MagazineFooter, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface ExtendedOnlineCourse extends OnlineCourse {
  overlayTitle?: string;
  overlayDescription?: string;
  editorialTag?: string;
}

const DEFAULT_COURSES: ExtendedOnlineCourse[] = [
  {
    id: 'course-1',
    title: 'Acquisition Mastery',
    editorialTag: 'Curriculum / Grounding',
    imageUrl: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000",
    overlayTitle: 'Title Reveal',
    overlayDescription: "Securing litigation-free heritage assets in Ghana starts with a forensic understanding of Lands Commission protocols.",
    brief: "Securing litigation-free heritage assets in Ghana starts with a forensic understanding of Lands Commission protocols.",
    description: 'Mastering the legal intricacies of the Lands Commission is essential for securing litigation-free heritage assets in Ghana. This masterclass provides a deep-dive into official title verification.\n\nFrom stool land registry to the official state portal, we provide the technical grounding required for secure possession.',
    level: 'Expert',
    isPaid: true,
    price: '49.99',
    modules: [
      { title: 'Title Search Protocols', duration: '45m', description: 'Deep scan of traditional and stool land registry.' },
      { title: 'The Stool vs State Matrix', duration: '60m', description: 'Differentiating ancestral claims from modern titles.' }
    ]
  }
];

interface OnlineCoursesProps {
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const OnlineCourses: React.FC<OnlineCoursesProps> = ({ footerProps }) => {
  const [activeCourse, setActiveCourse] = useState<ExtendedOnlineCourse>(DEFAULT_COURSES[0]);
  const [allCourses, setAllCourses] = useState<ExtendedOnlineCourse[]>(DEFAULT_COURSES);

  useEffect(() => {
    const saved = localStorage.getItem('asase_dynamic_slides');
    if (saved) {
      const slides: DynamicSlide[] = JSON.parse(saved);
      const dynamicCourses = slides
        .filter(s => s.template === 'academy_course')
        .map(s => ({
          id: s.id,
          title: s.data.title || s.label,
          editorialTag: s.data.editorialTag || 'Curriculum / Grounding',
          overlayTitle: s.data.overlayTitle || s.data.title || s.label,
          overlayDescription: s.data.overlayDescription || s.data.brief || "Strategic academy curriculum synthesized for Diaspora development.",
          brief: s.data.overlayDescription || s.data.brief || "Strategic academy curriculum synthesized for Diaspora development.",
          description: s.data.description,
          icon: s.data.icon || '🎓',
          level: s.data.level || 'Beginner',
          isPaid: s.isPaid,
          price: s.price,
          imageUrl: s.data.imageUrl || s.featuredImage || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000",
          modules: s.data.modules || []
        } as ExtendedOnlineCourse));
      
      if (dynamicCourses.length > 0) {
        setAllCourses([...dynamicCourses, ...DEFAULT_COURSES]);
        setActiveCourse(dynamicCourses[0]);
      }
    }
  }, []);

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0 group">
        <div className="absolute top-28 lg:top-40 left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#006B3F] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Tactical Academy</span>
        </div>

        <div className="flex-grow relative overflow-hidden flex flex-col justify-end">
          <img 
            src={activeCourse.imageUrl} 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.25] transition-all duration-[2000ms] group-hover:scale-110 group-hover:brightness-100" 
            alt={activeCourse.title} 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent opacity-100 group-hover:opacity-40 transition-opacity duration-1000" />
          
          <div className="hidden lg:block relative z-20 px-12 pb-24 space-y-8 animate-in slide-in-from-bottom-4 duration-1000">
             <div className="space-y-4">
                <h3 className="font-montserrat font-black italic uppercase text-8xl tracking-tighter text-white drop-shadow-2xl leading-[0.85]">
                  {renderContrastedTitle(activeCourse.overlayTitle || activeCourse.title, "", true)}
                </h3>
                <div className="max-w-md p-8 border-l-2 border-[#D4AF37] bg-obsidian/40 backdrop-blur-md">
                   <p className="font-playfair italic text-lg leading-tight text-[#D4AF37]">
                     {activeCourse.overlayDescription || activeCourse.brief}
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full overflow-y-auto lg:invisible-scrollbar bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:px-24 pb-32">
            <div className="space-y-4 mb-12">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-4 border-b border-white/5 pb-8">
                  <div className="space-y-1">
                     <div className="flex items-center gap-4">
                        <div className="h-[2px] w-8 bg-[#006B3F]" />
                        <span className="font-heading text-[10px] text-[#006B3F] uppercase tracking-[0.5em] font-black italic">{activeCourse.editorialTag}</span>
                     </div>
                     <h2 className="text-[32px] lg:text-[60px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                        {renderContrastedTitle(activeCourse.title)}
                     </h2>
                  </div>
                  <div className="bg-white/[0.03] border border-white/10 p-4 lg:p-6 flex flex-col items-end shrink-0">
                     <span className="font-mono text-[9px] text-white/20 uppercase tracking-widest mb-2">{activeCourse.level} Access</span>
                     <div className="flex items-baseline gap-2">
                        <span className="text-2xl lg:text-3xl font-heading font-black text-white">{activeCourse.isPaid ? `$${activeCourse.price}` : 'FREE'}</span>
                        <span className="font-playfair text-[10px] text-white/40">USD</span>
                     </div>
                  </div>
               </div>
            </div>
            
            <TacticalContentRenderer content={activeCourse.description} accentColor="#006B3F" />

            {activeCourse.modules.length > 0 && (
              <div className="pt-12 mt-12 space-y-10 border-t border-white/10">
                 <div className="flex items-center gap-6">
                    <div className="h-[1px] flex-grow bg-white/10" />
                    <span className="font-heading font-black text-[10px] uppercase tracking-[0.4em] text-white/40">Technical Modules</span>
                    <div className="h-[1px] flex-grow bg-white/10" />
                 </div>
                 
                 <div className="grid gap-4">
                    {activeCourse.modules.map((mod, i) => (
                      <div key={i} className="group p-8 bg-white/5 border border-white/5 hover:border-[#006B3F] transition-all flex flex-col lg:row justify-between lg:items-center gap-6 text-left">
                         <div className="space-y-2">
                            <div className="flex items-center gap-3">
                               <span className="font-mono text-[9px] text-[#006B3F] font-black">{i + 1 < 10 ? `0${i+1}` : i+1}</span>
                               <h5 className="font-heading font-black text-lg uppercase text-white tracking-tight">{mod.title}</h5>
                            </div>
                            <p className="font-playfair text-sm text-white/40 leading-relaxed">"{mod.description}"</p>
                         </div>
                         <div className="flex flex-col lg:items-end">
                            <span className="font-mono text-[10px] text-white group-hover:text-[#006B3F] transition-colors">{mod.duration}</span>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}

            <ScrollPrompt />
         </div>
      </div>
    </div>
  );
};

export default OnlineCourses;