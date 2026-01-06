import React, { useState } from 'react';
import { Barcode, renderContrastedTitle, TacticalContentRenderer, MagazineFooter, ScrollPrompt } from './EditorialUtils';
import { runAgenticCostEstimation } from '../services/geminiService';

interface EstimatorState {
  step: number;
  projectType: string;
  location: string;
  floorArea: string;
  floors: string;
  topography: string;
  legalStatus: string;
  finishLevel: string;
  utilities: string[];
  management: string;
  commencement: string;
  contact: { email: string; whatsapp: string };
  isCalculating: boolean;
  result: any | null;
}

const CostEstimator: React.FC<{ 
  data: { title: string; editorialTag?: string; article: string };
  footerProps?: { onNavigate: (idx: number) => void; slideCount: number };
}> = ({ data, footerProps }) => {
  const [state, setState] = useState<EstimatorState>({
    step: 1,
    projectType: 'Residential Bungalow',
    location: 'Accra',
    floorArea: '200',
    floors: '1 (Bungalow)',
    topography: 'Firm / Level',
    legalStatus: 'Land owned, but no permit',
    finishLevel: 'Standard',
    utilities: [],
    management: 'Professional Project Manager',
    commencement: 'Immediate (within 30 days)',
    contact: { email: '', whatsapp: '' },
    isCalculating: false,
    result: null
  });

  const nextStep = () => setState(s => ({ ...s, step: s.step + 1 }));
  const runAnalysis = async () => {
    setState(s => ({ ...s, isCalculating: true }));
    try {
      const result = await runAgenticCostEstimation(state);
      setState(s => ({ ...s, result, isCalculating: false, step: 11 }));
    } catch (e) {
      alert("Analysis failed. Please check network connection.");
      setState(s => ({ ...s, isCalculating: false }));
    }
  };

  const renderStep = () => {
    switch (state.step) {
      case 1:
        return (
          <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-right duration-500">
            <div className="space-y-2 lg:space-y-4">
              <span className="font-mono text-[9px] lg:text-[10px] text-[#D4AF37] uppercase tracking-widest">Configuration 01 of 10</span>
              <h3 className="text-3xl lg:text-4xl font-montserrat font-black uppercase text-white tracking-tighter leading-none">Project Type</h3>
            </div>
            <div className="grid grid-cols-1 gap-1.5 lg:gap-2">
              {['Residential Bungalow', 'Residential Storey', 'Commercial Office/Retail', 'Industrial Warehouse', 'Mixed-Use'].map(opt => (
                <button key={opt} onClick={() => { setState({...state, projectType: opt}); nextStep(); }} className={`p-4 lg:p-5 border text-left font-heading font-black text-[9px] lg:text-[10px] uppercase tracking-widest transition-all ${state.projectType === opt ? 'bg-white text-black border-white' : 'bg-white/5 text-white border-white/10 hover:border-white/40'}`}>{opt}</button>
              ))}
            </div>
          </div>
        );
      case 11:
        return (
          <div className="space-y-6 lg:space-y-10 animate-in zoom-in-95 duration-700">
            <div className="bg-white/5 border border-white/10 p-6 lg:p-8 space-y-6 lg:space-y-8 relative overflow-hidden shadow-2xl">
              <div className="flex flex-col sm:flex-row justify-between sm:items-end border-b border-white/10 pb-4 lg:pb-6 gap-4">
                <div className="space-y-1">
                   <span className="text-[7px] lg:text-[8px] font-black text-white/30 uppercase tracking-widest">Total GHS Investment</span>
                   <div className="flex items-baseline gap-2 lg:gap-3"><span className="text-4xl lg:text-5xl font-montserrat font-black uppercase text-white tracking-tighter leading-none">₵{state.result?.totalGHS?.toLocaleString()}</span></div>
                </div>
                <div className="sm:text-right">
                   <span className="text-[7px] lg:text-[8px] font-black text-[#D4AF37] uppercase tracking-widest">USD estimate</span>
                   <p className="text-xl lg:text-2xl font-montserrat font-black uppercase text-white leading-none">${state.result?.totalUSD?.toLocaleString()}</p>
                </div>
              </div>
              <p className="text-lg lg:text-xl font-playfair text-white/60 leading-tight">"{state.result?.agentAdvice}"</p>
            </div>
            <button onClick={() => setState({...state, step: 1, result: null})} className="text-[8px] lg:text-[9px] font-mono uppercase text-white/20 hover:text-[#D4AF37] transition-all tracking-widest">← Restart calculator</button>
          </div>
        );
      default: 
        return (
          <div className="py-20 text-center"><button onClick={nextStep} className="px-10 lg:px-16 py-4 lg:py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-widest hover:bg-[#D4AF37] transition-all">Start Calculator</button></div>
        );
    }
  };

  const editorialTag = data.editorialTag || "Building Costs / Analysis";

  return (
    <div className="w-full h-full lg:h-screen bg-obsidian flex flex-col lg:flex-row animate-in fade-in duration-1000 overflow-hidden text-left">
      {/* LEFT COLUMN */}
      <div className="lg:w-1/2 border-r border-white/5 flex flex-col overflow-hidden bg-obsidian relative h-[50vh] lg:h-full shrink-0">
        <div className="absolute top-28 lg:top-40 left-6 lg:left-8 z-30 flex items-center gap-3">
          <div className="w-2 h-2 bg-[#D4AF37] animate-pulse" /><span className="font-mono text-[8px] lg:text-[9px] uppercase tracking-[0.4em] text-white/60 bg-obsidian/60 px-3 lg:px-4 py-1 border border-white/10 backdrop-blur-md">Building Calculator</span>
        </div>
        <div className="flex-grow flex flex-col justify-center px-6 lg:px-24">
          <div className="max-w-xl mx-auto w-full">{renderStep()}</div>
        </div>
        <div className="p-4 lg:p-8 bg-obsidian border-t border-white/5 flex items-center justify-between">
          <span className="text-white font-heading font-black text-[9px] lg:text-[10px] uppercase">Calculator_v5.1</span>
          <div className="flex gap-1">{[1,2,3,4,5,6,7,8,9,10].map(i => <div key={i} className={`w-1 h-3 transition-all duration-500 ${state.step >= i ? 'bg-[#D4AF37]' : 'bg-[#D4AF37]/10'}`} />)}</div>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className="lg:w-1/2 h-full flex flex-col bg-stone-deep heritage-grain shadow-inner">
         <div className="px-12 pt-[30px] lg:pt-[30px] pb-8 shrink-0 lg:px-24">
            <div className="space-y-4 mb-8">
               <Barcode className="mb-6 opacity-80" />
               <div className="flex items-center gap-4">
                  <div className="h-[2px] w-8 bg-[#CE1126]" /><span className="font-heading text-[10px] text-[#CE1126] uppercase tracking-[0.5em] font-black italic">{editorialTag}</span>
               </div>
               <h2 className="text-4xl lg:text-[70px] font-montserrat font-black uppercase tracking-tighter leading-[0.85] text-white">{renderContrastedTitle(data.title)}</h2>
            </div>
            <TacticalContentRenderer content={data.article} accentColor="#CE1126" slice={[0, 1]} />
         </div>

         <div className="flex-grow overflow-y-auto lg:invisible-scrollbar px-12 lg:px-24 pb-32">
            <ScrollPrompt />
            <TacticalContentRenderer content={data.article} accentColor="#CE1126" slice={[1]} />
         </div>
      </div>
    </div>
  );
};

export default CostEstimator;