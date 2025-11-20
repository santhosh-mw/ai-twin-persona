'use client';

import { useState } from 'react';
import { Persona, PanelVerdict } from '@/lib/types';

interface Props {
  personas: Persona[];
  onTestComplete: (verdict: PanelVerdict, content: string) => void;
}

export default function ContentTester({ personas, onTestComplete }: Props) {
  const [content, setContent] = useState('');
  const [testing, setTesting] = useState(false);
  const [testingMessage, setTestingMessage] = useState('');

  const handleTest = async () => {
    if (!content.trim()) return;
    
    setTesting(true);
    const messages = [
      'Analyzing content sentiment...',
      'Simulating persona reactions...',
      'Evaluating messaging clarity...',
      'Identifying potential concerns...',
      'Calculating acceptance rates...',
      'Compiling panel verdict...'
    ];
    
    let messageIndex = 0;
    setTestingMessage(messages[0]);
    
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setTestingMessage(messages[messageIndex]);
    }, 1800);

    try {
      const res = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, personas })
      });
      const data = await res.json();
      onTestComplete(data.verdict, content);
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      clearInterval(messageInterval);
      setTesting(false);
      setTestingMessage('');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-xl border border-green-100 hover:shadow-2xl transition-shadow duration-300">
      <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
        Test Your Content
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Press Release / Headline
          </label>
          <textarea
            className="w-full p-3 border rounded h-32"
            placeholder="Paste your headline, press release, or creative content here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <button
          onClick={handleTest}
          disabled={testing || !content.trim() || personas.length === 0}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg hover:shadow-xl relative overflow-hidden"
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
                  <span>Testing Content...</span>
                </div>
                <span className="text-xs opacity-90 animate-pulse">{testingMessage}</span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  Run Panel Test
                </div>
              </>
            )}
          </span>
        </button>

        {personas.length === 0 && (
          <p className="text-sm text-amber-600">Generate personas first</p>
        )}
      </div>
    </div>
  );
}
