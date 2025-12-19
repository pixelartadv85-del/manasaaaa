import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBio = async (name: string, title: string, company: string): Promise<string> => {
  try {
    const ai = getClient();
    const prompt = `
      Write a professional, short, and engaging professional bio (max 40 words) in Arabic for a digital business card.
      Name: ${name}
      Job Title: ${title}
      Company: ${company}
      
      The tone should be professional yet approachable. Do not add markdown formatting.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};