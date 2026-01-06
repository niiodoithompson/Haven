
export enum AgentRole {
  MANAGER = 'Project Manager',
  LEGAL = 'Legal Compliance Officer',
  SOURCING = 'Vetted Sourcing Specialist',
  FINANCIAL = 'Financial Risk Analyst',
  LOCAL_SCOUT = 'Local Logistics Manager',
  PERMIT_EXPEDITOR = 'Permit & Utility Expeditor',
  SUSTAINABILITY = 'Sustainability & Eco-Expert',
  INVESTMENT = 'Investment ROI Analyst',
  QUANTITY_SURVEYOR = 'Quantity Surveyor',
  PRICING_ANALYST = 'Market Archeologist',
  MONETIZATION_STRATEGIST = 'Circulation Tier Architect',
  CONVERSION_OPTIMIZER = 'Conversion Optimizer',
  FINANCIAL_FORECASTER = 'Revenue Forecaster',
  NARRATIVE_ARCHITECT = 'Editor-in-Chief',
  CONVERSION_CATALYST = 'Ad Operations Lead',
  CULTURAL_LINGUIST = 'Cultural Consultant',
  SEO_SENTINEL = 'SEO & Growth Director',
  LAYOUT_DESIGNER = 'Lead Layout Architect',
  GRAPHICS_STUDIO = 'Creative Graphics Lead'
}

export type TemplateType = 
  | 'forensic_blog' 
  | 'academy_course' 
  | 'video_gallery' 
  | 'iframe_terminal' 
  | 'full_terminal'
  | 'web_slideshow'
  | 'portal_slideshow'
  | 'editorial_ad'
  | 'premium_agent'
  | 'blog_articles'
  | 'cost_estimator'
  | 'contact_page';

export type IntelligenceCategory = string;
export type ClusterCategory = 'Land Portals' | 'Financial Nodes' | 'Gov Services' | 'Vendor Matrix' | 'Market Data';

export interface SEOData {
  focusKeywords: string[];
  metaDescription: string;
  searchTitle: string;
  slug: string;
}

export interface WebCluster {
  id: string;
  title: string;
  description: string;
  category: ClusterCategory;
  accentColor: string;
  nodes: { title: string; url: string }[];
  createdAt: number;
}

export interface DynamicSlide {
  id: string;
  template: TemplateType;
  label: string; 
  sub: string;   
  category: IntelligenceCategory;
  accentColor: string;
  published: boolean;
  isPaid: boolean;
  price: string;
  createdAt: number;
  data: any; 
  featuredImage?: string;
  seo?: SEOData;
}

export interface CoverConfig {
  bgImage: string;
  issueLabel: string;
  headlineMain: string;
  headlineAccent: string;
  description: string;
  featuredNodeId: string;
  buttonTitle: string;
  buttonLink: string;
  seo?: SEOData;
}

export interface AdvertisingConfig {
  salesTitle: string;
  salesDescription: string;
  salesArticle: string;
  plans: {
    id: string;
    name: string;
    price: string;
    description: string; // 15 words strictly
    features: string[];
    paypalPlanId: string;
  }[];
  seo?: SEOData;
}

export interface AgentUplinks {
  websiteUrls: string[];
  googleSheets: string[];
  googleDrive: string[];
  mcpServers: string[];
  uploadedPdfs: { name: string; size: string; data?: string }[];
  webhooks: { url: string; method: string; apiKey?: string }[];
}

export interface AgentVoiceConfig {
  enabled: boolean;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  pitch: number;
  rate: number;
}

export interface PremiumAgent {
  id: string;
  enabled: boolean;
  name: string;
  title: string;
  description: string; // The strictly 15-word brief
  imageUrl: string;
  painPoint: string;
  logic: string;
  outcome: string;
  systemInstruction: string;
  category: string;
  tools: {
    webScraping: boolean;
    googleSearch: boolean;
    googleMaps: boolean;
    fileAnalysis: boolean;
  };
  uplinks: AgentUplinks;
  voice: AgentVoiceConfig;
  icon?: string;
  monetization?: string;
  cta?: string;
  targetPersona?: Persona[];
}

export type Persona = 'Ghanaian Diaspora' | 'African American Returnee' | 'Foreign Investor' | 'Relocating Professional';

export interface LocalProfessional {
  name: string;
  specialty: string;
  contact: string;
  rating: number;
  location: string;
  verificationTask: string;
  mapUrl?: string;
  websiteUrl?: string;
  category: string;
  description: string;
  lat?: number;
  lng?: number;
}

export interface CourseModule {
  title: string;
  duration: string;
  description: string;
}

export interface OnlineCourse {
  id: string;
  title: string;
  imageUrl: string;
  brief: string; 
  description: string; 
  level: 'Beginner' | 'Intermediate' | 'Expert';
  isPaid: boolean;
  price: string;
  modules: CourseModule[];
}

export interface CopywritingResult {
  title: string;
  body: string;
  metaDescription: string;
  suggestedImagery: string;
  psychologicalHooks: string[];
  culturalNuances: string[];
}

export type ContentFormat = 'Blog Article' | 'Social Media Ad' | 'Email Campaign' | 'Course Module' | 'Landing Page Copy';

export interface AgentStatus {
  role: AgentRole;
  status: 'idle' | 'working' | 'completed' | 'error';
  message: string;
}

export interface PremiumAgentResult {
  intelligence: string;
  referrals: LocalProfessional[];
  center?: { lat: number; lng: number };
}

export interface VettingReport {
  isVerified: boolean;
  overallScore: number;
  socialPresence: string;
  tradeAssocStatus: string;
  testimonialSummary: string;
  inconsistencies: string[];
  redFlags: string[];
  recommendation: string;
}

export interface SiteWatchLog {
  id: string;
  timestamp: string;
  imageUrl: string;
  aiObservation: string;
  completionEstimate: number;
  discrepancyAlert: string | null;
}

export interface PricingStrategyResult {
  strategyName: string;
  rationale: string;
  tiers: {
    name: string;
    price: string;
    billing: string;
    features: string[];
    recommended: boolean;
    cta: string;
  }[];
}

export interface ProjectReport {
  summary: string;
  legalVerification: {
    status: string;
    risks: string[];
  };
  financialModel: {
    totalEstimate: number;
  };
  serviceTaskForce: {
    professionals: LocalProfessional[];
  };
  resourceHub: {
    category: string;
    title: string;
    description: string;
    url: string;
  }[];
}

export interface UserInquiry {
  projectType: string;
  location: string;
  budget: string;
}

export interface BlogArticle {
  title: string;
  article: string;
}

export interface Listicle {
  id: string;
  title: string;
  imageUrl: string;
  description: string;
  painPoint: string;
  monetization: string;
  category: string;
  trendScore: number;
}
