'use client';

import { useState } from 'react';
import { Persona, PanelVerdict } from '@/lib/types';

interface Props {
  personas: Persona[];
}

export default function ComparisonView({ personas }: Props) {
  const [contentA, setContentA] = useState('');
  const [contentB, setContentB] = useState('');
  const [verdictA, setVerdictA] = useState<PanelVerdict | null>(null);
  const [verdictB, setVerdictB] = useState<PanelVerdict | null>(null);
  const [comparison, setComparison] = useState<any>(null);
  const [testing, setTesting] = useState(false);
  const [comparingMessage, setComparingMessage] = useState('');

  const handleCompare = async () => {
    if (!contentA.trim() || !contentB.trim()) return;
    
    setTesting(true);
    const messages = [
      'Testing Asset A...',
      'Testing Asset B...',
      'Analyzing differences...',
      'Identifying key factors...',
      'Calculating deltas...',
      'Generating insights...'
    ];
    
    let messageIndex = 0;
    setComparingMessage(messages[0]);
    
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setComparingMessage(messages[messageIndex]);
    }, 1500);

    try {
      // Test both assets
      const [resA, resB] = await Promise.all([
        fetch('/api/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: contentA, personas })
        }),
        fetch('/api/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: contentB, personas })
        })
      ]);

      const dataA = await resA.json();
      const dataB = await resB.json();
      
      setVerdictA(dataA.verdict);
      setVerdictB(dataB.verdict);

      // Compare results
      const compareRes = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verdictA: dataA.verdict,
          verdictB: dataB.verdict,
          contentA,
          contentB
        })
      });
      
      const compareData = await compareRes.json();
      setComparison(compareData);
    } catch (error) {
      console.error('Comparison failed:', error);
    } finally {
      clearInterval(messageInterval);
      setTesting(false);
      setComparingMessage('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-xl border border-purple-100 hover:shadow-2xl transition-shadow duration-300">
      <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
        <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
          <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
        </svg>
        A/B Comparison
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-2">Asset A</label>
          <textarea
            className="w-full p-3 border rounded h-24"
            placeholder="First version..."
            value={contentA}
            onChange={(e) => setContentA(e.target.value)}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Asset B</label>
          <textarea
            className="w-full p-3 border rounded h-24"
            placeholder="Second version..."
            value={contentB}
            onChange={(e) => setContentB(e.target.value)}
          />
        </div>
      </div>

      <button
        onClick={handleCompare}
        disabled={testing || !contentA.trim() || !contentB.trim() || personas.length === 0}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-400 transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg hover:shadow-xl mb-6 relative overflow-hidden"
      >
        {testing && (
          <span className="absolute inset-0 shimmer-bg"></span>
        )}
        <span className="relative flex flex-col items-center justify-center gap-1">
          {testing ? (
            <>
              <div className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                <span>Comparing Assets...</span>
              </div>
              <span className="text-xs opacity-90 animate-pulse">{comparingMessage}</span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
                Compare Assets
              </div>
            </>
          )}
        </span>
      </button>

      {comparison && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded">
              <h3 className="font-semibold mb-2">Asset A</h3>
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {verdictA?.acceptanceRate.toFixed(1)}%
              </div>
              <p className="text-sm text-gray-600 italic">"{contentA}"</p>
            </div>
            
            <div className="p-4 border rounded">
              <h3 className="font-semibold mb-2">Asset B</h3>
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {verdictB?.acceptanceRate.toFixed(1)}%
              </div>
              <p className="text-sm text-gray-600 italic">"{contentB}"</p>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 shadow-lg animate-fade-in-up">
            <h3 className="font-bold mb-3 text-lg flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd"/>
              </svg>
              Delta Analysis
            </h3>
            <div className="text-5xl font-bold mb-4">
              <span className={`${comparison.deltas.acceptanceDelta > 0 ? 'text-green-600' : 'text-red-600'} drop-shadow-lg`}>
                {comparison.deltas.acceptanceDelta > 0 ? '+' : ''}
                {comparison.deltas.acceptanceDelta.toFixed(1)}%
              </span>
            </div>
            
            <h4 className="font-medium mb-2 text-sm">Key Factors:</h4>
            <ul className="list-disc list-inside space-y-1">
              {comparison.deltas.keyFactors.map((factor: string, i: number) => (
                <li key={i} className="text-sm text-gray-700">{factor}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
