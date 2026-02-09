
import React, { useState, useEffect } from 'react';
import { FoodInfo } from '../types';

interface FoodCardProps {
  data: FoodInfo;
}

const FoodCard: React.FC<FoodCardProps> = ({ data }) => {
  const [imgError, setImgError] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  useEffect(() => {
    setImgError(false);
    setImgLoading(true);
  }, [data.imageUrl]);

  const googleImagesUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(data.localName + " อาหารเหนือ")}`;

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-emerald-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Food Image Section */}
      <div className="relative h-64 w-full overflow-hidden bg-emerald-50 flex items-center justify-center">
        {imgLoading && data.imageUrl && !imgError && (
          <div className="absolute inset-0 flex items-center justify-center bg-emerald-50 z-10">
            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          </div>
        )}

        {data.imageUrl && !imgError ? (
          <>
            <img 
              src={data.imageUrl} 
              alt={data.localName}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all duration-700 hover:scale-105 ${imgLoading ? 'opacity-0' : 'opacity-100'}`}
              onLoad={() => setImgLoading(false)}
              onError={() => {
                setImgError(true);
                setImgLoading(false);
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
               <span className="bg-white/90 backdrop-blur-md text-emerald-900 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm uppercase tracking-wider">
                 📸 รูปถ่ายจริง
               </span>
               <a 
                 href={googleImagesUrl} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="text-[10px] text-white/80 hover:text-white underline decoration-white/30"
               >
                 ดูรูปเพิ่มเติมใน Google →
               </a>
            </div>
          </>
        ) : (
          <div className="text-center p-8 flex flex-col items-center gap-3">
            <div className="text-6xl opacity-20">🥣</div>
            <div>
              <p className="text-emerald-800/40 text-sm font-medium mb-2">ไม่พบรูปภาพประกอบ</p>
              <a 
                href={googleImagesUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                🔍 ค้นหารูปใน Google
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-emerald-900 heading-font mb-1 flex items-center gap-2">
              <span className="text-2xl">✨</span> {data.localName}
            </h2>
            <p className="text-emerald-600 font-medium text-sm mb-3 italic px-1 tracking-wide">
              {data.localNameKaraoke}
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-100 text-emerald-700 border-emerald-200">
                Lanna Cuisine
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Multi-language Names */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 flex flex-col justify-center">
              <p className="text-[9px] uppercase tracking-wider text-emerald-600 font-bold mb-1 opacity-70">📍 ภาษากลาง</p>
              <p className="font-bold text-emerald-900 text-sm leading-tight">{data.centralName}</p>
              <p className="text-[10px] text-emerald-700 italic mt-0.5 leading-tight">{data.centralNameKaraoke}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 flex flex-col justify-center">
              <p className="text-[9px] uppercase tracking-wider text-emerald-600 font-bold mb-1 opacity-70">🇬🇧 English Name</p>
              <p className="font-bold text-emerald-900 italic text-sm leading-tight">{data.englishName}</p>
            </div>
          </div>

          {/* Taste Profile Section - NEW */}
          <div className="bg-orange-50/50 border border-orange-100 p-4 rounded-2xl">
            <h3 className="font-bold text-orange-800 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide">
              <span>👅</span> สุนทรียรส (Flavor Profile)
            </h3>
            <div className="space-y-2">
              <p className="text-gray-800 text-[14px] leading-relaxed border-l-2 border-orange-300 pl-3">
                {data.tasteProfile}
              </p>
              <p className="text-gray-500 text-[12px] italic leading-relaxed pl-3">
                {data.englishTasteProfile}
              </p>
            </div>
          </div>

          {/* Story/Description */}
          <div className="border-l-4 border-emerald-400 pl-4 py-1 space-y-3">
            <div>
              <h3 className="font-bold text-emerald-800 mb-1.5 flex items-center gap-2 text-sm">
                <span>📖</span> เรื่องราวของเมนูนี้
              </h3>
              <p className="text-gray-700 leading-relaxed text-[14px]">
                {data.description}
              </p>
            </div>
            
            <div className="pt-2 border-t border-emerald-100/50">
              <p className="text-gray-500 leading-relaxed text-[13px] italic font-light">
                {data.englishDescription}
              </p>
            </div>
          </div>

          {/* Bilingual Ingredients List */}
          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100">
            <h3 className="font-bold text-stone-700 mb-3 flex items-center gap-2 text-[11px] uppercase tracking-widest">
              <span>🥬</span> วัตถุดิบสำคัญ / Ingredients
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              {data.mainIngredients && data.mainIngredients.length > 0 ? (
                data.mainIngredients.map((ing, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white border border-stone-200/60 px-3.5 py-2 rounded-xl text-xs shadow-sm hover:border-emerald-200 transition-colors">
                    <span className="font-bold text-stone-800">{ing.name}</span>
                    <span className="text-stone-400 italic font-light">{ing.englishName}</span>
                  </div>
                ))
              ) : (
                <p className="text-stone-400 text-xs italic text-center py-2">ไม่พบข้อมูลวัตถุดิบ</p>
              )}
            </div>
          </div>

          {/* Pronunciation Section */}
          <div className="bg-emerald-900 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-4xl">🏔️</div>
            <h3 className="font-bold mb-3 flex items-center gap-2 text-emerald-200 text-sm">
              <span>🗣️</span> อู้กำเมือง (Pronunciation)
            </h3>
            <div className="space-y-2.5 text-sm relative z-10">
              <div className="flex justify-between items-center border-b border-emerald-800 pb-2">
                <span className="opacity-70 text-[11px] text-emerald-100 uppercase tracking-wider">สำเนียงเหนือ</span>
                <span className="font-bold text-xl text-emerald-50 tracking-wide">{data.pronunciation.local}</span>
              </div>
              <div className="flex justify-between items-center pt-0.5">
                <span className="opacity-70 text-[11px] text-emerald-100 uppercase tracking-wider">Pronunciation</span>
                <span className="font-medium italic text-emerald-100 text-base">{data.pronunciation.english}</span>
              </div>
            </div>
          </div>

          {/* Sources */}
          {data.sources && data.sources.length > 0 && (
            <div className="mt-6 pt-4 border-t border-emerald-100">
              <h3 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Sources & Citations</h3>
              <div className="flex flex-col gap-2">
                {data.sources.slice(0, 3).map((source, idx) => (
                  <a 
                    key={idx} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[10px] text-emerald-600 hover:text-emerald-800 transition-colors group"
                  >
                    <span className="p-1.5 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">🔗</span>
                    <span className="truncate flex-1 font-medium">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
