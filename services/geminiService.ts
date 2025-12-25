
import { GoogleGenAI, Type } from "@google/genai";

/* Gemini API Initialization: Exclusively using process.env.API_KEY as per guidelines */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuizFromContent = async (content: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create 3 educational multiple-choice questions based on this content: "${content}". 
      Each question should have 4 options and a correct answer.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING } 
              },
              correctAnswer: { type: Type.STRING },
              marks: { type: Type.NUMBER }
            },
            required: ["question", "options", "correctAnswer", "marks"]
          }
        }
      }
    });

    /* Accessing .text property directly as per guidelines */
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};

export const markOpenAnswer = async (question: string, studentAnswer: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Grade this student answer for the question: "${question}". 
      The answer is: "${studentAnswer}". 
      Provide a numeric score out of 10 and a short feedback.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING }
          },
          required: ["score", "feedback"]
        }
      }
    });
    /* Accessing .text property directly as per guidelines */
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return { score: 0, feedback: "Error processing grading." };
  }
};
