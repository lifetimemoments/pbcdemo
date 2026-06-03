
import { GoogleGenAI, Type } from "@google/genai";

// Ensure the API key is available as an environment variable
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might have a more robust error handling or fallback.
  // For this example, we'll log an error.
  console.error("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateCastleNames = async (theme: string): Promise<string[]> => {
  if (!API_KEY) {
    return Promise.resolve([
      `Bouncy ${theme} Bonanza`,
      `${theme} Jump Palace`,
      `The Great ${theme} Bouncer`
    ]);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 5 fun, creative, and kid-friendly names for a bouncy castle with the theme: "${theme}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            names: {
              type: Type.ARRAY,
              description: "A list of 5 bouncy castle names.",
              items: {
                type: Type.STRING
              }
            }
          }
        },
        temperature: 0.8,
      }
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);

    if (result && Array.isArray(result.names)) {
      return result.names;
    }

    return [];
  } catch (error) {
    console.error("Error generating castle names with Gemini:", error);
    // Return mock data on error
    return [
      `Bouncy ${theme} Bonanza`,
      `${theme} Jump Palace`,
      `The Great ${theme} Bouncer`
    ];
  }
};
