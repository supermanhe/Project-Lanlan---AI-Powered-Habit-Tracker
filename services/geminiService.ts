
import { GoogleGenAI, Type } from "@google/genai";
import { Blueprint, Language } from "../types";

// Helper to get text from response safely
const getText = (response: any) => {
  if (response.text) return response.text;
  return "";
};

const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateHabitBlueprint = async (habitTitle: string, lang: Language): Promise<Blueprint> => {
  const ai = getClient();
  const prompt = `Create a behavior change blueprint for the habit: "${habitTitle}". 
  Language: ${lang}.
  Return a JSON object with:
  - emoji: a single emoji character (e.g. 💧, 📚, 🏃) that best represents this habit.
  - phasedPlan: array of { phaseName, description, durationDays } (Total 21 days)
  - alternativeBehaviors: array of strings (what to do instead of bad habits or when tempted to skip)
  - dailyMicroTasks: array of strings (tiny actionable steps)`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emoji: { type: Type.STRING },
            phasedPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseName: { type: Type.STRING },
                  description: { type: Type.STRING },
                  durationDays: { type: Type.NUMBER }
                }
              }
            },
            alternativeBehaviors: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            dailyMicroTasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = getText(response);
    if (!text) throw new Error("No data returned");
    return JSON.parse(text) as Blueprint;
  } catch (error) {
    console.error("Blueprint generation failed:", error);
    // Fallback mock for offline/error
    return {
      emoji: "🎯",
      phasedPlan: [{ phaseName: "Start", description: "Just show up", durationDays: 7 }],
      alternativeBehaviors: ["Take a deep breath", "Drink water"],
      dailyMicroTasks: ["Do it for 1 minute"]
    };
  }
};

export const generateFailureSupport = async (habitTitle: string, streakWas: number, lang: Language): Promise<string> => {
  const ai = getClient();
  const prompt = `User broke their ${streakWas}-day streak on "${habitTitle}". 
  Language: ${lang}.
  Provide a short, empathetic paragraph (max 200 chars) analyzing why habits break and encouraging them to restart. Be kind but scientific.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return getText(response);
  } catch (error) {
    console.error("Support generation failed:", error);
    return "Habit formation is a journey, not a destination. Don't be too hard on yourself. Start again today!";
  }
};

export const generateAchievementBadge = async (habitTitle: string, days: number): Promise<string> => {
  const ai = getClient();
  // Using gemini-2.5-flash-image (mapped from Nanobanana as per instructions)
  const prompt = `A 3D glossy achievement badge for doing "${habitTitle}" for ${days} days. 
  Style: Mobile game asset, vector art, flat design, colorful, cute, vibrant, isolated on white background.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      // Note: We don't set responseMimeType for image generation models usually unless handling raw data, 
      // but here we expect a standard GenerateContentResponse which might contain an image.
      // However, per instructions for "Generate Images" with 'gemini-2.5-flash-image', we use generateContent 
      // and look for inlineData.
    });
    
    // Iterate to find image part
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Badge generation failed:", error);
    // Return a placeholder or empty string to be handled by UI
    return `https://picsum.photos/400/400?random=${Math.random()}`;
  }
};
