
import { GoogleGenAI, Type } from "@google/genai";
import { FoodInfo, GroundingSource } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    localName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาถิ่นเหนือ (คำเมือง)' },
    localNameKaraoke: { type: Type.STRING, description: 'คำอ่านคาราโอเกะ (Romanization) ของชื่อภาษาถิ่นเหนือ' },
    centralName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาไทยกลาง' },
    centralNameKaraoke: { type: Type.STRING, description: 'คำอ่านคาราโอเกะ (Romanization) ของชื่อภาษาไทยกลาง' },
    englishName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาอังกฤษ' },
    description: { type: Type.STRING, description: 'คำอธิบายประวัติและความสำคัญสไตล์ล้านนา (ภาษาไทย)' },
    englishDescription: { type: Type.STRING, description: 'Detailed English historical and cultural background.' },
    tasteProfile: { type: Type.STRING, description: 'อธิบายรสชาติเด่น เช่น เผ็ด เค็ม นัว หอมกลิ่นสมุนไพรชนิดใด (ภาษาไทย)' },
    englishTasteProfile: { type: Type.STRING, description: 'Describe the flavor profile: spicy, salty, umami, or specific herbal aromas (English).' },
    imageUrl: { 
      type: Type.STRING, 
      description: 'URL ของรูปภาพอาหารจริง (Direct Link .jpg, .png) จากแหล่งที่เสถียรที่สุด' 
    },
    mainIngredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'ชื่อวัตถุดิบภาษาไทย' },
          englishName: { type: Type.STRING, description: 'ชื่อวัตถุดิบภาษาอังกฤษ' }
        },
        required: ['name', 'englishName']
      },
      description: 'รายการวัตถุดิบหลักพร้อมคำแปลภาษาอังกฤษ'
    },
    pronunciation: {
      type: Type.OBJECT,
      properties: {
        local: { type: Type.STRING, description: 'คำอ่านออกเสียงภาษาเหนือ' },
        english: { type: Type.STRING, description: 'คำอ่านออกเสียงภาษาอังกฤษ' }
      },
      required: ['local', 'english']
    },
    region: { 
      type: Type.STRING, 
      description: 'ระบุเป็น เหนือ' 
    }
  },
  required: [
    'localName', 'localNameKaraoke', 'centralName', 'centralNameKaraoke', 
    'englishName', 'description', 'englishDescription', 'tasteProfile', 
    'englishTasteProfile', 'mainIngredients', 'pronunciation', 'region', 'imageUrl'
  ],
};

const SYSTEM_INSTRUCTION = `คุณคือผู้เชี่ยวชาญด้านวัฒนธรรมอาหารล้านนา (Northern Thai Food Expert)
หน้าที่ของคุณคือรับชื่อเมนูอาหารและตอบกลับเป็นข้อมูล JSON ที่ถูกต้องแม่นยำ
กฎเหล็ก:
1. ทุกภาษาต้องมีคำอ่านคาราโอเกะ
2. วัตถุดิบต้องครบทั้งไทยและอังกฤษ
3. **สำคัญมาก**: วิเคราะห์รสชาติอาหาร (Taste Profile) ให้เห็นภาพชัดเจนว่ารสสัมผัสเป็นอย่างไร (เช่น มีความเผ็ดร้อนจากพริกแห้ง หรือมีความนัวจากปลาร้า/ถั่วเน่า) ทั้งไทยและอังกฤษ
4. ค้นหารูปภาพอาหารจริงที่เป็น Direct Link เท่านั้น`;

export const translateFoodDialect = async (foodQuery: string): Promise<FoodInfo> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `วิเคราะห์ข้อมูลเมนูอาหารเหนือ: "${foodQuery}"`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.1,
      },
    });

    const text = response.text;
    if (!text) throw new Error("ไม่ได้รับข้อมูลจากระบบ");
    
    const result = JSON.parse(text.trim());

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: GroundingSource[] = groundingChunks 
      ? groundingChunks
          .map((chunk: any) => ({
            title: chunk.web?.title || 'แหล่งข้อมูลอ้างอิง',
            uri: chunk.web?.uri
          }))
          .filter((s: GroundingSource) => s.uri)
      : [];

    return { ...result, sources } as FoodInfo;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("ระบบขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง");
  }
};
