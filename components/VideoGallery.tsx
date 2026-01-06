import React, { useState, useEffect } from 'react';
import { renderContrastedTitle, Barcode, MagazineFooter, TacticalContentRenderer, ScrollPrompt } from './EditorialUtils';

interface VideoItem {
  id?: string;
  title: string;
  url: string;
  isFeatured?: boolean;
}

interface VideoGalleryProps {
  data?: {
    videos?: VideoItem[];
    description?: string;
    title?: string;
    overlayTitle?: string;
    overlayDescription?: string;
    bgImage?: string;
  };
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}

const extractYoutubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const VIDEOS_PER_PAGE = 6;

const VideoGallery: React.FC<VideoGalleryProps> = ({ data, footerProps }) => {
  const allVideos = data?.videos || [];
  const initialFeatured = allVideos.find(v => v.isFeatured) || allVideos[0] || null;
  
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(initialFeatured);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setActiveVideo(allVideos.find(v => v.isFeatured) || allVideos[0] || null);
  }, [allVideos]);

  const activeId = activeVideo ? extractYoutubeId(activeVideo.url) : null;
  const totalPages = Math.ceil(allVideos.length / VIDEOS_PER_PAGE);
  const paginatedVideos = allVideos.slice(currentPage * VIDEOS_PER_PAGE, (currentPage + 1) * VIDEOS_PER_PAGE);

  const title = data?.title || "Visual Intelligence Matrix";
  const editorial = data?.description || "Strategic property development in Ghana requires more than capital—it requires a forensic understanding of the local landscape. Deploy autonomous visual telemetry to secure your assets.";
  const overlayTitle = data?.overlayTitle || "Intelligence Feed";
  const overlayDescription = data?.overlayDescription || "Strategic media curriculum synthesized for the heritage development matrix.";
  const fallbackImg = data?.bgImage || "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col h-full overflow-hidden bg-obsidian relative h-[50vh] lg:h-full">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
           <div className="w-2 h-2 bg-[#D4AF37] animate-pulse" />
           <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-4 py-1 border border-white/10 backdrop-blur-md">Tactical Feed</span>
        </div>

        <div className="flex-grow flex flex-col p-8 lg:p-12 space-y-12 overflow-y-auto invisible-scrollbar pt-32">
          <div className="space-y-8">
             <div className="space-y-2">
                <h3 className="font-montserrat font-black italic uppercase text-4xl lg:text-6xl tracking-tighter text-white drop-shadow-2xl leading-[0.85]">
                  {renderContrastedTitle(overlayTitle, "", true)}
                </h3>
                <div className="max-w-md p-6 border-l-2 border-[#D4AF37] bg-obsidian/40 backdrop-blur-md">
                   <p className="font-playfair italic text-lg leading-tight text-[#D4AF37]">
                     {overlayDescription}
                   </p>
                </div>
             </div>

             <div className="relative aspect-video bg-obsidian border border-white/10 shadow-2xl overflow-hidden group">
                {activeId ? (
                  <iframe 
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${activeId}?autoplay=0&rel=0&modestbranding=1`}
                    title={activeVideo?.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0">
                    <img src={fallbackImg} className="w-full h-full object-cover brightness-[0.2]" alt="fallback" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
                       <span className="text-5xl mb-4">📡</span>
                       <p className="font-mono text-[10px] uppercase tracking-[1em] opacity-40">Handshaking_Node...</p>
                    </div>
                  </div>
                )}
             </div>
          </div>

          <div className="space-y-8">
             <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-heading font-black text-[10px] text-white/30 uppercase tracking-[0.4em]">Archive Nodes</span>
                <div className="flex gap-4 items-center">
                   <span className="font-mono text-[8px] text-white/20 uppercase tracking-widest">Page {currentPage + 1} of {totalPages || 1}</span>
                   <div className="flex gap-1">
                      <button disabled={currentPage === 0} onClick={() => setCurrentPage(p => p - 1)} className="w-8 h-8 border border-white/10 flex items-center justify-center text-[10px] hover:bg-white hover:text-black transition-all">←</button>
                      <button disabled={currentPage >= totalPages - 1} onClick={() => setCurrentPage(p => p + 1)} className="w-8 h-8 border border-white/10 flex items-center justify-center text-[10px] hover:bg-white hover:text-black transition-all">→</button>
                   </div>
                </div>
             </div>
             <div className="grid grid-cols-3 gap-3">
                {paginatedVideos.map((video, idx) => {
                  const id = extractYoutubeId(video.url);
                  const thumb = id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : fallbackImg;
                  return (
                    <button key={idx} onClick={() => setActiveVideo(video)} className={`group relative aspect-video bg-obsidian border transition-all overflow-hidden ${activeVideo?.url === video.url ? 'border-[#D4AF37] scale-105 z-10' : 'border-white/5 opacity-40 hover:opacity-100'}`}>
                      <img src={thumb} className="absolute inset-0 w-full h-full object-cover" alt={video.title} />
                      <div className="absolute inset-0 bg-obsidian/60 group-hover:bg-obsidian/20" />
                    </button>
                  );
                })}
             </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full flex flex-col bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:pt-[30px] pb-8 shrink-0 lg:px-24">
            <div className="space-y-4 mb-8">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#D4AF37]" />
                  <span className="font-heading text-[10px] text-[#D4AF37] uppercase tracking-[0.5em] font-black italic">Curated / Intelligence</span>
               </div>
               <h2 className="text-[40px] lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">
                  {renderContrastedTitle(title)}
               </h2>
            </div>
            <TacticalContentRenderer content={editorial} accentColor="#D4AF37" slice={[0, 1]} />
         </div>

         <div className="flex-grow overflow-y-auto lg:invisible-scrollbar px-12 lg:px-24 pb-32">
            <ScrollPrompt />
            <TacticalContentRenderer content={editorial} accentColor="#D4AF37" slice={[1]} />
         </div>
      </div>
    </div>
  );
};

export default VideoGallery;