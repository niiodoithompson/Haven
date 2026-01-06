
import React from 'react';
import { ProjectReport, UserInquiry, AgentStatus } from '../types';
import { renderContrastedTitle } from './EditorialUtils';

interface ReportViewProps {
  report: ProjectReport | null;
  inquiry: UserInquiry;
  isLoading?: boolean;
  agents?: AgentStatus[];
}

const ReportView: React.FC<ReportViewProps> = ({ report, inquiry }) => {
  if (!report) return null;

  return (
    <div className="animate-in fade-in duration-1000 space-y-24">
      {/* Executive Summary editorial spread */}
      <div className="space-y-10">
        <div className="flex items-center gap-6">
           <div className="h-[2px] w-12 bg-[#D4AF37]"/>
           <span className="font-heading text-[11px] text-[#D4AF37] font-black uppercase tracking-[0.5em]">Forensic Briefing / Summary</span>
        </div>
        <div className="p-12 lg:p-20 bg-white/[0.03] border-l-[12px] border-[#D4AF37] relative overflow-hidden">
          <div className="scan-line opacity-5" />
          <p className="font-serif italic text-4xl lg:text-5xl leading-tight text-white/95">
             "{report.summary}"
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-white/5 border border-white/10">
        <div className="p-12 space-y-8 border-r border-white/5">
           <h5 className="font-heading text-[10px] uppercase text-white/30 font-black tracking-[0.4em] italic">Legal Status Protocol</h5>
           <p className="font-serif italic font-black text-emerald-500 text-4xl uppercase tracking-tighter">{report.legalVerification.status}</p>
           <div className="space-y-3 pt-6">
             {report.legalVerification.risks.slice(0, 3).map((risk, i) => (
               <div key={i} className="flex gap-4 items-start">
                 <span className="text-[#CE1126] font-black mt-1">■</span>
                 <p className="text-[13px] text-white/50 font-serif italic leading-relaxed">{risk}</p>
               </div>
             ))}
           </div>
        </div>
        <div className="p-12 space-y-8">
           <h5 className="font-heading text-[10px] uppercase text-white/30 font-black tracking-[0.4em] italic">Projected CapEx Allocation</h5>
           <p className="font-serif italic font-black text-white text-6xl tracking-tighter">
             ${report.financialModel.totalEstimate.toLocaleString()}
           </p>
           <div className="pt-6">
              <span className="px-6 py-3 bg-white/5 border border-white/10 font-heading text-[10px] font-black text-white/40 uppercase tracking-widest">Grounded Estimate</span>
           </div>
        </div>
      </div>

      <div className="space-y-10">
         <div className="flex items-center gap-6">
            <div className="h-[2px] w-12 bg-[#CE1126]"/>
            <span className="font-heading text-[11px] text-[#CE1126] font-black uppercase tracking-[0.5em]">Verified Personnel / Task Force</span>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-white/5 border border-white/10">
            {report.serviceTaskForce.professionals.slice(0, 10).map((pro, i) => (
              <div key={i} className="flex justify-between items-center p-10 border-b border-white/5 hover:bg-white/[0.03] transition-all group">
                <div className="flex flex-col space-y-2">
                  <span className="text-xl font-heading font-black text-white group-hover:text-[#D4AF37] transition-colors uppercase tracking-tight italic">{pro.name}</span>
                  <span className="text-[10px] font-heading font-black text-white/20 uppercase tracking-[0.2em]">{pro.specialty || pro.category}</span>
                </div>
                <div className="flex flex-col items-end gap-3">
                   <span className="text-[10px] font-heading font-black text-emerald-500 italic uppercase">Verified_Node</span>
                   <a href={pro.mapUrl} target="_blank" rel="noreferrer" className="text-white/20 hover:text-white transition-all transform hover:scale-110">
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                   </a>
                </div>
              </div>
            ))}
         </div>
      </div>

      <div className="space-y-12">
         <div className="flex items-center gap-6">
            <div className="h-[2px] w-12 bg-[#D4AF37]"/>
            <span className="font-heading text-[11px] text-[#D4AF37] font-black uppercase tracking-[0.5em]">Resource Uplink / Digital Dossiers</span>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1 bg-white/5">
            {report.resourceHub.map((link, i) => (
              <a 
                key={i} 
                href={link.url} 
                target="_blank" 
                rel="noreferrer" 
                className="group p-10 border border-white/10 hover:border-[#D4AF37] transition-all block space-y-8"
              >
                <div className="flex justify-between items-start">
                  <span className="px-5 py-2 border border-white/10 text-[9px] font-heading font-black text-white/30 uppercase tracking-widest italic group-hover:border-[#D4AF37] group-hover:text-[#D4AF37] transition-colors">
                    {link.category}
                  </span>
                  <div className="w-10 h-10 border border-white/5 flex items-center justify-center group-hover:border-white transition-all">
                    <svg className="w-4 h-4 text-white/20 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                  </div>
                </div>
                <h6 className="font-serif italic font-black text-2xl text-white uppercase tracking-tight leading-tight">{link.title}</h6>
                <p className="font-serif italic text-sm text-white/40 leading-relaxed italic">"{link.description}"</p>
              </a>
            ))}
         </div>
      </div>
    </div>
  );
};

export default ReportView;
