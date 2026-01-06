import React, { useState, useEffect } from 'react';
import PricingStrategyDashboard from './PricingStrategyDashboard';
import CopywritingDashboard from './CopywritingDashboard';
import PublisherDashboard from './PublisherDashboard';
import ContentMasterMatrix from './ContentMasterMatrix';
import IntelligenceLab from './IntelligenceLab';
import CoverDesigner from './CoverDesigner';
import AdvertisingManager from './AdvertisingManager';
import { runWebsiteDossierAnalysis } from '../services/geminiService';
import { Barcode, renderContrastedTitle } from './EditorialUtils';
import { 
  getVaultConfig, 
  saveVaultConfig, 
  VaultConfig, 
  fetchVaultFromSupabase, 
  getSupabase,
  loginToAsase,
  getAsaseSession,
  logoutOfAsase
} from '../services/supabaseClient';
import { DynamicSlide, AgentRole } from '../types';

const STAFF_ROSTER = [
  { role: AgentRole.NARRATIVE_ARCHITECT, name: 'Ama Asante', bio: 'Directs global narrative quality, editorial tone, and brand consistency.', icon: '✍️', dept: 'Editorial' },
  { role: AgentRole.SEO_SENTINEL, name: 'Yaw Boateng', bio: 'Engineers search visibility and organic reach for every intelligence node.', icon: '🚀', dept: 'Growth' },
  { role: AgentRole.LAYOUT_DESIGNER, name: 'Kofi Mensah', bio: 'Architects the visual flow, UI/UX consistency, and 3D transition logic.', icon: '🎨', dept: 'Production' },
  { role: AgentRole.MONETIZATION_STRATEGIST, name: 'Efua Gyasi', bio: 'Calibrates circulation tiers, pricing models, and revenue streams.', icon: '💰', dept: 'Finance' },
  { role: AgentRole.GRAPHICS_STUDIO, name: 'Ekow Darko', bio: 'Synthesizes high-fidelity visual assets using the Nano Banana image engine.', icon: '📸', dept: 'Creative' },
  { role: AgentRole.CONVERSION_CATALYST, name: 'Adwoa Sarfo', bio: 'Optimizes lead conversion, ad copy, and psychological marketing hooks.', icon: '🎯', dept: 'Marketing' }
];

