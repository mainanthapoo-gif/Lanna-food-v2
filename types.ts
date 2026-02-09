
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Ingredient {
  name: string;
  englishName: string;
}

export interface FoodInfo {
  localName: string;
  localNameKaraoke: string;
  centralName: string;
  centralNameKaraoke: string;
  englishName: string;
  description: string;
  englishDescription: string;
  tasteProfile: string;
  englishTasteProfile: string;
  mainIngredients: Ingredient[];
  pronunciation: {
    local: string;
    english: string;
  };
  region: 'อีสาน' | 'เหนือ' | 'ใต้' | 'กลาง' | 'ไม่ระบุ';
  imageUrl?: string;
  sources?: GroundingSource[];
}

export interface SearchHistory {
  query: string;
  timestamp: number;
}
