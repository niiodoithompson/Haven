import React from 'react';
import { AgentStatus, AgentRole } from '../types';

interface AgentPanelProps {
  agents: AgentStatus[];
}

const AgentPanel: React.FC<AgentPanelProps> = ({ agents }) => {
  const getIcon = (role: AgentRole) => {
    switch (role) {
      case AgentRole.MANAGER: return '📋';
      case AgentRole.LEGAL: return '⚖️';
      case AgentRole.SOURCING: return '🏗️';
      case AgentRole.FINANCIAL: return '💰';
      case AgentRole.LOCAL_SCOUT: return '📍';
      case AgentRole.PERMIT_EXPEDITOR: return '⚡';
      case AgentRole.SUSTAINABILITY: return '🌿';
      case AgentRole.INVESTMENT: return '📈';
      case AgentRole.QUANTITY_SURVEYOR: return '📐';
      default: return '🤖';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working': return 'border-[#D4AF37] bg-[#D4AF37]/10';
      case 'completed': return 'border-emerald-500 bg-emerald-500/10';
      case 'error': return 'border-[#CE1126] bg-[#CE1126]/10';
      default: return 'border-white/5 bg-white/[0.02] opacity-40';
    }
  };

  const getLabelColor = (status: string) => {
    switch (status) {
      case 'working': return 'text-[#D4AF37]';
      case 'completed': return 'text-emerald-500';
      case 'error': return 'text-[#CE1126]';
      default: return 'text-white/20';
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 mb-10">
        <div className="h-[2px] w-8 bg-[#D4AF37]"/>
        <span className="font-heading text-[10px] text-white/40 uppercase tracking-[0.5em] font-black italic">Active Operational Matrix / Crew Brief</span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-1 bg-white/5">
        {agents.map((agent) => (
          <div 
            key={agent.role} 
            className={`relative p-8 border transition-all duration-700 flex flex-col items-start text-left overflow-hidden group ${getStatusColor(agent.status)}`}
          >
            {agent.status === 'working' && <div className="scan-line" />}
            
            <div className="flex justify-between items-start w-full mb-8">
              <div className={`w-14 h-14 rounded-none flex items-center justify-center text-2xl bg-black/40 border border-white/10 group-hover:scale-110 transition-transform ${agent.status === 'working' ? 'animate-pulse' : ''}`}>
                {getIcon(agent.role)}
              </div>
              <span className={`font-mono text-[9px] font-black uppercase tracking-[0.2em] ${getLabelColor(agent.status)}`}>
                {agent.status}
              </span>
            </div>
            
            <h3 className="font-heading font-black text-white text-sm uppercase leading-tight tracking-[0.1em] mb-4 h-10 overflow-hidden">
              {agent.role}
            </h3>
            
            <div className="w-full h-[1px] bg-white/10 mb-4 overflow-hidden">
               {agent.status === 'working' && <div className="h-full bg-[#D4AF37] animate-[pulse_1.5s_infinite] w-3/4"></div>}
               {agent.status === 'completed' && <div className="h-full bg-emerald-500 w-full"></div>}
               {agent.status === 'error' && <div className="h-full bg-[#CE1126] w-full"></div>}
            </div>
            
            <p className="font-serif italic text-xs text-white/40 line-clamp-2">
               {agent.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentPanel;