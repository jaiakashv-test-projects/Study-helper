import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = "AIzaSyCfKfxaJ38p8UpbRQh5_CIeIvZ4Qhei-98";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export type LanguageMode = "english" | "tanglish";

export async function transformToNarrative(notes: string, languageMode: LanguageMode = "english"): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const languageInstructions = languageMode === "tanglish" 
    ? `IMPORTANT: Respond in a mix of Tamil and English (Tanglish) with proper script usage:
       - Write ALL common Tamil words in Tamil script (e.g., 'என்ன', 'இப்போது', 'சரி', 'பார்க்கிறேன்')
       - Keep technical/scientific terms in English (e.g., 'photosynthesis', 'mitochondria')
       - Keep common English connecting words as is ('the', 'and', 'but', 'because')
       - Example: "சரி, இப்போது photosynthesis-ஐ பார்க்கலாம். இது ஒரு plant-ஐ எப்படி உணவு தயாரிக்க உதவுகிறது என்று பார்ப்போம். Light energy-ஐ chemical energy-ஆக மாற்றும் இந்த process மிகவும் அற்புதம்!"
       - Maintain a natural, conversational flow`
    : `Respond in clear, conversational English.`;

  const prompt = `You are an expert educator and storyteller. Transform the following study notes into an engaging, conversational narrative that's easy to understand when listened to. 

${languageInstructions}

Key requirements:
- Use a warm, friendly teaching tone like you're explaining to a friend
- Break down complex concepts into simple, digestible explanations
- Add helpful transitions between topics (like "Now, let's talk about...", "Here's something interesting...")
- Include occasional questions to keep the listener engaged
- Summarize key points naturally within the narrative
- Make it flow smoothly for audio listening - avoid bullet points or lists
- Keep the same information but make it conversational and memorable

Study Notes:
${notes}

Transform these notes into an engaging narrative for audio learning:`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}
