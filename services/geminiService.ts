import { GoogleGenAI, Type, Modality } from "@google/genai";
import { 
  PremiumAgent, 
  PremiumAgentResult, 
  VettingReport, 
  SiteWatchLog, 
  PricingStrategyResult, 
  CopywritingResult, 
  ContentFormat,
  TemplateType,
  LocalProfessional
} from "../types";

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatResponse {
  text: string;
  sources?: GroundingSource[];
}

export interface WeatherData {
  temp: string;
  condition: string;
  icon: string;
  timezone: string;
  sources?: GroundingSource[];
}

// Manual implementation of base64 decoding following guidelines
function decodeBase64(base64: string) {
  try {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    console.error("Base64 decode failure", e);
    return new Uint8Array(0);
  }
}

/**
 * Defensive JSON extraction. Handles markdown blocks, citations, and conversational prefix/suffix.
 */
const extractJsonFromResponse = (text: string): string => {
  if (!text) return "{}";
  
  // Remove markdown code blocks if present
  let cleaned = text.replace(/```json\s?|```/g, '');
  
  // Remove common Gemini search citations like [1], [2], etc.
  cleaned = cleaned.replace(/\[\d+\]/g, '');
  
  // Find the first '{' and last '}'
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.substring(start, end + 1).trim();
  }
  
  // Also check for array root
  const aStart = cleaned.indexOf('[');
  const aEnd = cleaned.lastIndexOf(']');
  if (aStart !== -1 && aEnd !== -1 && aEnd > aStart) {
    return cleaned.substring(aStart, aEnd + 1).trim();
  }
  
  return cleaned.trim();
};

/**
 * Fetches real-time weather and temporal data using Google Search grounding.
 */
export const getWeatherIntelligence = async (location: string): Promise<WeatherData> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-flash-preview";
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Provide current weather for ${location}. 
                Return strictly JSON format: {"temp": "28°C", "condition": "Sunny", "icon": "☀️", "timezone": "Africa/Accra"}. 
                DO NOT include search citations like [1] or conversational text inside the JSON values.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const rawText = response.text || "{}";
    const cleanedJson = extractJsonFromResponse(rawText);
    const data = JSON.parse(cleanedJson);
    
    const sources: GroundingSource[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
      });
    }

    return {
      temp: data.temp || "--",
      condition: data.condition || "Sync error",
      icon: data.icon || "🌤️",
      timezone: data.timezone || "UTC",
      sources: sources.length > 0 ? sources : undefined
    };
  } catch (error) {
    console.error("Weather Intelligence Protocol Failure:", error);
    return {
      temp: "--",
      condition: "Node Offline",
      icon: "📡",
      timezone: "UTC"
    };
  }
};

/**
 * Automates content generation for a specific template type using Gemini.
 */
