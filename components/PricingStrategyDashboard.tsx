import React, { useState } from 'react';
import { PricingStrategyResult, AgentStatus, AgentRole } from '../types';
import { runPricingStrategyTask } from '../services/geminiService';

const PricingStrategyDashboard: React.FC = () => {
  const [strategy, setStrategy] = useState<PricingStrategyResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [directive, setDirective] = useState('');
  
  const [agents, setAgents] = useState<AgentStatus[]>([
    { role: AgentRole.PRICING_ANALYST, status: 'idle', message: 'Ready to research.' },
    { role: AgentRole.MONETIZATION_STRATEGIST, status: 'idle', message: 'Standing by.' },
    { role: AgentRole.CONVERSION_OPTIMIZER, status: 'idle', message: 'Strategy ready.' },
    { role: AgentRole.FINANCIAL_FORECASTER, status: 'idle', message: 'Modeling active.' }
  ]);

  const deployTaskForce = async () => {
    setIsLoading(true);
    setAgents(prev => prev.map(a => ({ 
      ...a, 
      status: 'working', 
      message: 'Analyzing market...' 
    })));

    try {
      const result = await runPricingStrategyTask(directive);
      setStrategy(result);
      setAgents(prev => prev.map(a => ({ ...a, status: 'completed', message: 'Analysis complete.' })));
    } catch (e) {
      setAgents(prev => prev.map(a => ({ ...a, status: 'error', message: 'Update failed.' })));
    } finally {
      setIsLoading(false);
    }
  };

  const getFriendlyRoleName = (role: AgentRole) => {
    switch(role) {
      case AgentRole.PRICING_ANALYST: return "Market Analyst";
      case AgentRole.MONETIZATION_STRATEGIST: return "Growth Expert";
      case AgentRole.CONVERSION_OPTIMIZER: return "Behavioral Lead";
      case AgentRole.FINANCIAL_FORECASTER: return "Revenue Specialist";
      default: return role;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      {/* Header Panel */}
      <div className="bg-[#0A0A0A] p-12 border border-white/10 flex flex-col lg:flex-row justify-between items-start gap-12">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
             <div className="w-2 h-2 bg-[#D4AF37]" />
             <h3 className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-widest">Plan Optimization</h3>
          </div>
          <h2 className="text-5xl font-black text-white uppercase italic tracking-tighter">Pricing Strategy</h2>
          <p className="font-serif italic text-white/40 text-xl max-w-xl leading-relaxed">Optimize your membership tiers based on market demand and value delivery.</p>
        </div>
        <button 
          onClick={deployTaskForce}
          disabled={isLoading}
          className="px-12 py-6 bg-white text-black font-heading font-black text-xl uppercase tracking-widest hover:bg-[#CE1126] transition-all disabled:opacity-50"
        >
          {isLoading ? 'Updating Plans...' : 'Run Pricing Analysis'}
        </button>
      </div>

      {/* Terminal Input */}
      <div className="bg-[#0A0A0A] border border-white/10 p-12 space-y-6">
        <div className="flex justify-between items-center">
           <h4 className="font-heading font-black text-[10px] text-white/30 uppercase tracking-widest">Strategic Goals</h4>
           <span className="font-mono text-[9px] text-[#CE1126] animate-pulse">EDIT MODE</span>
        </div>
        <textarea 
          className="w-full h-40 bg-white/5 border border-white/10 p-8 text-[#D4AF37] font-serif italic text-xl outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/10"
          placeholder="Describe your goals for the new pricing structure..."
          value={directive}
          onChange={(e) => setDirective(e.target.value)}
        />
      </div>

      {/* Agent Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {agents.map((agent) => (
          <div key={agent.role} className={`p-8 border border-white/10 flex flex-col items-center text-center group transition-all ${
            agent.status === 'working' ? 'bg-[#D4AF37]/5 border-[#D4AF37]/30' : 'bg-white/5'
          }`}>
            <span className="text-3xl mb-4 grayscale group-hover:grayscale-0 transition-all opacity-40 group-hover:opacity-100">
              {agent.role === AgentRole.PRICING_ANALYST ? '📊' : '🎯'}
            </span>
            <h3 className="font-heading font-black text-[10px] uppercase text-white/40 mb-2 tracking-widest">{getFriendlyRoleName(agent.role)}</h3>
            <p className="font-serif italic text-xs text-white/80">{agent.message}</p>
          </div>
        ))}
      </div>

      {/* Results Spread */}
      {strategy && (
        <div className="space-y-8 animate-in fade-in duration-1000 mt-12">
          <div className="bg-[#0A0A0A] border border-white/10 p-12 space-y-12">
             <div className="border-l-4 border-[#CE1126] pl-8 space-y-4">
                <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">{strategy.strategyName}</h3>
                <p className="font-serif italic text-white/60 text-2xl max-w-2xl leading-relaxed">"{strategy.rationale}"</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {strategy.tiers.map((tier, i) => (
                  <div key={i} className={`p-10 border border-white/10 flex flex-col h-full transition-all hover:-translate-y-2 ${
                    tier.recommended ? 'bg-white text-black scale-105 z-10' : 'bg-black text-white'
                  }`}>
                    <div className="mb-10 border-b border-current pb-8">
                      <h4 className="font-heading font-black text-[10px] uppercase tracking-widest mb-4 opacity-40">{tier.name}</h4>
                      <div className="flex items-baseline gap-2">
                        <span className="text-6xl font-black tracking-tighter">{tier.price}</span>
                        <span className="font-serif italic text-sm opacity-40">/ {tier.billing}</span>
                      </div>
                    </div>
                    <ul className="space-y-4 mb-12 flex-grow">
                      {tier.features.map((feat, j) => (
                        <li key={j} className="flex gap-3 text-xs font-heading font-bold uppercase tracking-tight">
                          <span className="text-[#CE1126] group-hover:scale-125 transition-transform">✓</span> {feat}
                        </li>
                      ))}
                    </ul>
                    <button className={`w-full py-5 font-heading font-black text-sm uppercase tracking-widest transition-all ${
                      tier.recommended ? 'bg-[#CE1126] text-white hover:bg-black' : 'bg-white/10 text-white hover:bg-[#D4AF37]'
                    }`}>
                      {tier.cta}
                    </button>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PricingStrategyDashboard;