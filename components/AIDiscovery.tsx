import React, { useState } from 'react';
import { Search, Sparkles, MapPin, Loader2, Navigation } from 'lucide-react';
import { searchPlacesWithGemini } from '../services/gemini';
import ReactMarkdown from 'react-markdown';

export const AIDiscovery: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | undefined>(undefined);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    // Try to get location first if possible, but don't block too long
    try {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                    setUserLocation(loc);
                    performSearch(loc);
                },
                (err) => {
                    console.warn("Location access denied or failed", err);
                    performSearch(); // Fallback without location
                }
            );
        } else {
            performSearch();
        }
    } catch {
        performSearch();
    }
  };

  const performSearch = async (loc?: {lat: number, lng: number}) => {
      const response = await searchPlacesWithGemini(query, loc);
      setResult(response.text);
      setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-900">AI Location Discovery</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Use Gemini to find potential new telecom sites, analyze geographical suitability, or locate existing infrastructure in real-world locations.
        </p>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-lg border border-indigo-100 flex items-center gap-2 max-w-2xl mx-auto focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
        <div className="pl-4">
           <Sparkles className="w-6 h-6 text-indigo-500" />
        </div>
        <form onSubmit={handleSearch} className="flex-1">
            <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., 'High elevation points near Madrid for 5G towers' or 'Telecom shops in Barcelona'"
            className="w-full py-4 px-2 outline-none text-slate-700 placeholder:text-slate-400"
            />
        </form>
        <button 
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          <span>Search</span>
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
          <div className="bg-gradient-to-r from-indigo-50 to-white p-4 border-b border-indigo-50 flex items-center gap-2">
            <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" className="w-6 h-6" alt="Gemini" />
            <h3 className="font-semibold text-indigo-900">Gemini Insights</h3>
          </div>
          <div className="p-8 prose prose-slate max-w-none prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MapPin className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-slate-800 mb-2">Site Acquisition</h4>
                <p className="text-sm text-slate-600">Find suitable locations for new infrastructure deployments.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Navigation className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-slate-800 mb-2">Competitor Analysis</h4>
                <p className="text-sm text-slate-600">Locate existing masts and towers in specific regions.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Activity className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-slate-800 mb-2">Gap Analysis</h4>
                <p className="text-sm text-slate-600">Identify areas with low coverage or high density needs.</p>
            </div>
        </div>
      )}
    </div>
  );
};

// Helper icon
const Activity = ({className}: {className?: string}) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
)
