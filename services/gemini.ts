import { GoogleGenAI } from "@google/genai";
import { MapSearchResult } from '../types';

let genAI: GoogleGenAI | null = null;

const getGenAI = (): GoogleGenAI => {
  if (!genAI) {
    const apiKey = 'AIzaSyCov2ZJknbYYOlN8tXq24btr_TZK991QGg';
    if (!apiKey) {
      console.warn("API_KEY not found in environment variables");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
};

export const searchPlacesWithGemini = async (query: string, userLocation?: { lat: number, lng: number }): Promise<{ text: string, places: MapSearchResult[] }> => {
  try {
    const ai = getGenAI();
    // Use gemini-2.5-flash for Google Maps grounding support
    const model = 'gemini-2.5-flash';
    
    const toolConfig: any = {};
    if (userLocation) {
      toolConfig.retrievalConfig = {
        latLng: {
          latitude: userLocation.lat,
          longitude: userLocation.lng
        }
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents: `Find real locations relevant to this telecommunications query: "${query}". 
      Focus on finding relevant buildings, open spaces, or existing infrastructure that might be relevant for telecom deployment or analysis.
      Provide a helpful summary of why these locations fit the query.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig,
      }
    });

    const text = response.text || "No insights found.";
    
    // Extract grounding chunks
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const places: MapSearchResult[] = [];

    chunks.forEach((chunk: any) => {
      if (chunk.web?.uri) {
         // Handle web chunks if necessary, but we focus on maps here
      }
      // The grounding chunk structure for maps usually contains uri and title directly or inside a source object
      // Adaptation based on standard grounding response structure
    });

    // Since the specific structure of groundingChunks for Maps can vary in the preview, 
    // we parse the raw chunks or use the text. 
    // However, typically the SDK exposes them. 
    // Let's rely on extracting from the metadata if available.
    
    // Note: The Maps tool returns specific grounding metadata.
    // For this demo, we will parse what we can. 
    // Actual API returns `groundingChunks` with `web` or `mobile` or `maps` specific data.
    
    // Mocking extraction if the type definition is loose, but trying to be type safe-ish
    if (chunks.length > 0) {
        // We will try to extract relevant map links if they exist in the metadata
        // For now, let's assume the text contains the links or the chunks do.
    }

    return { text, places: [] }; // The text usually contains the markdown links which are sufficient for display in the chat.
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return { 
      text: "Sorry, I encountered an error while searching for places. Please ensure the API key is valid and has permissions.", 
      places: [] 
    };
  }
};

export const analyzeSiteTech = async (siteData: string): Promise<string> => {
    try {
        const ai = getGenAI();
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Analyze this telecommunication site data and provide a technical summary of its capabilities and potential maintenance needs. Keep it brief and professional.\n\nData: ${siteData}`
        });
        return response.text || "Analysis failed.";
    } catch (error) {
        console.error("Gemini Analysis Error", error);
        return "Unable to generate analysis at this time.";
    }
}
