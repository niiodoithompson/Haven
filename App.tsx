import React, { useState, useEffect, useRef } from 'react';
import { DynamicSlide, CoverConfig, AdvertisingConfig, AgentRole } from './types';
import AccraStatus from './components/AccraStatus';
import TacticalChatbot from './components/TacticalChatbot';
import AdminDashboard from './components/AdminDashboard';
import PriceWall from './components/PriceWall';
import IframePage from './components/IframePage';
import FullTerminalPage from './components/FullTerminalPage';
import WebSlideshowWidget from './components/WebSlideshowWidget';
import PortalSlideshowWidget from './components/PortalSlideshowWidget';
import OnlineCourses from './components/OnlineCourses';
import VideoGallery from './components/VideoGallery';
import AdArticleWidget from './components/AdArticleWidget';
import ForensicArticleWidget from './components/ForensicArticleWidget';
import CostEstimator from './components/CostEstimator';
import PremiumAgents from './components/PremiumAgents'; 
import ContactPage from './components/ContactPage';
import AdvertisingPage from './components/AdvertisingPage';
import { 
  AsaseLogo, 
  MagazineFooter, 
  Barcode,
  TraditionalBarcode
} from './components/EditorialUtils';
import { fetchSlidesFromSupabase, fetchCoverConfig, fetchAdvertisingConfig, getVaultConfig, fetchVaultFromSupabase } from './services/supabaseClient';

const TRANSITION_SFX = "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3";

const DEFAULT_DYNAMIC_NODES: DynamicSlide[] = [
  {
    id: 'intel-lab',
    template: 'forensic_blog', 
    label: 'Studio',
    sub: 'Design Lab',
    category: 'Design',
    accentColor: '#D4AF37',
    published: true,
    isPaid: false,
    price: '0.00',
    createdAt: 0,
    data: { 
      title: "Building Design Lab",
      editorialTag: "Project Design / Lab",
      overlayTitle: "Build Intelligence",
      overlayDescription: "The Haven Studio provides design verification and architectural planning for diaspora builders.",
      content: ["The Haven Studio provides design verification and architectural planning for diaspora builders.", "Ensure your property project is built on solid architectural foundations."]
    },
    seo: {
      searchTitle: "Ghana Property Design & Architecture Lab | Haven",
      metaDescription: "Verify your property design and architectural plans in Ghana with Haven's expert studio.",
      focusKeywords: ["Ghana Architecture", "Property Design", "Diaspora Builder"],
      slug: "building-design-lab"
    }
  }
];

const DEFAULT_COVER: CoverConfig = {
  bgImage: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=2000',
  issueLabel: 'Issue 01: The Strategic Returnee',
  headlineMain: 'THE PROPERTY',
  headlineAccent: 'EDITION.',
  description: 'Expert advice on land verification, construction costs, and reliable project management in Ghana.',
  featuredNodeId: 'intel-lab',
  buttonTitle: 'View Guide',
  buttonLink: '',
  seo: {
    searchTitle: "Haven | Ghana Property Intelligence for the Strategic Returnee",
    metaDescription: "Expert advice on land verification, construction costs, and project management for the West African diaspora. Issue 01: The Strategic Returnee.",
    focusKeywords: ["Ghana Real Estate", "Diaspora Investment", "Returnee Property Guide", "Accra Construction"],
    slug: "home"
  }
};

const DEFAULT_AD_CONFIG: AdvertisingConfig = {
  salesTitle: "The Diaspora Matrix",
  salesDescription: "Scale your brand within the world's most authoritative returnee property community.",
  salesArticle: "Haven provides a unique, high-trust environment for brands targeting the West African diaspora. Our readers are high-net-worth individuals actively looking to build, invest, and relocate. \n\nBy advertising in our digital magazine, you place your service at the point of decision. Whether it's through spotlight articles or integration into our AI expert terminals, your brand becomes a grounded node in their development journey.",
  plans: [
    { 
      id: 'full-terminal', 
      name: 'Full-Spectrum Terminal', 
      price: '199', 
      description: "Deploy your entire digital headquarters within our matrix for maximum immersive authority and direct engagement.", 
      features: ['Full Website Integration', 'Immersive Browser View', 'Direct Command Link'],
      paypalPlanId: 'P-FULL'
    },
    { 
      id: 'portal-cluster', 
      name: 'Strategic Portal Cluster', 
      price: '99', 
      description: "Secure prioritized links within our curated website matrix, connecting returnees directly to your essential services.", 
      features: ['Left Column Portal List', 'Editorial Context Wrap', 'Network Referral Sync'],
      paypalPlanId: 'P-CLUSTER'
    },
    { 
      id: 'ad-article', 
      name: 'Visual Spotlight Dossier', 
      price: '99', 
      description: "High-impact image sequencing paired with narrative intelligence, placing your brand at the heart of circulation.", 
      features: ['Rotating Visual Gallery', 'Spotlight Article Spread', 'Mobile First Logic'],
      paypalPlanId: 'P-ADART'
    },
    { 
      id: 'elite-uplink', 
      name: 'Elite Integrated Uplink', 
      price: '199', 
      description: "Professional editorial profiling synchronized with a live website portal for seamless conversion and high-trust vetting.", 
      features: ['Double Column Spread', 'Live Terminal Uplink', 'Executive Brand Profile'],
      paypalPlanId: 'P-ELITE'
    },
    { 
      id: 'narrative-spread', 
      name: 'Narrative Impact Spread', 
      price: '179', 
      description: "Dominate the narrative with a dedicated promotional write-up anchored by bold visual advertising brand assets.", 
      features: ['Deep Narrative Profiling', 'Static Ad Anchoring', 'SEO Sentinel Indexing'],
      paypalPlanId: 'P-SPREAD'
    }
  ],
  seo: {
    searchTitle: "Advertise with Haven | Reach the West African Diaspora Matrix",
    metaDescription: "Scale your brand within the world's most authoritative returnee property community. Reach high-net-worth diaspora investors today.",
    focusKeywords: ["Advertise to Diaspora", "Ghana Real Estate Marketing", "B2B Ghana Property"],
    slug: "advertise"
  }
};

