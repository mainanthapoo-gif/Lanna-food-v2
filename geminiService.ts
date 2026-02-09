
import { GoogleGenAI, Type } from "@google/genai";
import { FoodInfo, GroundingSource } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    localName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาถิ่นเหนือ (ตัวเมือง/อักษรไทย)' },
    localNameKaraoke: { type: Type.STRING, description: 'คำอ่านคาราโอเกะ (Romanization) ของชื่อภาษาถิ่นเหนือ' },
    centralName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาไทยกลาง' },
    centralNameKaraoke: { type: Type.STRING, description: 'คำอ่านคาราโอเกะ (Romanization) ของชื่อภาษาไทยกลาง' },
    englishName: { type: Type.STRING, description: 'ชื่อเมนูในภาษาอังกฤษ (Translation)' },
    description: { type: Type.STRING, description: 'คำอธิบายรสชาติและจุดเด่นสไตล์ล้านนา (ภาษาไทย)' },
    englishDescription: { type: Type.STRING, description: 'Detailed English description of the food and its cultural significance.' },
    imageUrl: { 
      type: Type.STRING, 
      description: 'URL ของรูปภาพอาหารจริง (Direct Link เท่านั้น) จากแหล่งภาพสาธารณะ' 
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
    'englishName', 'description', 'englishDescription', 'mainIngredients', 
    'pronunciation', 'region', 'imageUrl'
  ],
};

export const translateFoodDialect = async (foodQuery: string): Promise<FoodInfo> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `จงค้นหาข้อมูลและ "รูปภาพของจริง" ของเมนูอาหารเหนือ: "${foodQuery}"
      
      คำแนะนำเพิ่มเติม:
      1. ระบุชื่อเมนูทั้งแบบภาษาถิ่นและภาษากลาง พร้อมคำอ่านคาราโอเกะ (Romanization) สำหรับทั้งคู่
      2. รายการวัตถุดิบ (mainIngredients) ต้องมีทั้งชื่อภาษาไทยและภาษาอังกฤษ
      3. เขียนคำอธิบายอย่างละเอียดทั้งภาษาไทยและภาษาอังกฤษ
      4. ค้นหา Direct Link รูปภาพ (.jpg, .png) ที่อนุญาตให้ใช้ภายนอกได้
      
      ตอบกลับเป็น JSON ตาม Schema ที่กำหนด`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.3,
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
    console.error("Error calling Gemini API:", error);
    throw new Error("ขออภัย ระบบไม่สามารถดึงข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง");
  }
};
