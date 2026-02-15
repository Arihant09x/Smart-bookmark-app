"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function getAutoTags(url: string, title: string, description: string): Promise<string[]> {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        const prompt = `
      You are a bookmark classifier. 
      Analyze the following website content and categorize it.
      
      URL: ${url}
      Title: ${title}
      Description: ${description}
      
      Return ONLY a JSON array of strings from this strict list: 
      ['Development', 'Design', 'AI/ML', 'Business', 'Marketing', 'News', 'Video', 'Tools', 'Social', 'Gaming']. 
      
      Choose max 2 tags that best fit. 
      If unsure or no specific fit, use 'General'.
      
      Example Output: ["Development", "Tools"]
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();

        try {
            const tags = JSON.parse(jsonString);
            if (Array.isArray(tags)) {
                return tags;
            }
            return ["General"];
        } catch (e) {
            console.error("Failed to parse Gemini response:", text);
            return ["General"];
        }

    } catch (error) {
        console.error("Gemini Auto-Tagging Error:", error);
        return [];
    }
}
