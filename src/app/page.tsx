'use client';

import { useState } from 'react';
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Persona Testing Dashboard
          </h1>
          <p className="text-gray-600">
            Generate synthetic personas, test content, and predict audience reactions
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Persona Management */}
          <div className="lg:col-span-4 space-y-6">
            <PersonaBuilder onPersonasGenerated={setPersonas} />
            
            <SavedPanels 
              onLoadPanel={(loadedPersonas) => {
                setPersonas(loadedPersonas);
                setVerdict(null);
                setTestedContent('');
              }}
              currentPersonas={personas}
            />
            
            {personas.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <span className="w-2 h-2 bg-aqua rounded-full animate-pulse"></span>
                    {personas.length === 1 ? 'Active Persona' : `Active Panel (${personas.length})`}
                  </h3>
                </div>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {personas.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPersona(p)}
                      className="w-full text-left text-sm p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-aqua hover:shadow-sm transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{p.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-800 truncate">{p.fullName}</div>
                          <div className="text-xs text-gray-600 truncate">{p.occupation}</div>
                          <div className="text-xs text-gray-500 mt-1 flex gap-2">
                            <span>🎯 {(p.behavior.riskTolerance * 100).toFixed(0)}%</span>
                            <span>✨ {(p.behavior.noveltySeeking * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                        <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-6">
            {/* Tab Navigation */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-1">
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveTab('single')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'single'
                      ? 'bg-aqua text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Single Test
                </button>
                <button
                  onClick={() => setActiveTab('compare')}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'compare'
                      ? 'bg-aqua text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  A/B Compare
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'single' ? (
              <div className="space-y-6">
                <ContentTester personas={personas} onTestComplete={handleTestComplete} />
                {verdict && (
                  <ResultsPanel verdict={verdict} content={testedContent} />
                )}
              </div>
            ) : (
              <ComparisonView personas={personas} />
            )}
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-aqua flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
            </svg>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Reality Check</h3>
              <p className="text-sm text-gray-600">
                These are synthetic personas powered by GPT-5. For validation, run the same test on a small human panel 
                (Cint, MTurk) and compare agreement metrics. This is calibration, not proof.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Persona Detail Modal */}
      {selectedPersona && (
        <PersonaDetailModal 
          persona={selectedPersona} 
          onClose={() => setSelectedPersona(null)} 
        />
      )}
    </div>
  );
}
