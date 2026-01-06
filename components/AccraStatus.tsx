import React, { useState, useEffect, useRef } from 'react';
import { getWeatherIntelligence, GroundingSource } from '../services/geminiService';

const TORONTO = { name: 'Toronto, Canada', tz: 'America/Toronto' };

const AccraStatus: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const [weather, setWeather] = useState<{ temp: string; condition: string; icon: string; sources?: GroundingSource[] }>({
    temp: '--',
    condition: 'Syncing...',
    icon: '🌤️'
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch weather for Toronto
  useEffect(() => {
    const fetchWeather = async () => {
      setWeather(prev => ({ ...prev, condition: 'Syncing...' }));
      try {
        const data = await getWeatherIntelligence(TORONTO.name);
        
        setWeather({ 
          temp: data.temp, 
          condition: data.condition, 
          icon: data.icon,
          sources: data.sources 
        });
      } catch (error) {
        console.error("Weather sync failed:", error);
        setWeather({ temp: '--', condition: 'Offline', icon: '📡' });
      }
    };

    fetchWeather();
    // Refresh weather every 30 minutes
    const weatherTimer = setInterval(fetchWeather, 1800000);
    return () => clearInterval(weatherTimer);
  }, []);

  let formattedTime = '--:--:--';
  try {
    formattedTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: TORONTO.tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).format(time);
  } catch (e) {
    formattedTime = time.toLocaleTimeString();
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Main Widget Badge */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-5 px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-full border border-white/20 backdrop-blur-xl transition-all group shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
      >
        <div className="flex flex-col items-start leading-tight">
          <div className="flex items-center gap-2">
            <span className="text-[8px] font-black text-white/50 uppercase tracking-[0.2em]">
              Toronto
            </span>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <span className="text-xs font-black text-white font-mono tracking-tighter">
            {formattedTime}
          </span>
        </div>
        
        <div className="w-[1px] h-8 bg-white/10" />
        
        <div className="flex items-center gap-3">
          <span className="text-2xl transform group-hover:scale-125 transition-transform animate-float">
            {weather.icon}
          </span>
          <div className="flex flex-col items-start leading-none">
            <span className="text-xs font-black text-[#D4AF37]">{weather.temp}</span>
            <span className="text-[7px] font-bold text-white uppercase tracking-widest mt-0.5">{weather.condition}</span>
          </div>
        </div>
        <span className="text-[10px] text-white/40 group-hover:text-white group-hover:translate-y-0.5 transition-all">▾</span>
      </button>

      {/* Popover Dropdown (Static Status) */}
      {isOpen && (
        <div className="absolute top-full mt-4 right-0 w-80 bg-black/95 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,1)] border border-white/10 p-8 z-[300] animate-in zoom-in-95 fade-in duration-300 origin-top-right">
          <div className="space-y-6 text-left">
            <div className="flex justify-between items-center">
              <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.4em]">Toronto Command</h4>
              <span className="text-[9px] text-white font-mono tracking-tighter uppercase opacity-30">{formattedTime}</span>
            </div>
            
            <div className="space-y-3">
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Zone</span>
                <span className="text-xs font-bold text-white uppercase tracking-tighter">America / Toronto</span>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Atmosphere</span>
                <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-tighter">{weather.condition}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="p-5 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                <p className="text-[9px] font-bold text-white/40 leading-relaxed italic">
                  * Weather and temporal telemetry hardcoded to Toronto Hub. External city selection protocols are restricted.
                </p>
                {weather.sources && (
                  <div className="flex flex-wrap gap-1.5">
                    {weather.sources.slice(0, 2).map((s, idx) => (
                      <a key={idx} href={s.uri} target="_blank" rel="noreferrer" className="text-[7px] text-[#D4AF37] hover:underline uppercase tracking-tighter opacity-60">
                        Source: {s.title.substring(0, 15)}...
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccraStatus;
