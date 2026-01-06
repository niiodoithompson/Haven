import React, { useState } from 'react';
import { CopywritingResult, ContentFormat, AgentStatus, AgentRole } from '../types';
import { runCopywritingCrewTask } from '../services/geminiService';

const CopywritingDashboard: React.FC = () => {
  const [format, setFormat] = useState<ContentFormat>('Blog Article');
  const [directive, setDirective] = useState('');
  const [result, setResult] = useState<CopywritingResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [agents, setAgents] = useState<AgentStatus[]>([
    { role: AgentRole.NARRATIVE_ARCHITECT, status: 'idle', message: 'Waiting for brief.' },
    { role: AgentRole.CONVERSION_CATALYST, status: 'idle', message: 'Hooks ready.' },
    { role: AgentRole.CULTURAL_LINGUIST, status: 'idle', message: 'Localizing logic.' },
    { role: AgentRole.SEO_SENTINEL, status: 'idle', message: 'Scanning keywords.' }
  ]);

  const formats: ContentFormat[] = ['Blog Article', 'Social Media Ad', 'Email Campaign', 'Course Module', 'Landing Page Copy'];

  const deployCrew = async () => {
    if (!directive) return;
    setIsLoading(true);
    setAgents(prev => prev.map(a => ({ ...a, status: 'working', message: 'Writing narrative...' })));
    setResult(null);

    try {
      const res = await runCopywritingCrewTask(format, directive);
      setResult(res);
      setAgents(prev => prev.map(a => ({ ...a, status: 'completed', message: 'Draft ready.' })));
    } catch (e) {
      setAgents(prev => prev.map(a => ({ ...a, status: 'error', message: 'System error.' })));
    } finally {
      setIsLoading(false);
    }
  };

  const getFriendlyRoleName = (role: AgentRole) => {
    switch(role) {
      case AgentRole.NARRATIVE_ARCHITECT: return "Story Architect";
      case AgentRole.CONVERSION_CATALYST: return "Sales Expert";
      case AgentRole.CULTURAL_LINGUIST: return "Cultural Liaison";
      case AgentRole.SEO_SENTINEL: return "Search Specialist";
      default: return role;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      {/* Header */}
      <div className="bg-[#0A0A0A] p-12 border border-white/10 flex flex-col lg:flex-row justify-between items-end gap-12">
        <div className="space-y-4">
           <div className="flex items-center gap-4">
              <div className="w-2 h-2 bg-[#CE1126]" />
              <h3 className="font-heading font-black text-[10px] text-[#CE1126] uppercase tracking-widest">Creative Studio</h3>
           </div>
           <h2 className="text-5xl font-black uppercase italic tracking-tighter">AI Writing Lab</h2>
           <p className="font-serif italic text-white/40 text-xl max-w-xl leading-relaxed">Generate persuasive heritage-focused content using specialized AI writing agents.</p>
        </div>
        <button 
          onClick={deployCrew}
          disabled={isLoading || !directive}
          className="px-16 py-6 bg-white text-black font-heading font-black text-xl uppercase tracking-widest hover:bg-[#CE1126] transition-all disabled:opacity-50"
        >
          {isLoading ? 'Writing...' : 'Start AI Writer'}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Format Select */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-[#0A0A0A] p-6 border border-white/10">
            <h4 className="font-heading font-black text-[10px] font-black text-white/40 uppercase tracking-widest">Document Type</h4>
          </div>
          <div className="flex flex-col gap-2">
            {formats.map(f => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`p-6 font-heading font-black text-xs uppercase tracking-widest text-left transition-all border border-white/10 relative ${
                  format === f ? 'bg-white text-black' : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}
              >
                {format === f && <div className="absolute top-0 left-0 w-1.5 h-full bg-[#CE1126]" />}
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Command Terminal */}
        <div className="lg:col-span-9 bg-[#0A0A0A] p-12 border border-white/10 space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-widest">Writing Directive</h4>
            <span className="font-mono text-[9px] text-[#D4AF37] animate-pulse">ACTIVE</span>
          </div>
          <textarea 
            className="w-full h-80 bg-white/5 border border-white/10 p-10 text-[#CE1126] font-serif italic text-2xl outline-none focus:border-[#CE1126] transition-all placeholder:text-white/5"
            placeholder="Describe the topic, tone, and goals for this content..."
            value={directive}
            onChange={(e) => setDirective(e.target.value)}
          />
        </div>
      </div>

      {/* Agent Stream */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {agents.map((agent) => (
          <div key={agent.role} className={`p-8 border border-white/10 flex flex-col items-center text-center transition-all ${
            agent.status === 'working' ? 'bg-[#CE1126]/5 border-[#CE1126]/30' : 'bg-white/5'
          }`}>
            <h3 className="font-heading font-black text-[10px] uppercase text-white/30 mb-2 tracking-widest">{getFriendlyRoleName(agent.role)}</h3>
            <p className="font-serif italic text-xs text-white/80">{agent.message}</p>
          </div>
        ))}
      </div>

      {/* Narrative Result */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-12 animate-in fade-in duration-1000">
          <div className="lg:col-span-8 bg-white text-black p-20 relative shadow-2xl">
             <div className="absolute top-0 right-0 w-12 h-12 bg-[#CE1126]" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
             <h3 className="text-5xl font-black uppercase tracking-tighter mb-12 leading-tight border-b border-black/10 pb-8">{result.title}</h3>
             <div className="font-serif italic text-2xl leading-relaxed text-black/80 whitespace-pre-wrap">
               {result.body}
             </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
             <div className="bg-[#0A0A0A] p-12 border border-white/10 space-y-10 h-full">
                <section className="space-y-6">
                   <h4 className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-widest mb-6">Strategic Hooks</h4>
                   <ul className="space-y-6">
                     {result.psychologicalHooks.map((h, i) => (
                       <li key={i} className="font-serif italic text-xl text-white/60 pl-6 border-l-2 border-[#CE1126]">
                         "{h}"
                       </li>
                     ))}
                   </ul>
                </section>
                <div className="pt-8 border-t border-white/5">
                   <button className="w-full py-6 bg-[#D4AF37] text-black font-heading font-black text-xl uppercase tracking-widest hover:bg-white transition-all">
                     Copy Narrative
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CopywritingDashboard;