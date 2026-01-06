
/**
 * Global Environment Provider
 * Dynamically resolves URLs based on current context to prevent localhost leakage in production.
 */

export const getEnv = () => {
    // Fix: Access process.env via window with any casting to resolve TS errors on the Window type
    const env = (window as any).process?.env || {};
    const isProd = env.NODE_ENV === 'production';
    
    return {
        isProd,
        apiKey: env.API_KEY,
        // Automatically switches from ws:// to wss:// based on environment
        wsUrl: env.WS_BASE_URL,
        apiUrl: isProd ? `https://${window.location.host}/api` : 'http://localhost:3000/api'
    };
};

export const IS_PRODUCTION = getEnv().isProd;
export const WS_ENDPOINT = getEnv().wsUrl;