export const automateTemplateContent = async (template: TemplateType, directive: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-pro-preview";
  
  let schema: any = {};
  let instruction = "";

  const commonSEOProperties = {
    seo: {
      type: Type.OBJECT,
      properties: {
        focusKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        metaDescription: { type: Type.STRING },
        searchTitle: { type: Type.STRING },
        slug: { type: Type.STRING }
      },
      required: ["focusKeywords", "metaDescription", "searchTitle", "slug"]
    }
  };

  switch (template) {
    case 'full_terminal':
      instruction = "You are a Source Node Architect. Create content for an immersive Full Width Terminal.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          url: { type: Type.STRING },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "url", "seo"]
      };
      break;
    case 'iframe_terminal':
      instruction = "You are a Technical Scribe. Create content for a Web Terminal node.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          url: { type: Type.STRING },
          description: { type: Type.STRING },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "url", "description", "seo"]
      };
      break;
    case 'cost_estimator':
      instruction = "You are a Real Estate Financial Architect. Create content for an interactive estimator app.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          article: { type: Type.STRING },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "article", "seo"]
      };
      break;
    case 'forensic_blog':
      instruction = "You are an investigative editorial crew. Create a high-ranking Blog Article Dossier.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          overlayTitle: { type: Type.STRING },
          overlayDescription: { type: Type.STRING },
          content: { type: Type.ARRAY, items: { type: Type.STRING } },
          bgImage: { type: Type.STRING },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "overlayTitle", "overlayDescription", "content", "bgImage", "seo"]
      };
      break;
    case 'academy_course':
      instruction = "You are the Academic Dean. Structure an educational course for building mastery.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          overlayTitle: { type: Type.STRING },
          overlayDescription: { type: Type.STRING },
          description: { type: Type.STRING },
          imageUrl: { type: Type.STRING },
          level: { type: Type.STRING },
          isPaid: { type: Type.BOOLEAN },
          price: { type: Type.STRING },
          modules: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "overlayTitle", "overlayDescription", "description", "imageUrl", "level", "isPaid", "price", "modules", "seo"]
      };
      break;
    case 'premium_agent':
      instruction = "You are a Neural Liaison Architect. Create content for a tactical neural operative profile.";
      schema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          editorialTag: { type: Type.STRING },
          name: { type: Type.STRING },
          agentTitle: { type: Type.STRING },
          description: { type: Type.STRING },
          imageUrl: { type: Type.STRING },
          systemInstruction: { type: Type.STRING },
          ...commonSEOProperties
        },
        required: ["title", "editorialTag", "name", "agentTitle", "description", "imageUrl", "systemInstruction", "seo"]
      };
      break;
    default:
      instruction = "You are a professional SEO Copywriter.";
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `MISSION DIRECTIVE: ${directive}. 
                Output STRICT JSON. DO NOT include reasoning artifacts or search citations inside the JSON.`,
      config: { 
        systemInstruction: instruction,
        responseMimeType: "application/json",
        responseSchema: schema,
        tools: [{ googleSearch: {} }]
      }
    });
    
    return JSON.parse(extractJsonFromResponse(response.text || "{}"));
  } catch (error) {
    console.error("CrewAI automation failed:", error);
    throw error;
  }
};

/**
 * Text-to-Speech using Gemini 2.5 Flash Preview TTS
 */
export const generateSpeech = async (text: string, voiceName: string = 'Kore') => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const bytes = decodeBase64(base64Audio);
    if (bytes.length === 0) return null;
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const buffer = audioContext.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start();
  } catch (error) {
    console.error("TTS generation failed:", error);
  }
};

export const runGeneralChat = async (message: string, history: any[]): Promise<ChatResponse> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-pro-preview";
  const systemInstruction = `You are the ASASE Tactical Intelligence Uplink. Providing grounded advice for Diaspora property developers.`;
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [...history, { role: 'user', parts: [{ text: message }] }],
      config: { systemInstruction, tools: [{ googleSearch: {} }] }
    });
    
    const sources: GroundingSource[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
      });
    }
    return { text: response.text || "", sources: sources.length > 0 ? sources : undefined };
  } catch (error) { 
    return { text: "Intelligence node offline. Signal timeout." }; 
  }
};

export const runAgentConversation = async (agent: PremiumAgent, message: string, history: any[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-flash-preview";
  const tools: any[] = [];
  if (agent.tools?.googleSearch) tools.push({ googleSearch: {} });
  if (agent.tools?.googleMaps) tools.push({ googleMaps: {} });
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [...history, { role: 'user', parts: [{ text: message }] }],
      config: { systemInstruction: agent.systemInstruction, tools: tools.length > 0 ? tools : undefined }
    });
    const text = response.text || "Connection lost.";
    if (agent.voice?.enabled) generateSpeech(text, agent.voice.voiceName);
    return text;
  } catch (error) { 
    return "Intelligence node timeout. Please try again."; 
  }
};

export const runWebsiteDossierAnalysis = async (url: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze ${url}. Create JSON blue-print for agentic conversion.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(extractJsonFromResponse(response.text || "{}"));
};

export const runPricingStrategyTask = async (customInstructions?: string): Promise<PricingStrategyResult> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate pricing strategy JSON. Directive: ${customInstructions}`,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strategyName: { type: Type.STRING },
          rationale: { type: Type.STRING },
          tiers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                price: { type: Type.STRING },
                billing: { type: Type.STRING },
                features: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommended: { type: Type.BOOLEAN },
                cta: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });
  return JSON.parse(extractJsonFromResponse(response.text || "{}"));
};

export const runCopywritingCrewTask = async (format: ContentFormat, directive: string): Promise<CopywritingResult> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-pro-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Write ${format} content based on: ${directive}`,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          body: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          suggestedImagery: { type: Type.STRING },
          psychologicalHooks: { type: Type.ARRAY, items: { type: Type.STRING } },
          culturalNuances: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(extractJsonFromResponse(response.text || "{}"));
};

