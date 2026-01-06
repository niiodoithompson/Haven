
import React from 'react';

interface CustomAgent {
  id: string;
  name: string;
  icon: string;
  painPoint: string;
  monetization: string;
  mission: string;
  category: string;
}

const customAgents: CustomAgent[] = [
  {
    id: 'c1',
    name: 'Ghana Land Guard AI',
    icon: '🛡️',
    painPoint: 'Losing life savings to land scams, double-selling, and legal battles.',
    monetization: 'Lead gen for lawyers & Pay-per-report model.',
    mission: 'Vets land titles by analyzing social media footprints, client testimonials, and cross-referencing registries from Ghana Bar and local trade associations.',
    category: 'Legal'
  },
  {
    id: 'c2',
    name: 'PermitPath Ghana Bot',
    icon: '📑',
    painPoint: 'Navigating confusing government requirements and avoiding demolition orders.',
    monetization: 'Premium access for templates & consulting upsells.',
    mission: 'Provides step-by-step guidance through District Assembly bureaucracy with localized checklists for Accra and Kumasi to ensure full regulatory building compliance.',
    category: 'Legal'
  },
  {
    id: 'c3',
    name: 'Material Price Pulse AI',
    icon: '📊',
    painPoint: 'Overpaying for materials due to lack of price transparency and inflation.',
    monetization: 'Affiliate commissions & subscription for daily alerts.',
    mission: 'Real-time price tracking for cement, iron rods, and sand across major markets to prevent overpayment and ensure project budget transparency.',
    category: 'Finance'
  },
  {
    id: 'c4',
    name: 'Artisan Scout AI',
    icon: '👷',
    painPoint: 'Poor construction quality and unreliable local labor.',
    monetization: 'Commission on bookings & featured listings.',
    mission: 'Vetting agent checking social media, testimonials, and trade associations to connect property owners with verified local masons, electricians, and plumbers.',
    category: 'Labor'
  },
  {
    id: 'c5',
    name: 'Diaspora Site Watch AI',
    icon: '📸',
    painPoint: 'Being cheated by relatives or contractors while managing a build from overseas.',
    monetization: 'Monthly subscription & inspection services.',
    mission: 'Remote assistant interpreting site photos and video updates to report objective progress, ensuring diaspora investors remain in control of construction.',
    category: 'Monitoring'
  },
  {
    id: 'c6',
    name: 'Ghana Building Code Expert',
    icon: '📐',
    painPoint: 'Costly structural failures or non-compliance fines and shutdowns.',
    monetization: 'Lead gen for engineers & compliance checklist sales.',
    mission: 'AI agent trained on National Building Regulations providing instant technical compliance advice to prevent structural failures and avoid government fines.',
    category: 'Design'
  }
];

const CustomAgentDirectory: React.FC = () => {
  return (
    <section className="py-48 bg-[#fdfcfb] text-black">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-20 items-end mb-24">
          <div className="lg:w-2/3">
             <div className="inline-flex items-center gap-3 mb-8">
               <span className="h-[1px] w-12 bg-black" />
               <span className="font-heading text-[10px] text-black font-black uppercase tracking-[0.4em]">Feature / The Directory</span>
             </div>
             <h2 className="font-serif italic text-6xl md:text-9xl tracking-tighter leading-[0.8]">
               The Utility <br/> 
               <span className="text-slate-200">Task Force.</span>
             </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-24 gap-x-12">
          {customAgents.map((agent) => (
            <div 
              key={agent.id} 
              className="group border-b border-black/5 pb-12 flex flex-col h-full"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-16 h-16 bg-slate-50 border border-black/5 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  {agent.icon}
                </div>
                <span className="font-heading text-[8px] text-slate-300 uppercase tracking-widest">{agent.category}</span>
              </div>

              <h3 className="font-serif italic text-4xl mb-6 group-hover:text-[#CE1126] transition-colors">
                {agent.name}
              </h3>

              <div className="space-y-6 flex-grow">
                <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
                  "{agent.mission}"
                </p>
                
                <div className="p-6 bg-red-50/50 border-l-2 border-[#CE1126]">
                  <p className="text-[10px] font-heading font-black text-[#CE1126] uppercase mb-1">Critical Vector</p>
                  <p className="text-xs font-bold text-slate-800">
                    {agent.painPoint}
                  </p>
                </div>
              </div>

              <div className="pt-8 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-heading font-black text-slate-300 uppercase">Model</p>
                  <p className="text-xs font-bold text-black">{agent.monetization}</p>
                </div>
                <button className="px-6 py-3 bg-black text-white font-heading text-[10px] uppercase tracking-widest hover:bg-[#CE1126] transition-all">
                  Activate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomAgentDirectory;
