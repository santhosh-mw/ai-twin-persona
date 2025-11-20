'use client';

import { useState, useEffect } from 'react';
import { PanelVerdict } from '@/lib/types';

interface SavedResult {
  _id: string;
  content: string;
  verdict: PanelVerdict;
  createdAt: string;
}

interface Props {
  onLoadResult: (content: string, verdict: PanelVerdict) => void;
}

export default function SavedResults({ onLoadResult }: Props) {
  const [results, setResults] = useState<SavedResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
    // Refresh every 10 seconds
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const res = await fetch('/api/results');
      const data = await res.json();
      setResults(data.results || []);
    } catch (error) {
      console.error('Failed to fetch results:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteResult = async (id: string) => {
    if (!confirm('Delete this result?')) return;
    
    try {
      await fetch(`/api/results/${id}`, { method: 'DELETE' });
      setResults(results.filter(r => r._id !== id));
    } catch (error) {
      console.error('Failed to delete result:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/20">
        <div className="animate-pulse">Loading saved results...</div>
      </div>
    );
  }

  return (
    <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/20">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Test History</h2>
        <button
          onClick={fetchResults}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          🔄 Refresh
        </button>
      </div>
      
      {results.length === 0 ? (
        <p className="text-sm text-gray-600">No test results yet</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {results.map(result => (
            <div
              key={result._id}
              className="p-3 bg-white/80 rounded-xl border border-gray-200 hover:shadow-md transition-all"
            >
              <div className="mb-2">
                <p className="text-sm text-gray-900 line-clamp-2 italic">"{result.content}"</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-xs text-green-600 font-semibold">
                    {result.verdict.acceptanceRate.toFixed(0)}% acceptance
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(result.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onLoadResult(result.content, result.verdict)}
                  className="flex-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600 transition-all"
                >
                  View
                </button>
                <button
                  onClick={() => deleteResult(result._id)}
                  className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs hover:bg-red-600 transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