const StatusLED: React.FC<{ active: boolean; error?: boolean; label: string }> = ({ active, error, label }) => (
  <div className="flex items-center gap-2 px-3 py-1 bg-obsidian/40 border border-white/5 rounded-full">
    <div className={`w-1.5 h-1.5 rounded-full ${error ? 'bg-red-500 animate-pulse' : active ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-white/10'}`} />
    <span className="font-mono text-[7px] uppercase tracking-widest text-white/40">{label}</span>
  </div>
);

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'publisher' | 'monetization' | 'ai_writing' | 'graphics' | 'smart_scan' | 'settings' | 'cover' | 'ads'>('matrix');
  const [editingSlide, setEditingSlide] = useState<DynamicSlide | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [analyzingUrl, setAnalyzingUrl] = useState('https://www.asase.com/');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [config, setConfig] = useState<VaultConfig>(getVaultConfig());
  const [isHydrating, setIsHydrating] = useState(false);
  
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const initVaultAndAuth = async () => {
      setIsHydrating(true);
      
      const session = await getAsaseSession();
      setIsAuthenticated(!!session);

      const cloudConfig = await fetchVaultFromSupabase();
      if (cloudConfig) {
        setConfig(prev => ({ ...prev, ...cloudConfig }));
        localStorage.setItem('asase_vault_config', JSON.stringify(cloudConfig));
        if (cloudConfig.geminiApiKey) {
          (window as any).process.env.API_KEY = cloudConfig.geminiApiKey;
        }
      } else {
        setConfig(getVaultConfig());
      }
      setIsHydrating(false);
    };
    initVaultAndAuth();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    
    const result = await loginToAsase(loginForm.username, loginForm.password);
    
    if (result.success) {
      setIsAuthenticated(true);
    } else {
      setAuthError(result.error || "Login Failed. Please check your credentials.");
    }
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await logoutOfAsase();
    setIsAuthenticated(false);
  };

  const handleSave = async () => {
    setSaveStatus('Securing Credentials...');
    await saveVaultConfig(config);
    setSaveStatus('Vault Synchronized');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const startEditing = (slide: DynamicSlide) => {
    setEditingSlide(slide);
    setActiveTab('publisher');
  };

  if (isAuthenticated === null) {
    return (
      <div className="h-full w-full bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-b-2 border-[#D4AF37] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="h-full w-full bg-obsidian flex flex-col items-center justify-center p-6 lg:p-24 heritage-grain">
        <div className="scan-line opacity-10" />
        <div className="max-w-md w-full bg-stone-deep border border-white/10 p-10 lg:p-16 relative shadow-[0_50px_100px_rgba(0,0,0,1)] text-left">
           <div className="absolute top-0 right-0 w-12 h-12 bg-[#CE1126]" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} />
           
           <div className="space-y-2 mb-12">
              <div className="flex items-center gap-3">
                 <div className="h-[1px] w-6 bg-[#D4AF37]" />
                 <span className="font-heading font-black text-[9px] text-[#D4AF37] uppercase tracking-[0.4em]">Admin Access</span>
              </div>
              <h2 className="text-4xl font-serif font-black italic tracking-tighter text-white uppercase leading-none">Login</h2>
              <p className="text-white/30 font-serif italic text-sm">Enter your credentials to access the editorial matrix.</p>
           </div>

           <form onSubmit={handleLoginSubmit} className="space-y-8">
              <div className="space-y-6">
                 <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Username</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full bg-obsidian border border-white/10 p-5 text-[#D4AF37] font-mono text-xs outline-none focus:border-[#D4AF37] transition-all" 
                      placeholder="Username" 
                      value={loginForm.username}
                      onChange={e => setLoginForm({...loginForm, username: e.target.value})}
                    />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block px-1">Password</label>
                    <input 
                      type="password" 
                      required 
                      className="w-full bg-obsidian border border-white/10 p-5 text-[#D4AF37] font-mono text-xs outline-none focus:border-[#D4AF37] transition-all" 
                      placeholder="Password" 
                      value={loginForm.password}
                      onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                    />
                 </div>
              </div>

              {authError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-[#CE1126] font-mono text-[9px] uppercase tracking-widest animate-pulse">
                  Error: {authError}
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoggingIn}
                className="w-full py-6 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.3em] hover:bg-[#D4AF37] transition-all shadow-2xl disabled:opacity-50"
              >
                {isLoggingIn ? 'Verifying...' : 'Login →'}
              </button>

              <div className="flex justify-between items-center opacity-20 px-1 mt-4">
                 <Barcode className="h-4" />
                 <span className="font-mono text-[7px] uppercase tracking-widest">Protocol Version 5.1.0</span>
              </div>
           </form>
        </div>
      </div>
    );
  }

  const departments = [
    { id: 'matrix', label: 'Headquarters', sub: 'Operations' },
    { id: 'cover', label: 'Cover Identity', sub: 'Branding' },
    { id: 'ads', label: 'Ad Operations', sub: 'Listings' },
    { id: 'publisher', label: 'Production', sub: 'Desk' },
    { id: 'monetization', label: 'Circulation', sub: 'Revenue' },
    { id: 'ai_writing', label: 'Editorial', sub: 'Lab' },
    { id: 'graphics', label: 'Creative', sub: 'Studio' },
    { id: 'smart_scan', label: 'Intelligence', sub: 'Probe' },
    { id: 'settings', label: 'The Vault', sub: 'Executive' }
  ];

  return (
    <div className="w-full bg-obsidian text-white heritage-grain selection:bg-[#D4AF37] selection:text-black pb-48">
      {/* HEADER HERO */}
      <div className="relative min-h-[35vh] lg:h-[45vh] flex flex-col justify-end px-6 lg:px-24 pb-12 lg:pb-16 overflow-hidden bg-obsidian border-b border-white/5">
        <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2000" className="absolute inset-0 w-full h-full object-cover brightness-[0.2]" alt="HQ" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
          <div className="space-y-3 lg:space-y-4 text-left">
            <div className="flex items-center gap-4 lg:gap-6">
              <div className="h-[2px] w-8 lg:w-12 bg-[#D4AF37]" />
              <span className="font-heading text-[9px] lg:text-[11px] font-black uppercase tracking-[0.4em] lg:tracking-[0.5em] text-[#D4AF37]">Editorial Headquarters</span>
            </div>
            <h1 className="text-3xl lg:text-7xl font-serif font-black italic tracking-tighter leading-none">
              {renderContrastedTitle("Magazine Operations")}
            </h1>
          </div>
          <button 
            onClick={handleLogout}
            className="px-6 py-3 border border-[#CE1126] text-[#CE1126] font-heading font-black text-[10px] uppercase tracking-widest hover:bg-[#CE1126] hover:text-white transition-all"
          >
            Logout
          </button>
        </div>
      </div>

      {/* DEPARTMENT NAV TABS (NON-STICKY TO AVOID COLLISION) */}
      <div className="z-[100] px-4 lg:px-24 -mt-6 lg:-mt-10">
        <div className="bg-stone-deep border border-white/10 shadow-2xl flex md:grid md:grid-cols-9 backdrop-blur-3xl overflow-x-auto hide-scrollbar touch-pan-x">
          {departments.map(dept => (
            <button
              key={dept.id}
              onClick={() => {
                setActiveTab(dept.id as any);
                if (dept.id !== 'publisher') setEditingSlide(null);
              }}
              className={`group p-4 lg:p-6 text-left transition-all relative border-r border-white/5 last:border-r-0 min-w-[140px] md:min-w-0 ${
                activeTab === dept.id ? 'bg-white text-black' : 'hover:bg-white/[0.02] text-white/40 hover:text-white'
              }`}
            >
              <div className="flex flex-col">
                <span className="font-heading font-black text-[9px] lg:text-[10px] uppercase tracking-widest leading-none mb-1">{dept.label}</span>
                <span className="font-serif italic text-[8px] opacity-40 leading-none">{dept.sub}</span>
              </div>
              {activeTab === dept.id && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#CE1126]" />}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="px-6 lg:px-24 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'matrix' && <ContentMasterMatrix onEdit={startEditing} onQuickCreate={(t) => { setActiveTab('publisher'); }} />}
          {activeTab === 'cover' && <CoverDesigner />}
          {activeTab === 'ads' && <AdvertisingManager />}
          {activeTab === 'publisher' && <PublisherDashboard initialSlide={editingSlide} onFinished={() => setActiveTab('matrix')} />}
          {activeTab === 'monetization' && <PricingStrategyDashboard />}
          {activeTab === 'ai_writing' && <CopywritingDashboard />}
          {activeTab === 'graphics' && <IntelligenceLab />}
          {activeTab === 'smart_scan' && (
             <div className="bg-white/[0.03] border border-white/10 p-8 lg:p-16 space-y-8 lg:space-y-12 text-left">
                <h3 className="text-3xl lg:text-5xl font-black uppercase italic tracking-tighter">Intelligence Probing</h3>
                <div className="flex flex-col md:flex-row gap-4">
                  <input type="text" className="flex-grow bg-obsidian border border-white/20 p-6 lg:p-8 font-serif italic text-xl lg:text-3xl text-[#D4AF37] outline-none" value={analyzingUrl} onChange={e => setAnalyzingUrl(e.target.value)} />
                  <button onClick={async () => {
                    if (!analyzingUrl) return;
                    setIsAnalyzing(true);
                    try {
                      await runWebsiteDossierAnalysis(analyzingUrl);
                      setSaveStatus('Intelligence Grounded');
                      setTimeout(() => setSaveStatus(null), 3000);
                    } catch (e) {
                      setSaveStatus('Scan Interrupted');
                    } finally {
                      setIsAnalyzing(false);
                    }
                  }} disabled={isAnalyzing} className="px-10 py-5 lg:px-16 lg:py-8 bg-white text-black font-heading font-black text-xs uppercase tracking-[0.4em] hover:bg-[#CE1126] transition-all disabled:opacity-20">{isAnalyzing ? 'PROBING...' : 'INITIATE SCAN →'}</button>
                </div>
             </div>
          )}
          {activeTab === 'settings' && (
            <div className="text-left space-y-16 lg:space-y-24">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {STAFF_ROSTER.map(member => (
                  <div key={member.role} className="p-6 lg:p-10 bg-white/[0.02] border border-white/10 group hover:border-[#D4AF37] transition-all">
                     <h4 className="font-heading font-black text-xl lg:text-2xl uppercase text-white group-hover:text-[#D4AF37]">{member.name}</h4>
                     <p className="font-mono text-[9px] text-white/30 uppercase tracking-[0.2em] mb-4">{member.role}</p>
                     <h5 className="font-serif italic text-xs lg:text-sm text-white/50 leading-relaxed">"{member.bio}"</h5>
                  </div>
                ))}
              </div>

              <div className="pt-16 lg:pt-24 border-t border-white/10 space-y-20">
                <div className="flex justify-between items-end">
                  <div className="space-y-4">
                    <h3 className="text-3xl lg:text-5xl font-black uppercase italic tracking-tighter">Executive Vault</h3>
                    <p className="text-white/40 font-serif italic text-lg max-w-2xl leading-relaxed">Secure the editorial infrastructure by managing API handshakes and intelligence parameters.</p>
                  </div>
                  {isHydrating && (
                    <div className="flex items-center gap-3 animate-pulse">
                      <div className="w-2 h-2 bg-[#D4AF37] rounded-full" />
                      <span className="font-mono text-[8px] uppercase text-[#D4AF37]">Hydrating Cloud Data...</span>
                    </div>
                  )}
                </div>

                <div className="space-y-16">
                  <div className="space-y-8">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] w-6 bg-[#D4AF37]" />
                        <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-[0.4em]">Intelligence Matrix (Gemini API)</span>
                      </div>
                      <StatusLED active={!!config.geminiApiKey} label="AI Node Sync" />
                    </div>
                    <div className="grid grid-cols-1 gap-8">
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Gemini API Key</label>
                        <input type="password" placeholder="••••••••••••••••" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-[#D4AF37] outline-none focus:border-[#D4AF37]" value={config.geminiApiKey} onChange={e => setConfig({...config, geminiApiKey: e.target.value})} />
                        <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Required for automated dossiers, image synthesis, and tactical chat.</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] w-6 bg-emerald-500" />
                        <span className="font-mono text-[8px] text-emerald-500 uppercase tracking-[0.4em]">Database Persistence (Supabase)</span>
                      </div>
                      <StatusLED active={!!getSupabase()} label="DB Node Sync" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Supabase URL</label>
                        <input type="text" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-white outline-none focus:border-[#D4AF37]" value={config.supabaseUrl} onChange={e => setConfig({...config, supabaseUrl: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Supabase Anon Key</label>
                        <input type="password" placeholder="••••••••••••••••" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-white outline-none focus:border-[#D4AF37]" value={config.supabaseKey} onChange={e => setConfig({...config, supabaseKey: e.target.value})} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] w-6 bg-[#CE1126]" />
                        <span className="font-mono text-[8px] text-[#CE1126] uppercase tracking-[0.4em]">External Operations (PayPal, Resend, YouTube)</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">PayPal Client ID</label>
                        <input type="text" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-white outline-none focus:border-[#D4AF37]" value={config.paypalClientId} onChange={e => setConfig({...config, paypalClientId: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">Resend API Key</label>
                        <input type="password" placeholder="••••••••••••••••" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-white outline-none focus:border-[#D4AF37]" value={config.resendApiKey} onChange={e => setConfig({...config, resendApiKey: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] uppercase font-black text-white/20 tracking-widest block">YouTube Data API Key</label>
                        <input type="password" placeholder="••••••••••••••••" className="w-full bg-white/5 border border-white/10 p-4 font-mono text-[10px] text-white outline-none focus:border-[#D4AF37]" value={config.youtubeApiKey} onChange={e => setConfig({...config, youtubeApiKey: e.target.value})} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row items-center gap-8">
                  <button onClick={handleSave} className="px-16 py-6 bg-white text-black font-heading font-black text-xs uppercase hover:bg-[#D4AF37] transition-all shadow-2xl">Sync Vault Protocols →</button>
                  {saveStatus && (
                    <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-500">
                       <Barcode className="h-4" />
                       <span className="font-mono text-[10px] text-[#D4AF37] uppercase tracking-widest">{saveStatus}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;