interface MagazineSlide {
  id: string;
  label: string;
  sub: string;
  themeColor: string;
  accentColor: string;
  isDynamic?: boolean;
  dynamicData?: DynamicSlide;
}

const BASE_SLIDES: MagazineSlide[] = [
  { id: 'cover', label: 'Cover', sub: 'Home Building Guide', themeColor: '#020d0a', accentColor: '#D4AF37' },
  { id: 'advertising', label: 'Advertising', sub: 'Add Listing', themeColor: '#020d0a', accentColor: '#CE1126' },
  { id: 'admin', label: 'Control Center', sub: 'Management Tools', themeColor: '#020d0a', accentColor: '#CE1126' }
];

const App: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MagazineSlide[]>([]);
  const [unlockedNodes, setUnlockedNodes] = useState<Set<string>>(new Set());
  const [allSlides, setAllSlides] = useState<MagazineSlide[]>(BASE_SLIDES);
  const [coverConfig, setCoverConfig] = useState<CoverConfig>(DEFAULT_COVER);
  const [adConfig, setAdConfig] = useState<AdvertisingConfig>(DEFAULT_AD_CONFIG);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [showNavPing, setShowNavPing] = useState(false);

  const audioRef = useRef<HTMLDivElement | null>(null);

  // Preserve slide identity when allSlides array structure changes (e.g. after load)
  const lastSlideIdRef = useRef<string>(BASE_SLIDES[0].id);

  useEffect(() => {
    // Whenever allSlides changes, find the index of the slide we were previously on
    const newIdx = allSlides.findIndex(s => s.id === lastSlideIdRef.current);
    if (newIdx !== -1 && newIdx !== currentIdx) {
      setCurrentIdx(newIdx);
    }
  }, [allSlides]);

  // SEO METADATA SYNC PROTOCOL
  useEffect(() => {
    const currentSlide = allSlides[currentIdx];
    if (!currentSlide) return;

    // Track current ID for identity preservation
    lastSlideIdRef.current = currentSlide.id;

    let searchTitle = "Haven | The Diaspora Intelligence Edition";
    let metaDescription = "An authoritative editorial orchestrator for autonomous property agents in Ghana. Vol. 01: The Strategic Returnee.";
    let keywords = "Ghana Real Estate, Diaspora Investment, Returnee Guide";

    if (currentSlide.isDynamic && currentSlide.dynamicData?.seo) {
      const seo = currentSlide.dynamicData.seo;
      searchTitle = seo.searchTitle || `${currentSlide.label} | Haven`;
      metaDescription = seo.metaDescription || metaDescription;
      keywords = seo.focusKeywords?.join(', ') || keywords;
    } else if (currentSlide.id === 'advertising') {
      const seo = adConfig.seo;
      searchTitle = seo?.searchTitle || "Advertise with Haven | The Diaspora Matrix";
      metaDescription = seo?.metaDescription || "Reach high-net-worth diaspora investors and returnees building homes in Ghana.";
      keywords = seo?.focusKeywords?.join(', ') || "Advertise to Diaspora, Ghana Real Estate Marketing";
    } else if (currentSlide.id === 'cover') {
      const seo = coverConfig.seo;
      searchTitle = seo?.searchTitle || "Haven | The Strategic Returnee";
      metaDescription = seo?.metaDescription || "Expert advice on land verification and construction costs in Ghana.";
      keywords = seo?.focusKeywords?.join(', ') || keywords;
    } else if (currentSlide.id === 'admin') {
      searchTitle = "Operations Dashboard | Haven Terminal";
      metaDescription = "Magazine orchestration and neural agent management terminal.";
    }

    document.title = searchTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', metaDescription);

    let metaKeys = document.querySelector('meta[name="keywords"]');
    if (!metaKeys) {
      metaKeys = document.createElement('meta');
      metaKeys.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeys);
    }
    metaKeys.setAttribute('content', keywords);

    const slug = (currentSlide.isDynamic && currentSlide.dynamicData?.seo?.slug) 
      ? currentSlide.dynamicData.seo.slug 
      : (currentSlide.id === 'advertising' ? adConfig.seo?.slug : (currentSlide.id === 'cover' ? coverConfig.seo?.slug : null));

    if (slug) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', `${window.location.origin}/${slug}`);
    }

  }, [currentIdx, allSlides, adConfig, coverConfig]);

  // Deep Link Handling Logic
  useEffect(() => {
    if (hasLoaded && allSlides.length > 0) {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        const targetIdx = allSlides.findIndex(s => 
          s.id === hash || (s.isDynamic && s.dynamicData?.seo?.slug === hash) || (s.id === 'advertising' && adConfig.seo?.slug === hash)
        );
        if (targetIdx !== -1 && targetIdx !== currentIdx) {
          navigateTo(targetIdx);
        }
      }
    }
  }, [hasLoaded, allSlides]);

  useEffect(() => {
    setShowNavPing(true);
    const timer = setTimeout(() => setShowNavPing(false), 2500);
    return () => clearTimeout(timer);
  }, [currentIdx]);

  const loadData = async () => {
    try {
      const vaultConfig = await fetchVaultFromSupabase();
      if (vaultConfig && vaultConfig.geminiApiKey) {
        (window as any).process = (window as any).process || { env: {} };
        (window as any).process.env.API_KEY = vaultConfig.geminiApiKey;
      } else {
        const localVault = getVaultConfig();
        if (localVault.geminiApiKey) {
          (window as any).process = (window as any).process || { env: {} };
          (window as any).process.env.API_KEY = localVault.geminiApiKey;
        }
      }

      const cloudSlides = await fetchSlidesFromSupabase();
      const cloudCover = await fetchCoverConfig();
      const cloudAds = await fetchAdvertisingConfig();

      if (cloudAds) setAdConfig(cloudAds);

      let finalSlides: DynamicSlide[] = [];
      if (cloudSlides !== null) {
        finalSlides = cloudSlides;
        localStorage.setItem('asase_dynamic_slides', JSON.stringify(cloudSlides));
      } else {
        const localSlides = localStorage.getItem('asase_dynamic_slides');
        finalSlides = localSlides ? JSON.parse(localSlides) : DEFAULT_DYNAMIC_NODES;
      }

      if (cloudCover) {
        setCoverConfig({ ...DEFAULT_COVER, ...cloudCover });
        localStorage.setItem('asase_cover_config', JSON.stringify(cloudCover));
      } else {
        const localCover = localStorage.getItem('asase_cover_config');
        if (localCover) setCoverConfig(JSON.parse(localCover));
      }

      const publishedOnly = finalSlides.filter(ds => ds && ds.published === true);
      const mapped: MagazineSlide[] = publishedOnly.map(ds => ({
        id: ds.id, 
        label: ds.label, 
        sub: ds.sub, 
        accentColor: ds.accentColor, 
        themeColor: '#020d0a', 
        isDynamic: true, 
        dynamicData: ds
      }));
      
      setAllSlides([BASE_SLIDES[0], ...mapped, BASE_SLIDES[1], BASE_SLIDES[2]]);
    } catch (err) {
      console.error("Data Sync Error:", err);
      setAllSlides(BASE_SLIDES);
    } finally {
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('asase_refresh_slides', loadData);
    window.addEventListener('asase_refresh_advertising', loadData);
    return () => {
      window.removeEventListener('asase_refresh_slides', loadData);
      window.removeEventListener('asase_refresh_advertising', loadData);
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const q = searchQuery.toLowerCase();
      const filtered = allSlides.filter(s => 
        s.label.toLowerCase().includes(q) || 
        s.sub.toLowerCase().includes(q)
      ).filter(s => s.id !== 'admin' && s.id !== 'cover' && s.id !== 'advertising');
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allSlides]);

  const navigateTo = (idx: number) => {
    if (idx < 0 || idx >= allSlides.length || isTransitioning) return;
    if (idx === currentIdx) return;
    
    // SFX Trigger
    try {
      const audio = new Audio(TRANSITION_SFX);
      audio.volume = 0.2;
      audio.play().catch(() => {});
    } catch (e) {}

    setDirection(idx > currentIdx ? 'next' : 'prev');
    setPrevIdx(currentIdx);
    setCurrentIdx(idx);
    setIsTransitioning(true);
    setSearchQuery('');
    setSearchResults([]);
    setIsMenuOpen(false);
    setIsSearchActive(false);
    setVisited(p => new Set([...p, idx]));
    
    const slide = allSlides[idx];
    if (slide) {
      lastSlideIdRef.current = slide.id;
      const slug = slide.isDynamic ? slide.dynamicData?.seo?.slug : (slide.id === 'advertising' ? adConfig.seo?.slug : (slide.id === 'cover' ? 'home' : null));
      if (slug) {
        window.history.replaceState(null, '', `#${slug}`);
      }
    }
    
    setTimeout(() => { 
      setPrevIdx(null); 
      setIsTransitioning(false); 
    }, 1000);
  };

  const wrap = (child: React.ReactNode, slideId: string, isPaidSlide: boolean = false, price: string = '0.00', label: string = '') => {
    const isUnlocked = unlockedNodes.has(slideId);
    const anim = slideId === allSlides[currentIdx]?.id ? (direction === 'next' ? 'mag-enter-next' : 'mag-enter-prev') : '';
    const isActive = slideId === allSlides[currentIdx]?.id || (prevIdx !== null && slideId === allSlides[prevIdx]?.id);
    const currentSlide = allSlides.find(s => s.id === slideId);
    const currentSlug = currentSlide?.isDynamic ? currentSlide.dynamicData?.seo?.slug : (currentSlide?.id === 'advertising' ? adConfig.seo?.slug : slideId);

    return (
      <div key={slideId} className={`mag-slide ${anim} ${!isActive ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        {isPaidSlide && !isUnlocked && (
          <PriceWall 
            price={price} 
            label={label} 
            nodeId={slideId} 
            onUnlock={() => setUnlockedNodes(p => new Set([...p, slideId]))} 
          />
        )}
        <div className="scrollable-node heritage-grain relative bg-obsidian pt-20 lg:pt-32">
          {child}
          {slideId !== 'admin' && (
            <MagazineFooter onNavigate={navigateTo} slideCount={allSlides.length} currentSlug={currentSlug} />
          )}
        </div>
      </div>
    );
  };

  const renderSlide = (idx: number) => {
    const s = allSlides[idx];
    if (!s) return null;
    
    if (s.isDynamic && s.dynamicData) {
      const ds = s.dynamicData;
      const footerProps = { onNavigate: navigateTo, slideCount: allSlides.length };
      switch(ds.template) {
        case 'cost_estimator': return wrap(<CostEstimator data={ds.data} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'premium_agent': return wrap(<PremiumAgents data={ds.data} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label); 
        case 'blog_articles': return wrap(<AdArticleWidget data={ds.data} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'forensic_blog': return wrap(<ForensicArticleWidget data={ds.data} accentColor={ds.accentColor} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'academy_course': return wrap(<OnlineCourses footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'video_gallery': return wrap(<VideoGallery data={ds.data} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'iframe_terminal': return wrap(<IframePage url={ds.data.url} title={ds.data.title || ds.label} description={ds.data.description} accentColor={ds.accentColor} category={ds.category} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'full_terminal': return wrap(<FullTerminalPage url={ds.data.url} title={ds.data.title || ds.label} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'web_slideshow': return wrap(<WebSlideshowWidget data={ds.data} accentColor={ds.accentColor} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'portal_slideshow': return wrap(<PortalSlideshowWidget data={ds.data} accentColor={ds.accentColor} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        case 'contact_page': return wrap(<ContactPage data={ds.data} footerProps={footerProps} />, ds.id, ds.isPaid, ds.price, ds.label);
        default: return null;
      }
    }

    if (s.id === 'advertising') {
      return wrap(<AdvertisingPage config={adConfig} />, 'advertising', false, '0.00', '');
    }

    if (s.id === 'cover') {
        const featuredIndex = allSlides.findIndex(node => node.id === coverConfig.featuredNodeId);
        const finalFeaturedIndex = featuredIndex !== -1 ? featuredIndex : 1;
        const dynamicEntries = allSlides.filter(slide => slide.isDynamic);
        const anim = s.id === allSlides[currentIdx]?.id ? (direction === 'next' ? 'mag-enter-next' : 'mag-enter-prev') : '';
        const isActive = s.id === allSlides[currentIdx]?.id || (prevIdx !== null && s.id === allSlides[prevIdx]?.id);

        return (
            <section key="cover" className={`mag-slide ${anim} ${!isActive ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
                <div className="scrollable-node heritage-grain relative bg-obsidian pt-20 lg:pt-32">
                  <div className="relative min-h-screen overflow-hidden bg-obsidian group">
                      <img src={coverConfig.bgImage} className="absolute inset-0 w-full h-full object-cover opacity-20 transition-all duration-[6000ms] group-hover:scale-110" alt="Cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
                      <div className="relative h-full grid lg:grid-cols-12 gap-0">
                          <div className="lg:col-span-7 flex flex-col justify-center px-6 lg:px-24 space-y-8 lg:space-y-12 z-20 pb-20 pt-20 lg:pt-0">
                              <div className="space-y-6 pt-[60px]">
                                  <div className="flex items-center gap-4">
                                     <div className="h-[2px] w-12 bg-[#CE1126]" />
                                     <span className="font-playfair italic font-bold text-[14px] text-[#CE1126] tracking-tight">{coverConfig.issueLabel}</span>
                                  </div>
                                  <h1 className="font-montserrat font-black text-[9vw] lg:text-[6vw] leading-[0.85] tracking-tight text-white uppercase italic">
                                      {coverConfig.headlineMain} <br/>
                                      <span className="text-[#D4AF37]">{coverConfig.headlineAccent}</span>
                                  </h1>
                              </div>
                              <p className="font-playfair italic text-lg lg:text-3xl text-white/70 max-w-xl leading-tight">
                                  {coverConfig.description}
                              </p>
                              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                  <button onClick={() => navigateTo(finalFeaturedIndex)} className="px-12 py-6 bg-white text-black font-heading font-black uppercase text-xs tracking-widest hover:bg-[#D4AF37] hover:scale-105 active:scale-95 transition-all shadow-xl">View Guide →</button>
                                  <button onClick={() => navigateTo(allSlides.findIndex(s => s.id === 'admin'))} className="px-12 py-6 bg-white/5 border border-white/10 text-white font-heading font-black uppercase text-xs tracking-widest hover:bg-white/10 hover:scale-105 active:scale-95 transition-all">Control Center</button>
                              </div>
                          </div>
                          <div className="hidden lg:flex lg:col-span-5 flex-col border-l border-white/5 bg-obsidian/50 backdrop-blur-2xl p-12 lg:p-20 overflow-y-auto invisible-scrollbar relative z-20">
                              <div className="scan-line opacity-10" />
                              <div className="space-y-16">
                                  <div className="space-y-8">
                                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                          <div className="flex items-center gap-4">
                                              <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse" />
                                              <h3 className="font-heading font-black text-[10px] text-white/40 uppercase tracking-[0.4em]">Issue Contents</h3>
                                          </div>
                                          <Barcode className="h-4 opacity-40" />
                                      </div>
                                      
                                      <div className="relative group/toc">
                                        <div className="grid gap-2 max-h-[500px] overflow-y-auto invisible-scrollbar relative pr-2">
                                            {dynamicEntries.length > 0 ? dynamicEntries.map((slide, i) => {
                                                const dTitle = slide.dynamicData?.data?.title || slide.dynamicData?.data?.name || slide.label;
                                                const dDesc = slide.dynamicData?.data?.overlayDescription || slide.dynamicData?.data?.description || slide.dynamicData?.data?.brief || slide.sub;
                                                return (
                                                    <button 
                                                        key={slide.id}
                                                        onClick={() => navigateTo(allSlides.indexOf(slide))}
                                                        className="group relative flex items-start justify-between p-8 bg-white/[0.02] border border-white/5 hover:border-[#D4AF37] hover:bg-white/[0.05] transition-all text-left overflow-hidden transform hover:scale-[1.01] active:scale-[0.99]"
                                                    >
                                                        <div className="absolute left-0 top-0 h-full w-[2px] bg-[#D4AF37] scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                                                        <div className="space-y-3 flex-grow pr-8">
                                                            <div className="flex items-center gap-3">
                                                               <span className="font-mono text-[7px] text-white/20 uppercase tracking-[0.2em]">Section_0{i+1}</span>
                                                               <div className="h-[1px] w-4 bg-white/10" />
                                                               <span className="font-mono text-[7px] text-[#D4AF37] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">OPEN</span>
                                                            </div>
                                                            <h4 className="font-heading font-black text-xl lg:text-2xl uppercase text-white group-hover:text-[#D4AF37] tracking-tighter leading-none transition-colors">{dTitle}</h4>
                                                            <p className="font-serif italic text-sm text-white/40 leading-snug group-hover:text-white/70 transition-colors line-clamp-2">{dDesc}</p>
                                                        </div>
                                                        <div className="flex items-center self-center"><span className="text-[12px] opacity-20 group-hover:opacity-100 transition-opacity group-hover:translate-x-1 transition-transform">→</span></div>
                                                    </button>
                                                );
                                            }) : (
                                              <div className="p-12 border border-dashed border-white/5 flex flex-col items-center justify-center opacity-20 text-center">
                                                <span className="text-4xl mb-4 text-white/10">📂</span>
                                                <p className="font-mono text-[9px] uppercase tracking-widest">Archive empty</p>
                                              </div>
                                            )}
                                        </div>
                                      </div>
                                  </div>
                                  <div className="pt-8 opacity-10 flex justify-center"><span className="font-mono text-[9px] uppercase tracking-[1em]">Haven Property Knowledge Matrix</span></div>
                              </div>
                          </div>
                      </div>
                  </div>
                  <MagazineFooter onNavigate={navigateTo} slideCount={allSlides.length} currentSlug="home" />
                </div>
            </section>
        );
    }

    if (s.id === 'admin') return wrap(<AdminDashboard />, 'admin', false, '0.00', '');
    return null;
  };

  const prevSlideLabel = currentIdx > 0 ? allSlides[currentIdx - 1]?.label : null;
  const nextSlideLabel = currentIdx < allSlides.length - 1 ? allSlides[currentIdx + 1]?.label : null;

  return (
    <div className="mag-container h-screen w-full bg-obsidian overflow-hidden selection:bg-[#D4AF37] selection:text-black">
      <header className="fixed top-0 left-0 w-full z-[950] px-6 lg:px-12 h-20 lg:h-32 flex justify-between items-center bg-obsidian/95 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-6 cursor-pointer group active:scale-95 transition-transform" onClick={() => navigateTo(0)}>
          <AsaseLogo size="sm" />
          <div className="hidden lg:block w-[1px] h-8 bg-white/10 group-hover:bg-[#D4AF37] transition-all" />
          <div className="hidden lg:flex flex-col overflow-hidden">
             <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all -translate-x-8 group-hover:translate-x-0 duration-500">Home Matrix</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 lg:gap-8">
          <div className="hidden md:flex items-center bg-white/5 border border-white/10 rounded-full px-5 py-2.5 backdrop-blur-xl group hover:border-[#D4AF37] hover:shadow-[0_0_20px_rgba(212,175,55,0.15)] transition-all duration-300">
            <svg className="w-3.5 h-3.5 text-white/40 group-hover:text-[#D4AF37] group-hover:scale-110 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder="SEARCH" 
              className="bg-transparent border-none outline-none text-[9px] font-black uppercase tracking-widest text-white ml-3 w-40 md:w-[320px] placeholder:text-white/20 transition-all"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.length > 0) setIsSearchActive(true);
                else setIsSearchActive(false);
              }}
            />
          </div>

          <AccraStatus />

          <div className="flex items-center gap-3">
             <button 
                onClick={() => {
                  const idx = allSlides.findIndex(s => s.id === 'advertising');
                  if (idx !== -1) navigateTo(idx);
                }}
                className="hidden sm:flex items-center gap-2 px-5 py-3 bg-[#D4AF37] hover:bg-white hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] text-black font-heading font-black text-[9px] uppercase tracking-widest transition-all rounded-full transform hover:scale-105 active:scale-95"
             >
                <span className="text-xs animate-pulse">✦</span> Add Listing
             </button>

             <button 
                onClick={() => {
                  const idx = allSlides.findIndex(s => s.id === 'admin');
                  if (idx !== -1) navigateTo(idx);
                }}
                className={`flex items-center gap-3 px-5 py-3 bg-[#CE1126]/10 hover:bg-[#CE1126]/20 border border-[#CE1126]/30 rounded-full transition-all group transform hover:scale-105 active:scale-95 ${allSlides[currentIdx]?.id === 'admin' ? 'border-[#CE1126] bg-[#CE1126]/20 shadow-[0_0_20px_rgba(206,17,38,0.2)]' : ''}`}
                title="System Admin"
             >
                <svg className={`w-4 h-4 text-[#CE1126] group-hover:rotate-180 transition-transform duration-700 ${allSlides[currentIdx]?.id === 'admin' ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5zm7.43-2.52l2.26 1.76c.2.15.26.42.13.64l-2.13 3.69c-.13.23-.4.3-.63.22l-2.65-1.07c-.55.42-1.15.77-1.81 1.03l-.4 2.81c-.04.25-.26.44-.52.44h-4.26c-.26 0-.48-.19-.52-.44l-.4-2.81c-.66-.26-1.26-.61-1.81-1.03l-2.65 1.07c-.23.08-.5 0-.63-.22l-2.13-3.69c-.13-.22-.07-.5.13-.64l2.26-1.76c-.05-.33-.08-.66-.08-1 0-.34.03-.67.08-1l-2.26-1.76c-.2-.15-.26-.42-.13-.64l2.13-3.69c.13-.23.4-.3.63-.22l2.65-1.07c.55-.42 1.15-.77 1.81-1.03l.4-2.81c.04-.25.26-.44.52-.44h4.26c.26 0 .48.19.52.44l.4 2.81c.66.26 1.26.61 1.81 1.03l2.65-1.07c.23-.08.5 0 .63.22l2.13 3.69c.13.22.07.5-.13.64l-2.26 1.76c.05.33.08.66.08 1 0 .34-.03.67-.08 1z"/>
                </svg>
                <span className="font-heading font-black text-[9px] uppercase tracking-widest text-white hidden lg:block">Admin Hub</span>
             </button>

             <button 
               onClick={() => setIsMenuOpen(!isMenuOpen)}
               className={`w-11 h-11 bg-white/5 border border-white/10 rounded-full flex items-center justify-center text-white/40 hover:text-[#D4AF37] hover:border-[#D4AF37] hover:shadow-[0_0_15px_rgba(212,175,55,0.2)] transition-all group transform hover:scale-110 active:scale-90 ${isMenuOpen ? 'border-[#D4AF37] text-[#D4AF37] bg-white/10 shadow-[0_0_20px_rgba(212,175,55,0.2)]' : ''}`}
               title="Matrix Index"
             >
                <div className={`grid grid-cols-2 gap-1 group-hover:rotate-90 transition-transform duration-500 ${isMenuOpen ? 'rotate-90' : '0'}`}>
                   {[1,2,3,4].map(i => <div key={i} className="w-1 h-1 bg-current" />)}
                </div>
             </button>
          </div>
        </div>
      </header>
      
      {isSearchActive && searchQuery.length > 1 && (
        <div className="fixed inset-0 z-[1000] bg-obsidian/95 backdrop-blur-3xl p-12 lg:p-24 overflow-y-auto animate-in fade-in duration-300 text-left">
          <div className="max-w-4xl mx-auto space-y-12">
            <div className="flex justify-between items-end border-b border-white/10 pb-8">
              <div className="space-y-4">
                 <div className="flex items-center gap-4">
                    <div className="h-[2px] w-8 bg-[#D4AF37]" />
                    <span className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-[0.4em]">Search Protocols</span>
                 </div>
                 <h3 className="text-4xl lg:text-7xl font-serif font-black italic text-white tracking-tighter uppercase leading-none">
                    Intelligence <span className="text-[#D4AF37]">Results.</span>
                 </h3>
              </div>
              <button 
                onClick={() => { setSearchQuery(''); setIsSearchActive(false); }} 
                className="mb-2 text-white/40 hover:text-white uppercase font-black text-[10px] tracking-[0.3em] border border-white/10 px-6 py-3 transition-all hover:bg-white/5 active:scale-95"
              >
                Close ESC
              </button>
            </div>
            
            <div className="grid gap-4 pt-4">
              {searchResults.length > 0 ? searchResults.map((s, i) => (
                <button 
                  key={s.id} 
                  onClick={() => navigateTo(allSlides.indexOf(s))}
                  className="p-10 bg-white/5 border border-white/5 hover:border-[#D4AF37] text-left transition-all group relative overflow-hidden transform hover:scale-[1.01] active:scale-[0.99]"
                >
                  <div className="absolute left-0 top-0 h-full w-[2px] bg-[#D4AF37] scale-y-0 group-hover:scale-y-100 transition-transform" />
                  <div className="flex justify-between items-center mb-4">
                     <span className="font-mono text-[8px] text-[#D4AF37] uppercase tracking-widest block">Match_Sequence_0{i+1}</span>
                     <Barcode className="h-3 opacity-20 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h4 className="text-3xl font-heading font-black text-white group-hover:text-[#D4AF37] uppercase italic tracking-tighter leading-none">{s.label}</h4>
                  <p className="font-serif italic text-lg text-white/40 mt-2">{s.sub}</p>
                </button>
              )) : (
                <div className="py-32 text-center space-y-6 opacity-20">
                   <span className="text-7xl block animate-bounce">🛰️</span>
                   <p className="font-serif italic text-2xl tracking-widest uppercase">No matching nodes identified.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isMenuOpen && (
        <div className="fixed inset-0 z-[1000] bg-obsidian/98 backdrop-blur-3xl p-12 lg:p-24 overflow-y-auto animate-in fade-in zoom-in-110 duration-500 text-left">
           <div className="max-w-6xl mx-auto h-full flex flex-col">
              <div className="flex justify-between items-center mb-20">
                 <AsaseLogo size="sm" />
                 <button onClick={() => setIsMenuOpen(false)} className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-3xl hover:bg-white hover:text-black transition-all hover:rotate-90 duration-500 active:scale-90">×</button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {allSlides.map((s, i) => (
                   <button 
                     key={s.id} 
                     onClick={() => navigateTo(i)}
                     className={`group p-10 border transition-all text-left relative overflow-hidden transform hover:scale-[1.02] active:scale-[0.98] ${currentIdx === i ? 'bg-white text-black shadow-[0_0_40px_rgba(255,255,255,0.15)] border-white' : 'bg-white/5 border-white/5 hover:border-[#D4AF37]'}`}
                   >
                     <div className="flex justify-between items-start mb-6">
                        <span className={`font-mono text-[9px] uppercase tracking-[0.4em] ${currentIdx === i ? 'text-black/40' : 'text-white/20'}`}>Node_0{i+1}</span>
                        {s.id === 'admin' && <div className="w-2 h-2 rounded-full bg-[#CE1126] animate-pulse shadow-[0_0_10px_#CE1126]" />}
                        {currentIdx === i && <div className="w-2 h-2 rounded-full bg-[#CE1126]" />}
                     </div>
                     <h4 className={`text-2xl lg:text-4xl font-heading font-black uppercase tracking-tighter italic leading-none ${currentIdx === i ? 'text-black' : 'text-white group-hover:text-[#D4AF37]'}`}>{s.label}</h4>
                     <p className={`font-serif italic text-sm mt-3 leading-snug ${currentIdx === i ? 'text-black/60' : 'text-white/40'}`}>{s.sub}</p>
                     
                     {currentIdx === i && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#CE1126]" />}
                   </button>
                 ))}
              </div>
              
              <div className="mt-auto pt-20 flex justify-between items-end border-t border-white/5">
                 <div className="space-y-2">
                    <span className="font-heading font-black text-[10px] text-white/20 uppercase tracking-[0.6em]">System Architecture</span>
                    <p className="font-mono text-[8px] text-white/10 uppercase tracking-widest">Global Intelligence Orchestrator v5.1.0-STABLE</p>
                 </div>
                 <Barcode className="opacity-20 hover:opacity-100 transition-opacity" />
              </div>
           </div>
        </div>
      )}

      <div className="fixed inset-0 pointer-events-none z-[900]">
        <button 
          onClick={() => navigateTo(currentIdx - 1)}
          disabled={currentIdx === 0 || isTransitioning}
          className={`magnetic-nav magnetic-nav-left pointer-events-auto group transition-all duration-700 ${currentIdx === 0 ? 'hidden' : 'opacity-0 hover:opacity-100'}`}
        >
          <div className="flex flex-col items-center gap-4 transition-all">
             <div className={`transition-all duration-1000 ${showNavPing ? 'nav-handshake' : 'opacity-0'}`}>
                <div className="w-12 h-12 rounded-full border border-[#CE1126]/40 flex items-center justify-center">
                   <div className="w-2 h-2 bg-[#CE1126] rounded-full animate-ping shadow-[0_0_10px_#CE1126]" />
                </div>
             </div>
             
             <div className="flex items-center gap-6 group">
                <span className="font-mono text-[8px] text-white uppercase tracking-[0.5em] rotate-180 [writing-mode:vertical-lr] opacity-40 group-hover:opacity-100 transition-all duration-500 whitespace-nowrap">PREV PAGE</span>
                <div className="opacity-0 group-hover:opacity-100 transition-all -translate-x-8 group-hover:translate-x-0 duration-700">
                   <span className="font-heading font-black text-[10px] text-[#CE1126] uppercase tracking-[0.3em] whitespace-nowrap rotate-180 [writing-mode:vertical-lr] drop-shadow-[0_0_10px_rgba(206,17,38,0.5)]">{prevSlideLabel}</span>
                </div>
             </div>

             <div className="w-[1px] h-20 bg-white/10 group-hover:bg-[#CE1126] transition-all group-hover:h-32 duration-500" />
             <div className="w-12 h-12 border border-white/10 rounded-full flex items-center justify-center group-hover:border-[#CE1126] group-hover:bg-[#CE1126]/10 transition-all transform group-hover:scale-125 shadow-[0_0_20px_rgba(206,17,38,0)] group-hover:shadow-[0_0_25px_rgba(206,17,38,0.4)] active:scale-95">
                <span className="text-white text-xl">←</span>
             </div>
          </div>
        </button>

        <button 
          onClick={() => navigateTo(currentIdx + 1)}
          disabled={currentIdx === allSlides.length - 1 || isTransitioning}
          className={`magnetic-nav magnetic-nav-right pointer-events-auto group transition-all duration-700 ${currentIdx === allSlides.length - 1 ? 'hidden' : 'opacity-0 hover:opacity-100'}`}
        >
          <div className="flex flex-col items-center gap-4 transition-all">
             <div className="w-12 h-12 border border-white/10 rounded-full flex items-center justify-center group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37]/10 transition-all transform group-hover:scale-125 shadow-[0_0_20px_rgba(212,175,55,0)] group-hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] active:scale-95">
                <span className="text-white text-xl">→</span>
             </div>
             <div className="w-[1px] h-20 bg-white/10 group-hover:bg-[#D4AF37] transition-all group-hover:h-32 duration-500" />
             
             <div className="flex items-center gap-6 group">
                <div className="opacity-0 group-hover:opacity-100 transition-all translate-x-8 group-hover:translate-x-0 duration-700">
                   <span className="font-heading font-black text-[10px] text-[#D4AF37] uppercase tracking-[0.3em] whitespace-nowrap [writing-mode:vertical-lr] drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">{nextSlideLabel}</span>
                </div>
                <span className="font-mono text-[8px] text-white uppercase tracking-[0.5em] [writing-mode:vertical-lr] opacity-40 group-hover:opacity-100 transition-all duration-500 whitespace-nowrap">NEXT PAGE</span>
             </div>

             <div className={`transition-all duration-1000 ${showNavPing ? 'nav-handshake' : 'opacity-0'}`}>
                <div className="w-12 h-12 rounded-full border border-[#D4AF37]/40 flex items-center justify-center">
                   <div className="w-2 h-2 bg-[#D4AF37] rounded-full animate-ping shadow-[0_0_10px_#D4AF37]" />
                </div>
             </div>
          </div>
        </button>

        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-[0.1] hover:opacity-100 transition-all duration-700 pointer-events-auto cursor-help group/index">
           <div className="flex gap-2 p-3 bg-obsidian/40 backdrop-blur-md rounded-full border border-white/5 group-hover/index:border-white/20 transition-all duration-500 shadow-2xl">
             {allSlides.map((s, i) => (
               <button 
                 key={i} 
                 onClick={() => navigateTo(i)}
                 title={s.label}
                 className={`h-1.5 transition-all duration-500 rounded-full group/dot relative ${currentIdx === i ? 'w-12 bg-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.6)]' : 'w-2 bg-white/20 hover:bg-white/60 hover:scale-x-150'}`} 
               >
                 <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-obsidian/90 backdrop-blur-md border border-white/10 text-[8px] font-black uppercase tracking-widest text-white whitespace-nowrap opacity-0 group-hover/dot:opacity-100 transition-all pointer-events-none shadow-2xl transform -translate-y-2 group-hover/dot:translate-y-0">
                    {s.label}
                 </span>
               </button>
             ))}
           </div>
           <div className="flex items-center gap-4 overflow-hidden h-4">
              <div className="h-[1px] w-4 bg-white/10 group-hover/index:w-12 transition-all duration-700" />
              <span className="font-mono text-[7px] text-white uppercase tracking-[1em] group-hover/index:tracking-[1.4em] transition-all duration-700">Sequence_{currentIdx + 1 < 10 ? `0${currentIdx+1}` : currentIdx+1}</span>
              <div className="h-[1px] w-4 bg-white/10 group-hover/index:w-12 transition-all duration-700" />
           </div>
        </div>
      </div>

      <main className="h-full w-full relative">
        {allSlides.map((_, i) => renderSlide(i))}
      </main>

      <TacticalChatbot />
      
      <div className="fixed inset-0 pointer-events-none z-[200] opacity-[0.03] heritage-grain" />
    </div>
  );
};

export default App;