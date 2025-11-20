'use client';

import { useState } from 'react';
import Link from 'next/link';
import PersonaBuilder from '@/components/PersonaBuilder';
import ContentTester from '@/components/ContentTester';
import ResultsPanel from '@/components/ResultsPanel';
import ComparisonView from '@/components/ComparisonView';
import PersonaDetailModal from '@/components/PersonaDetailModal';
import SavedPanels from '@/components/SavedPanels';
import { Persona, PanelVerdict } from '@/lib/types';

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [verdict, setVerdict] = useState<PanelVerdict | null>(null);
  const [testedContent, setTestedContent] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'single' | 'compare'>('single');
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);

  const handleTestComplete = (newVerdict: PanelVerdict, content: string) => {
    setVerdict(newVerdict);
    setTestedContent(content);
  };

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">


      <div className="max-w-7xl mx-auto">
        <header className="mb-8 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Persona Press Tester
              </h1>
              <p className="text-gray-700 text-lg">
                Generate synthetic personas, test content, and predict audience reactions
              </p>
            </div>
            <Link
              href="/history"
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              View History
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-1 space-y-4">
            <PersonaBuilder onPersonasGenerated={setPersonas} />
            
            <SavedPanels 
              onLoadPanel={(loadedPersonas) => {
                setPersonas(loadedPersonas);
                // Clear any existing test results when loading a new panel
                setVerdict(null);
                setTestedContent('');
              }}
              currentPersonas={personas}
            />
            
            {personas.length > 0 && (
              <div className="mt-4 p-4 bg-white rounded-lg shadow-lg animate-fade-in-up border border-blue-100">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  {personas.length === 1 ? 'Active Persona' : `Active Panel (${personas.length})`}
                </h3>
                

                <div className="space-y-2">
                  {personas.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPersona(p)}
                      className="w-full text-left text-sm p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200 hover:shadow-lg transition-all duration-300 hover:scale-105 animate-slide-in-right cursor-pointer hover:border-blue-400"
                      style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-3xl">{p.avatar}</div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{p.fullName}</div>
                          <div className="text-xs text-gray-600">{p.occupation}</div>
                          <div className="text-xs text-gray-500 mt-1 flex gap-3">
                            <span>🎯 {(p.behavior.riskTolerance * 100).toFixed(0)}%</span>
                            <span>✨ {(p.behavior.noveltySeeking * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="mb-4 flex gap-2 bg-white p-1 rounded-lg shadow-md">
              <button
                onClick={() => setActiveTab('single')}
                className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
                  activeTab === 'single'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105'
                    : 'bg-transparent text-gray-700 hover:bg-gray-100'
                }`}
              >
                Single Test
              </button>
              <button
                onClick={() => setActiveTab('compare')}
                className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
                  activeTab === 'compare'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg transform scale-105'
                    : 'bg-transparent text-gray-700 hover:bg-gray-100'
                }`}
              >
                A/B Compare
              </button>
            </div>

            {activeTab === 'single' ? (
              <>
                <ContentTester personas={personas} onTestComplete={handleTestComplete} />
                {verdict && (
                  <div className="mt-6">
                    <ResultsPanel verdict={verdict} content={testedContent} />
                  </div>
                )}
              </>
            ) : (
              <ComparisonView personas={personas} />
            )}
          </div>
        </div>

        <footer className="mt-8 p-5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border-2 border-amber-200 shadow-lg animate-fade-in-up">
          <h3 className="font-semibold mb-2 text-amber-900 flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
            </svg>
            Reality Check
          </h3>
          <p className="text-sm text-amber-800">
            These are synthetic personas powered by GPT-5. For validation, run the same test on a small human panel 
            (Cint, MTurk) and compare agreement metrics. This is calibration, not proof.
          </p>
        </footer>
      </div>

      {/* Persona Detail Modal */}
      {selectedPersona && (
        <PersonaDetailModal 
          persona={selectedPersona} 
          onClose={() => setSelectedPersona(null)} 
        />
      )}
    </main>
  );
}