export const runPremiumAgentTask = async (agent: PremiumAgent, location: string): Promise<PremiumAgentResult> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-2.5-flash";
  
  const prompt = `LOGISTICS MISSION: Find exactly 3 licensed specialists for ${agent.title} in ${location}. 
                  Output textual insights and mapping coordinates for identified nodes.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { tools: [{ googleMaps: {} }, { googleSearch: {} }] }
  });
  
  const referrals: LocalProfessional[] = [];
  const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
  if (groundingMetadata?.groundingChunks) {
    groundingMetadata.groundingChunks.forEach((chunk: any) => {
      if (chunk.maps) {
        referrals.push({
          name: chunk.maps.title || "Vetted Node",
          specialty: agent.title,
          category: agent.category,
          location: location,
          contact: "See Maps link",
          rating: 4.8,
          verificationTask: "Grounding Complete",
          description: "Grounded via spatial intelligence matrix.",
          mapUrl: chunk.maps.uri,
          lat: 5.6037,
          lng: -0.1870
        });
      }
    });
  }

  return {
    intelligence: response.text || "Transmission error.",
    referrals,
    center: { lat: 5.6037, lng: -0.1870 }
  };
};

export const runArtisanVetting = async (artisanName: string, category: string, location: string): Promise<VettingReport> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({ 
    model, 
    contents: `Vet artisan ${artisanName} (${category}) in ${location}. 
               Return JSON with keys: isVerified (bool), overallScore (number), socialPresence, tradeAssocStatus, testimonialSummary, inconsistencies (array), redFlags (array), recommendation.`, 
    config: { tools: [{ googleSearch: {} }] } 
  });
  return JSON.parse(extractJsonFromResponse(response.text || "{}"));
};

export const runSiteWatchAnalysis = async (imageData: string, contractorClaim: string): Promise<SiteWatchLog> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageData } }, { text: `Analyze site progress. Contractor claims: ${contractorClaim}` }] },
    config: { responseMimeType: "application/json" }
  });
  const parsed = JSON.parse(extractJsonFromResponse(response.text || "{}"));
  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleString(),
    imageUrl: `data:image/jpeg;base64,${imageData}`,
    aiObservation: parsed.aiObservation,
    completionEstimate: Number(parsed.completionEstimate) || 0,
    discrepancyAlert: parsed.discrepancyAlert || null
  };
};

export const getLocationSuggestions = async (query: string): Promise<string[]> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `List 5 neighborhood names in Ghana for: "${query}". Return JSON array of strings only.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(extractJsonFromResponse(response.text || "[]"));
};

export const generateImage = async (prompt: string, aspectRatio: string = "1:1"): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
    config: { imageConfig: { aspectRatio } },
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Visual synthesis failed.");
};

export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64ImageData, mimeType: mimeType } },
        { text: prompt },
      ],
    },
  });
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Modification failed.");
};

export const analyzeImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64ImageData, mimeType: mimeType } },
        { text: prompt || "Analyze this imagery." },
      ],
    },
  });
  return response.text || "No insights found.";
};

export const runAgenticCostEstimation = async (state: any): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: (window as any).process?.env?.API_KEY || "" });
  const model = "gemini-3-pro-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `Estimate construction budget: ${JSON.stringify(state)}. Output STRICT JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          totalGHS: { type: Type.NUMBER },
          totalUSD: { type: Type.NUMBER },
          materialBreakdown: {
            type: Type.OBJECT,
            properties: {
              cementBags: { type: Type.STRING },
              ironRods: { type: Type.STRING },
              blocks: { type: Type.STRING },
              laborCostGHS: { type: Type.STRING },
            }
          },
          contingencyGHS: { type: Type.NUMBER },
          agentAdvice: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(extractJsonFromResponse(response.text || "{}"));
};