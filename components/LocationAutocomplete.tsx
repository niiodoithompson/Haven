
import React, { useState, useEffect, useRef } from 'react';
import { getLocationSuggestions } from '../services/geminiService';

interface LocationAutocompleteProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}

const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({ 
  value, 
  onChange, 
  placeholder = "e.g. Oyarifa, Accra",
  className = ""
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (val: string) => {
    if (val.length < 2) {
      setSuggestions([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await getLocationSuggestions(val);
      setSuggestions(res);
    } catch (e) {
      console.error("Location search failed", e);
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);
    setShowDropdown(true);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      fetchSuggestions(val);
    }, 500);
  };

  const handleSelect = (s: string) => {
    onChange(s);
    setShowDropdown(false);
    setSuggestions([]);
  };

  return (
    <div className={`relative w-full ${className}`} ref={dropdownRef}>
      <input 
        type="text" 
        placeholder={placeholder}
        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all text-white placeholder:text-white/20"
        value={value}
        onChange={handleInputChange}
        onFocus={() => value.length >= 2 && setShowDropdown(true)}
        autoComplete="off"
      />
      
      {showDropdown && (suggestions.length > 0 || isSearching) && (
        <div className="absolute top-full left-0 w-full mt-2 bg-black/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] z-[150] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {isSearching ? (
            <div className="p-4 flex items-center gap-3 text-white/40">
              <div className="w-4 h-4 border-2 border-white/5 border-t-[#D4AF37] rounded-full animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest">Grounding_Locations...</span>
            </div>
          ) : (
            <div className="flex flex-col">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelect(s)}
                  className="w-full px-6 py-4 text-left text-[11px] font-black uppercase tracking-widest text-white/60 hover:bg-[#D4AF37] hover:text-black transition-all border-b border-white/5 last:border-0"
                >
                  📍 {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationAutocomplete;
