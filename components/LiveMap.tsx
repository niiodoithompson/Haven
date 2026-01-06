
import React, { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import { LocalProfessional } from '../types';

interface LiveMapProps {
  professionals: LocalProfessional[];
  center?: { lat: number; lng: number };
  zoom?: number;
}

const LiveMap: React.FC<LiveMapProps> = ({ professionals, center, zoom = 13 }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Safety: Ensure Leaflet is loaded correctly from the import map/CDN
    if (!L || typeof L.map !== 'function') {
      console.error("Intelligence Map Hub offline: Leaflet library unavailable.");
      return;
    }

    // Initialize map
    if (!mapRef.current) {
      try {
        mapRef.current = L.map(mapContainerRef.current, {
          center: center ? [center.lat, center.lng] : [5.6037, -0.1870],
          zoom: zoom,
          zoomControl: false,
          attributionControl: false,
          scrollWheelZoom: false
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 19,
        }).addTo(mapRef.current);

        markersRef.current = L.layerGroup().addTo(mapRef.current);
        L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);
      } catch (err) {
        console.error("Map initialization collision detected.", err);
      }
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update center
  useEffect(() => {
    if (mapRef.current && center) {
      mapRef.current.setView([center.lat, center.lng], zoom, { animate: true, duration: 1.5 });
    }
  }, [center, zoom]);

  // Update markers
  useEffect(() => {
    if (!mapRef.current || !markersRef.current || !L) return;

    markersRef.current.clearLayers();

    (professionals || []).forEach(pro => {
      if (pro && pro.lat && pro.lng) {
        const customIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `
            <div class="relative group">
              <div class="absolute -inset-4 bg-[#D4AF37]/20 rounded-full animate-ping group-hover:bg-[#CE1126]/30 transition-all duration-500"></div>
              <div class="relative w-5 h-5 bg-black border-2 border-[#D4AF37] rounded-none shadow-[0_0_20px_rgba(212,175,55,0.8)] flex items-center justify-center transform rotate-45 group-hover:rotate-[225deg] transition-transform duration-700">
                <div class="w-1.5 h-1.5 bg-[#D4AF37] rounded-full"></div>
              </div>
              <div class="absolute -top-12 left-1/2 -translate-x-1/2 bg-black/90 border border-white/10 px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-2xl">
                 <span class="font-heading font-black text-[8px] text-white uppercase tracking-widest">${pro.name}</span>
              </div>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([pro.lat, pro.lng], { icon: customIcon });
        
        const popupContent = `
          <div class="p-4 min-w-[220px] bg-black text-white heritage-grain border-none">
            <div class="flex justify-between items-center mb-3">
               <span class="text-[8px] font-black uppercase text-[#D4AF37] tracking-widest bg-[#D4AF37]/10 px-2 py-0.5 rounded-sm">${pro.category}</span>
               <div class="flex items-center gap-1">
                  <div class="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span class="text-[7px] font-bold text-emerald-500 uppercase tracking-widest">Grounded_Node</span>
               </div>
            </div>
            <h5 class="text-lg font-black text-white leading-tight mb-1 uppercase italic tracking-tighter">${pro.name}</h5>
            <div class="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
              <span class="text-xs text-amber-400">★ ${pro.rating}</span>
              <span class="text-[8px] font-bold text-white/30 uppercase tracking-[0.2em]">${pro.location}</span>
            </div>
            <p class="text-[10px] text-white/60 leading-relaxed italic mb-4 font-serif">"${(pro.description || "").substring(0, 100)}..."</p>
            <div class="grid grid-cols-2 gap-2">
               <a href="${pro.mapUrl || '#'}" target="_blank" class="block text-center py-2 bg-white text-black text-[8px] font-black uppercase tracking-widest hover:bg-[#D4AF37] transition-all">Direct Link</a>
               <div class="bg-white/5 border border-white/10 flex items-center justify-center">
                  <span class="text-[7px] text-white/20 uppercase font-mono tracking-widest">ID_${Math.random().toString(36).substr(2, 4)}</span>
               </div>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent, { 
          className: 'tactical-popup',
          closeButton: false
        }).addTo(markersRef.current!);
      }
    });

    const validMarkers = (professionals || []).filter(p => p && p.lat && p.lng);
    if (validMarkers.length > 1 && mapRef.current) {
      const bounds = L.latLngBounds(validMarkers.map(p => [p.lat!, p.lng!] as [number, number]));
      mapRef.current.fitBounds(bounds, { padding: [100, 100], animate: true });
    }
  }, [professionals]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full min-h-[400px] z-10" />
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="tactical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" stroke-width="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#tactical-grid)" />
      </svg>
    </div>
  );
};

export default LiveMap;
