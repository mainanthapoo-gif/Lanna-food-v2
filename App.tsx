
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import FoodCard from './components/FoodCard';
import { translateFoodDialect } from './services/geminiService';
import { FoodInfo, SearchHistory } from './types';

// Simple in-memory cache to speed up repeated searches
const resultCache: Record<string, FoodInfo> = {};

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FoodInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('food-dialect-history-north');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        setHistory([]);
      }
    }
  }, []);

  const saveToHistory = useCallback((q: string) => {
    setHistory(prev => {
      const normalizedQ = q.trim();
      const filtered = prev.filter(item => item.query.toLowerCase() !== normalizedQ.toLowerCase());
      const newHistory = [{ query: normalizedQ, timestamp: Date.now() }, ...filtered].slice(0, 5);
      localStorage.setItem('food-dialect-history-north', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const handleSearch = async (e?: React.FormEvent, directQuery?: string) => {
    if (e) e.preventDefault();
    const targetQuery = directQuery || query;
    const cleanQuery = targetQuery.trim();

    if (!cleanQuery || loading) return;

    // 1. Check Cache first for speed
    if (resultCache[cleanQuery.toLowerCase()]) {
      setResult(resultCache[cleanQuery.toLowerCase()]);
      setQuery(cleanQuery);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await translateFoodDialect(cleanQuery);
      
      // 2. Save to Cache
      resultCache[cleanQuery.toLowerCase()] = data;
      
      setResult(data);
      saveToHistory(cleanQuery);
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryClick = (itemQuery: string) => {
    setQuery(itemQuery);
    handleSearch(undefined, itemQuery);
  };

  return (
    <div className="min-h-screen max-w-md mx-auto relative pb-10 bg-[#f4f7f1]">
      <Header />

      <main className="px-6 space-y-6">
        {/* Search Form */}
        <form onSubmit={handleSearch} className="relative">
          <div className="relative group">
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="เช่น น้ำพริกหนุ่ม, ข้าวซอย..."
              className="w-full bg-white border-2 border-emerald-100 rounded-2xl py-4 pl-5 pr-14 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50 transition-all shadow-sm text-lg text-black"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white rounded-xl px-4 flex items-center justify-center transition-colors shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="text-xl">🔍</span>
              )}
            </button>
          </div>
        </form>

        {/* History Area */}
        {history.length > 0 && !result && !loading && (
          <div className="animate-in fade-in slide-in-from-top-2">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3 px-1">ค้นหาล่าสุด</h3>
            <div className="flex flex-wrap gap-2">
              {history.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleHistoryClick(item.query)}
                  className="bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-100 px-3.5 py-2 rounded-full text-xs shadow-sm transition-all flex items-center gap-2 active:scale-95"
                >
                  <span className="opacity-40">🕒</span> {item.query}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16 space-y-4">
            <div className="relative inline-block">
                <div className="text-5xl animate-bounce">🥣</div>
                <div className="absolute -top-2 -right-2 text-2xl animate-pulse">✨</div>
            </div>
            <div className="space-y-2">
              <p className="text-emerald-700 font-bold tracking-wide animate-pulse">กำลังปรุงข้อมูล...</p>
              <p className="text-emerald-600/60 text-xs">กึ๊ดสักกำเนาะ กำลังหาหื้อครับ</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-2xl flex items-center gap-3 animate-shake">
            <span className="text-xl">⚠️</span>
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Result Area */}
        {result && !loading && <FoodCard data={result} />}

        {/* Empty State */}
        {!result && !loading && !error && (
          <div className="text-center py-16 opacity-40">
            <div className="text-7xl mb-6">🏮</div>
            <p className="text-emerald-900 font-bold text-xl mb-1">ยินดีต้อนรับสู่กาดล้านนา</p>
            <p className="text-emerald-700/60 text-sm">ค้นหาเมนูอาหารเหนือที่คุณอยากรู้จักได้เลย</p>
          </div>
        )}
      </main>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
};

export default App;
