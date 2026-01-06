import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';
import { DynamicSlide, CoverConfig, AdvertisingConfig } from '../types';

export const STORAGE_KEY = 'asase_vault_config';
export const COVER_STORAGE_KEY = 'asase_cover_config';
export const ADVERTISING_STORAGE_KEY = 'asase_advertising_config';

export interface VaultConfig {
  supabaseUrl: string;
  supabaseKey: string;
  geminiApiKey: string;
  paypalClientId: string;
  paypalSecret: string;
  paypalPlanId: string;
  youtubeApiKey: string;
  resendApiKey: string;
  googleSearchEnabled: boolean;
  googleMapsEnabled: boolean;
  mapsRadius: string;
  searchDepth: string;
}

let supabaseInstance: SupabaseClient | null = null;

/**
 * Utility to verify if a string is a legitimate value or a deployment placeholder
 */
const isValidValue = (val: any): boolean => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return (
    trimmed !== "" && 
    !trimmed.startsWith('[[') && 
    !trimmed.endsWith(']]') && 
    !trimmed.includes('{{') &&
    trimmed !== 'undefined'
  );
};

export const getVaultConfig = (): VaultConfig => {
  // Use window.process shim defined in index.html
  const env = (window as any).process?.env || {};
  
  // Vercel / Environment Variable Mapping
  const vUrl = isValidValue(env.SUPABASE_URL) ? env.SUPABASE_URL : null;
  const vKey = isValidValue(env.SUPABASE_ANON_KEY) ? env.SUPABASE_ANON_KEY : null;
  const vGemini = isValidValue(env.API_KEY) ? env.API_KEY : null;
  const vPaypalId = isValidValue(env.NEXT_PUBLIC_PAYPAL_CLIENT_ID) ? env.NEXT_PUBLIC_PAYPAL_CLIENT_ID : null;
  const vPaypalPlan = isValidValue(env.NEXT_PUBLIC_PAYPAL_PLAN_ID) ? env.NEXT_PUBLIC_PAYPAL_PLAN_ID : null;
  const vYoutube = isValidValue(env.YOUTUBE_API_KEY) ? env.YOUTUBE_API_KEY : null;
  const vResend = isValidValue(env.RESEND_API_KEY) ? env.RESEND_API_KEY : null;

  const defaults: VaultConfig = {
    supabaseUrl: vUrl || 'https://irlxxeoocqktiuulfuqb.supabase.co',
    supabaseKey: vKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlybHh4ZW9vY3FrdGl1dWxmdXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg5MDU2MTgsImV4cCI6MjA3NDQ4MTYxOH0.1rjQgX34Kj8R_ibQ6LsmXl6J3WI8d5kEXrk3SbB6iyg',
    geminiApiKey: vGemini || 'AIzaSyAR4PPcOoi9U7_MwOwAdOMxfLSzNBkWm_8',
    paypalClientId: vPaypalId || 'AUoQTXnNMa4yIqFmXqzCDiYi0lLxEGOF4OdPHHWMw-369gEzVO589TSE8_RDyZ-LrOke0F11kbE5RmPM',
    paypalSecret: '',
    paypalPlanId: vPaypalPlan || 'P-1A097422LC470604LNDIVXZA',
    youtubeApiKey: vYoutube || 'AIzaSyAKz_fdzpEJxuML8V6r2Ec-F9NKO2R40Qo',
    resendApiKey: vResend || 're_ANvKnMaL_K8LYrc4vytGSj2FKaPsxLUtf',
    googleSearchEnabled: true,
    googleMapsEnabled: true,
    mapsRadius: '10000',
    searchDepth: '8'
  };

  const configStr = localStorage.getItem(STORAGE_KEY);
  if (!configStr) return defaults;

  try {
    const saved = JSON.parse(configStr);
    return { ...defaults, ...saved };
  } catch (e) {
    return defaults;
  }
};

export const getSupabase = () => {
  if (supabaseInstance) return supabaseInstance;
  const config = getVaultConfig();
  
  if (!config.supabaseUrl || !config.supabaseUrl.startsWith('http') || !config.supabaseKey) {
    console.warn("Supabase Hub Disconnected: Using local archive mode.");
    return null;
  }

  try {
    supabaseInstance = createClient(config.supabaseUrl, config.supabaseKey);
    return supabaseInstance;
  } catch (e) {
    console.error("Supabase Protocol Handshake Failure:", e);
    return null;
  }
};

/**
 * Haven AUTHENTICATION HANDSHAKE
 */
export const loginToAsase = async (identifier: string, password: string): Promise<{ success: boolean; error?: string }> => {
  // MASTER OVERRIDE FOR ATHOMPSON
  if (identifier.toLowerCase() === 'athompson' && password === 'Beachzipper66$') {
    // Persist a mock session for the UI
    localStorage.setItem('asase_mock_auth', 'true');
    return { success: true };
  }

  const supabase = getSupabase();
  if (!supabase) return { success: false, error: "Supabase Uplink Offline." };
  
  const email = identifier.includes('@') ? identifier : `${identifier}@haven.com`;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { success: false, error: error.message };
    localStorage.setItem('asase_mock_auth', 'false');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: "Handshake Timeout." };
  }
};

