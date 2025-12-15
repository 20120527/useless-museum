import { GoogleGenAI, Type } from "@google/genai";
import { Review } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found via process.env.API_KEY");
  }
  return new GoogleGenAI({ apiKey: apiKey });
};

const SURNAMES = ['陳', '林', '黃', '張', '李', '王', '吳', '劉', '蔡', '楊', '許', '鄭', '謝', '郭', '洪'];
// Titles updated to match more diverse personas
const TITLES_SERIOUS = ['教授', '評論家', '大師', '策展人'];
const TITLES_COMMON = ['先生', '小姐', '大媽', '阿伯', '同學', '網友'];

export const generateKawaiiDescription = async (
  basicDescription: string,
  itemName: string
): Promise<string> => {
  try {
    const ai = getClient();
    const prompt = `
      You are the Chief Curator of the "Online Useless Design Museum" (線上無用設計博物館).
      Your job is to write "Exhibit Labels" (展品介紹) for items that have no practical function but high artistic or philosophical value in their uselessness.
      
      Rules:
      1. Treat the item as a serious piece of contemporary art or a rare artifact.
      2. Use an artistic, slightly pretentious, yet warm and inviting tone.
      3. Interpret the "uselessness" as a deliberate artistic choice challenging utility.
      4. Use emojis (🏛️, 🎨, 🤔, ✨) to keep it engaging.
      5. Keep it under 60 words.
      6. The output MUST be in Traditional Chinese (繁體中文).

      Exhibit Name: ${itemName}
      Physical Description: ${basicDescription}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || basicDescription;
  } catch (error) {
    console.error("Gemini generation error:", error);
    return basicDescription; // Fallback to original if AI fails
  }
};

export const generateReviews = async (itemName: string, description: string): Promise<Review[]> => {
  try {
    const ai = getClient();
    
    // Define the schema for strict JSON output
    const reviewSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          author: { type: Type.STRING },
          content: { type: Type.STRING },
          rating: { type: Type.NUMBER },
          type: { type: Type.STRING, enum: ['funny', 'serious', 'practical', 'philosophical'] }
        },
        required: ['author', 'content', 'rating', 'type']
      }
    };

    const prompt = `
      Generate 4 "Visitor Comments" (觀展留言) for an exhibit in the Useless Design Museum.
      Exhibit Name: ${itemName}
      Exhibit Description: ${description}

      You MUST generate exactly 4 comments, one for each specific persona:

      1. **The Serious Art Critic** (Type: serious): Uses academic jargon, over-analyzes the metaphor, very pretentious.
      2. **The Practical Taiwanese Auntie/Uncle (歐巴桑/阿伯)** (Type: practical): Does not understand art. Complains about the price, asks if it can hold leftovers, or says "My grandson can make this".
      3. **The Sarcastic Netizen (鄉民)** (Type: funny): Uses internet slang (e.g., "廢到笑", "智商稅", "我就問", "www", "公三小"). Thinks the item is a joke.
      4. **The Gen Z / Meme Lover** (Type: funny): Short, punchy, uses terms like "有料", "觸", "大受震撼", "急了".

      Requirements:
      - Language: Traditional Chinese (Taiwanese Mandarin nuances).
      - Count: Exactly 4 comments.
      - Ratings: Varied. Critics might give 5 stars, Aunties might give 1 star.
      - Content length: 15-50 words each.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reviewSchema,
      },
    });

    const rawReviews = JSON.parse(response.text.trim());
    
    // Enrich with IDs and Avatars based on TYPE
    const enrichedReviews: Review[] = rawReviews.map((r: any, index: number) => {
      const randomSurname = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
      
      let avatar = '👀';
      let generatedName = r.author || '匿名';

      // Assign Avatar and Name style based on type
      switch (r.type) {
        case 'serious':
          avatar = ['🧐', '🎩', '🏛️', '🖋️'][Math.floor(Math.random() * 4)];
          generatedName = `${randomSurname}${TITLES_SERIOUS[Math.floor(Math.random() * TITLES_SERIOUS.length)]}`;
          break;
        case 'funny':
          avatar = ['🤣', '🐸', '🤡', '🤪', '👻'][Math.floor(Math.random() * 5)];
          generatedName = ['路過鄉民', '廢文觀察家', '快樂缺氧', '專業吐槽', '我就爛'][Math.floor(Math.random() * 5)];
          break;
        case 'practical':
          avatar = ['👵', '👴', '🛒', '🎒', '🥬'][Math.floor(Math.random() * 5)];
          generatedName = `${randomSurname}${['阿姨', '大叔', '媽媽', '太太'][Math.floor(Math.random() * 4)]}`;
          break;
        case 'philosophical':
          avatar = ['🤔', '🌫️', '🚬', '🌌'][Math.floor(Math.random() * 4)];
          generatedName = `${randomSurname}${['詩人', '浪人', '沉思者'][Math.floor(Math.random() * 3)]}`;
          break;
        default:
          avatar = '👀';
      }

      return {
        id: `rev-${Date.now()}-${index}`,
        author: generatedName,
        content: r.content,
        rating: r.rating,
        date: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString().split('T')[0], 
        avatar: avatar,
        type: r.type
      };
    });

    return enrichedReviews;

  } catch (error) {
    console.error("Gemini review generation error:", error);
    return [];
  }
};