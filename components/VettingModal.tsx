
import React, { useEffect, useState } from 'react';
import { LocalProfessional, VettingReport } from '../types';
import { runArtisanVetting } from '../services/geminiService';

interface VettingModalProps {
  artisan: LocalProfessional;
  onClose: () => void;
  onVetted?: (report: VettingReport) => void;
}

const VettingModal: React.FC<VettingModalProps> = ({ artisan, onClose, onVetted }) => {
  const [report, setReport] = useState<VettingReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVetting = async () => {
      try {
        const res = await runArtisanVetting(artisan.name, artisan.category, artisan.location);
        setReport(res);
        if (onVetted) {
          onVetted(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVetting();
  }, [artisan, onVetted]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[3.5rem] shadow-2xl border border-slate-100 overflow-hidden relative heritage-grain">
        <button onClick={onClose} className="absolute top-8 right-8 w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors z-20">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="p-12 relative z-10">
          <div className="flex items-start justify-between mb-12">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-[#050505] rounded-[2rem] flex items-center justify-center text-white text-4xl shadow-xl border border-white/10 relative overflow-hidden">
                👷
                <div className="scan-line opacity-20" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">{artisan.name}</h3>
                <div className="flex items-center gap-3">
                  <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">Artisan Scout AI Vetting</p>
                  {report?.isVerified && (
                    <div className="flex items-center gap-1 bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded border border-[#D4AF37]/30">
                       <span className="text-[8px] font-black uppercase tracking-widest">Verified Pro</span>
                       <span className="text-[10px]">✨</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-6">
              <div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
              <div className="text-center space-y-2">
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest animate-pulse">
                  Synchronizing Platform Matrices...
                </p>
                <p className="text-slate-300 font-serif italic text-xs">
                  Cross-referencing Maps, Forums, and Social Logs...
                </p>
              </div>
            </div>
          ) : report ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-2 gap-6">
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 relative overflow-hidden">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-4">Master Integrity Node</span>
                  <div className="flex items-end gap-2">
                    <span className={`text-6xl font-black tracking-tighter ${report.overallScore > 80 ? 'text-emerald-600' : 'text-slate-900'}`}>{report.overallScore}</span>
                    <span className="text-blue-600 font-black mb-2 text-sm">/ 100</span>
                  </div>
                  <div className="mt-6 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${report.isVerified ? 'bg-[#D4AF37]' : 'bg-blue-600'}`} style={{width: `${report.overallScore}%`}} />
                  </div>
                </div>
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col justify-center">
                  <div className="space-y-4">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Social Vector</span>
                      <span className="font-black text-slate-900 uppercase text-xs">{report.socialPresence} Portfolio</span>
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Registry Sync</span>
                      <span className="font-black text-blue-600 uppercase text-xs">{report.tradeAssocStatus}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <div className="h-[1px] w-4 bg-slate-300" /> Intelligence Briefing
                  </h4>
                  <p className="text-slate-600 font-medium leading-relaxed italic text-lg">"{report.testimonialSummary}"</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {report.inconsistencies.length > 0 && (
                    <div className="p-8 bg-amber-50 rounded-[2rem] border border-amber-100">
                      <h4 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span>⚠️</span> Platform Inconsistencies
                      </h4>
                      <ul className="space-y-3">
                        {report.inconsistencies.map((inc, i) => (
                          <li key={i} className="text-[11px] font-bold text-amber-900 leading-tight flex items-start gap-2">
                            <span className="mt-1 text-amber-400">■</span>
                            {inc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {report.redFlags.length > 0 && (
                    <div className="p-8 bg-red-50 rounded-[2rem] border border-red-100">
                      <h4 className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span>🚩</span> Risk Detection
                      </h4>
                      <ul className="space-y-3">
                        {report.redFlags.map((flag, i) => (
                          <li key={i} className="text-[11px] font-bold text-red-800 leading-tight flex items-start gap-2">
                            <span className="mt-1 text-red-400">■</span>
                            {flag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-center md:text-left">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Final Operational Decree</span>
                    <p className={`text-xl font-black uppercase tracking-tighter ${report.isVerified ? 'text-[#D4AF37]' : 'text-slate-900'}`}>
                      {report.recommendation}
                    </p>
                  </div>
                  <button onClick={onClose} className="px-10 py-5 bg-[#050505] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#D4AF37] hover:text-black transition-all shadow-xl">
                    Terminate Session
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#CE1126] via-[#D4AF37] to-[#006B3F] opacity-30" />
      </div>
    </div>
  );
};

export default VettingModal;