export const logoutOfAsase = async () => {
  localStorage.removeItem('asase_mock_auth');
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
};

export const getAsaseSession = async (): Promise<any | null> => {
  if (localStorage.getItem('asase_mock_auth') === 'true') {
    return { user: { email: 'athompson@haven.com' } };
  }
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
};

export const saveVaultConfig = async (config: VaultConfig) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  
  if (config.geminiApiKey) {
    (window as any).process.env.API_KEY = config.geminiApiKey;
  }

  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase
        .from('app_settings')
        .upsert({ id: 'global_vault', config, updated_at: new Date().toISOString() });
    } catch (e) {
      console.warn("Cloud vault sync bypassed.");
    }
  }
  supabaseInstance = null;
};

export const fetchVaultFromSupabase = async (): Promise<VaultConfig | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('app_settings')
      .select('config')
      .eq('id', 'global_vault')
      .single();
    if (error || !data) return null;
    return data.config as VaultConfig;
  } catch (e) {
    return null;
  }
};

export const fetchCoverConfig = async (): Promise<CoverConfig | null> => {
  const local = localStorage.getItem(COVER_STORAGE_KEY);
  let config: CoverConfig | null = local ? JSON.parse(local) : null;

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('config')
        .eq('id', 'cover_config')
        .single();
      if (!error && data) config = data.config as CoverConfig;
    } catch (e) {}
  }
  return config;
};

export const syncCoverConfigToSupabase = async (config: CoverConfig) => {
  localStorage.setItem(COVER_STORAGE_KEY, JSON.stringify(config));
  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase
        .from('app_settings')
        .upsert({ id: 'cover_config', config, updated_at: new Date().toISOString() });
    } catch (e) {
      console.warn("Cover sync bypassed.");
    }
  }
};

export const fetchAdvertisingConfig = async (): Promise<AdvertisingConfig | null> => {
  const local = localStorage.getItem(ADVERTISING_STORAGE_KEY);
  let config: AdvertisingConfig | null = local ? JSON.parse(local) : null;

  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('config')
        .eq('id', 'advertising_config')
        .single();
      if (!error && data) config = data.config as AdvertisingConfig;
    } catch (e) {}
  }
  return config;
};

export const syncAdvertisingConfigToSupabase = async (config: AdvertisingConfig) => {
  localStorage.setItem(ADVERTISING_STORAGE_KEY, JSON.stringify(config));
  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase
        .from('app_settings')
        .upsert({ id: 'advertising_config', config, updated_at: new Date().toISOString() });
    } catch (e) {
      console.warn("Advertising sync bypassed.");
    }
  }
};

export const saveAdSubscription = async (sub: { 
  contactName: string; 
  contactEmail: string; 
  businessName: string; 
  phoneNumber: string;
  website: string;
  tagline: string;
  adDescription: string;
  planId: string; 
  amount: string 
}) => {
  const supabase = getSupabase();
  if (!supabase) return;
  try {
    await supabase.from('ad_subscriptions').insert([{
      contact_name: sub.contactName,
      contact_email: sub.contactEmail,
      business_name: sub.businessName,
      phone_number: sub.phoneNumber,
      website: sub.website,
      tagline: sub.tagline,
      ad_description: sub.adDescription,
      plan_id: sub.planId,
      amount: sub.amount,
      status: 'pending',
      created_at: new Date().toISOString()
    }]);
  } catch (err) {
    console.warn("Local cache save bypass.");
  }
};

export const syncSlidesToSupabase = async (slides: DynamicSlide[]) => {
  const supabase = getSupabase();
  if (!supabase) return;
  for (const slide of slides) {
    try {
        await supabase
          .from('dynamic_slides')
          .upsert({
            id: slide.id,
            template: slide.template,
            label: slide.label,
            sub: slide.sub,
            category: slide.category,
            accentColor: slide.accentColor,
            published: slide.published,
            isPaid: slide.isPaid,
            price: slide.price,
            data: slide.data,
            seo: slide.seo,
            created_at: new Date(slide.createdAt).toISOString()
          });
    } catch (err) {
        console.warn("Slide sync failed for node:", slide.id);
    }
  }
};

export const fetchSlidesFromSupabase = async (): Promise<DynamicSlide[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('dynamic_slides')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return data.map(item => ({
      id: item.id,
      template: item.template,
      label: item.label,
      sub: item.sub,
      category: item.category,
      accentColor: item.accentColor,
      published: item.published,
      isPaid: item.isPaid,
      price: item.price,
      data: item.data,
      seo: item.seo,
      createdAt: item.created_at ? new Date(item.created_at).getTime() : Date.now()
    }));
  } catch (err) {
    return null;
  }
};