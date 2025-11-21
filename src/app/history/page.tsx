'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Persona, PanelVerdict } from '@/lib/types';
import PersonaDetailModal from '@/components/PersonaDetailModal';
import ResultsPanel from '@/components/ResultsPanel';
import ContentTester from '@/components/ContentTester';

interface SavedResult {
  _id: string;
  content: string;
  verdict: PanelVerdict;
  createdAt: string;
}

interface PersonaWithContext extends Persona {
  panelName: string;
  panelId: string;
  panelCreatedAt: Date;
}

export default function HistoryPage() {
  const [results, setResults] = useState<SavedResult[]>([]);
  const [personas, setPersonas] = useState<PersonaWithContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'results' | 'personas' | 'test'>('results');
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [selectedResult, setSelectedResult] = useState<SavedResult | null>(null);
  const [testPersona, setTestPersona] = useState<Persona | null>(null);
  const [testVerdict, setTestVerdict] = useState<PanelVerdict | null>(null);
  const [testedContent, setTestedContent] = useState<string>('');
  const [personaSearch, setPersonaSearch] = useState<string>('');
  const [selectedPanelFilter, setSelectedPanelFilter] = useState<string>('all');

  useEffect(() => {
    fetchData();
  }, []);

  // Filter personas based on search and panel
  const filteredPersonas = personas.filter(persona => {
    const matchesSearch = personaSearch === '' || 
      persona.fullName.toLowerCase().includes(personaSearch.toLowerCase()) ||
      persona.occupation.toLowerCase().includes(personaSearch.toLowerCase()) ||
      persona.bio.toLowerCase().includes(personaSearch.toLowerCase());
    
    const matchesPanel = selectedPanelFilter === 'all' || persona.panelId === selectedPanelFilter;
    
    return matchesSearch && matchesPanel;
  });

  // Get unique panel names for filter
  const uniquePanels = Array.from(new Set(personas.map(p => ({ id: p.panelId, name: p.panelName }))))
    .reduce((acc, curr) => {
      if (!acc.find(p => p.id === curr.id)) {
        acc.push(curr);
      }
      return acc;
    }, [] as Array<{ id: string; name: string }>);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resultsRes, personasRes] = await Promise.all([
        fetch('/api/results'),
        fetch('/api/personas/all')
      ]);
      
      const resultsData = await resultsRes.json();
      const personasData = await personasRes.json();
      
      setResults(resultsData.results || []);
      setPersonas(personasData.personas || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestComplete = (verdict: PanelVerdict, content: string) => {
    setTestVerdict(verdict);
    setTestedContent(content);
    fetchData(); // Refresh results
  };

  const handleSinglePersonaTest = async (persona: Persona) => {
    setTestPersona(persona);
    setActiveTab('test');
  };

  const deleteResult = async (id: string) => {
    if (!confirm('Delete this test result?')) return;
    
    try {
      await fetch(`/api/results/${id}`, { method: 'DELETE' });
      setResults(results.filter(r => r._id !== id));
      if (selectedResult?._id === id) {
        setSelectedResult(null);
      }
    } catch (error) {
      console.error('Failed to delete result:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            History & Testing
          </h1>
          <p className="text-gray-600">
            View past results, browse personas, and test content with individual personas
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button
              onClick={() => setActiveTab('results')}
              className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
                activeTab === 'results'
                  ? 'bg-aqua text-white shadow-sm'
                  : 'bg-transparent text-gray-700 hover:bg-gray-100'
              }`}
            >
              Past Results ({results.length})
            </button>
            <button
              onClick={() => setActiveTab('personas')}
              className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
                activeTab === 'personas'
                  ? 'bg-aqua text-white shadow-sm'
                  : 'bg-transparent text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Personas ({personas.length})
            </button>
            <button
              onClick={() => setActiveTab('test')}
              className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
                activeTab === 'test'
                  ? 'bg-aqua text-white shadow-sm'
                  : 'bg-transparent text-gray-700 hover:bg-gray-100'
              }`}
            >
              Single Persona Test
            </button>
          </div>
        </div>

        {/* Results Tab */}
        {activeTab === 'results' && (
          <div className="space-y-4">
            {results.length === 0 ? (
              <div className="bg-white p-8 rounded-xl shadow-lg text-center">
                <p className="text-gray-600">No test results yet. Run some tests to see them here!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map(result => (
                  <div
                    key={result._id}
                    className={`bg-white p-4 rounded-lg shadow-sm border transition-all cursor-pointer ${
                      selectedResult?._id === result._id
                        ? 'border-aqua shadow-md'
                        : 'border-gray-200 hover:border-aqua'
                    }`}
                    onClick={() => setSelectedResult(result)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">
                          {result.content.substring(0, 60)}...
                        </h3>
                        <p className="text-xs text-gray-600 mb-2">
                          {new Date(result.createdAt).toLocaleString()}
                        </p>
                        <div className="flex gap-3 text-sm">
                          <span className="text-aqua font-semibold">
                            {result.verdict.acceptanceRate.toFixed(1)}% Acceptance
                          </span>
                          <span className="text-gray-600">
                            {result.verdict.responses.length} responses
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteResult(result._id);
                        }}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedResult && (
              <div className="mt-6">
                <ResultsPanel verdict={selectedResult.verdict} content={selectedResult.content} />
              </div>
            )}
          </div>
        )}

        {/* Personas Tab */}
        {activeTab === 'personas' && (
          <div className="space-y-4">
            {personas.length === 0 ? (
              <div className="bg-white p-8 rounded-xl shadow-lg text-center">
                <p className="text-gray-600">No personas found. Create some panels first!</p>
              </div>
            ) : (
              <>
                {/* Search and Filter */}
                <div className="bg-white p-4 rounded-xl shadow-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Search Personas
                      </label>
                      <input
                        type="text"
                        placeholder="Search by name, occupation, or bio..."
                        value={personaSearch}
                        onChange={(e) => setPersonaSearch(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aqua focus:border-aqua"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-gray-700">
                        Filter by Panel
                      </label>
                      <select
                        value={selectedPanelFilter}
                        onChange={(e) => setSelectedPanelFilter(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aqua focus:border-aqua"
                      >
                        <option value="all">All Panels ({personas.length})</option>
                        {uniquePanels.map(panel => (
                          <option key={panel.id} value={panel.id}>
                            {panel.name} ({personas.filter(p => p.panelId === panel.id).length})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Showing {filteredPersonas.length} of {personas.length} personas
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredPersonas.map((persona, idx) => (
                    <div
                      key={`${persona.panelId}-${persona.id}`}
                      className="bg-white p-4 rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all cursor-pointer"
                      onClick={() => setSelectedPersona(persona)}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="text-4xl">{persona.avatar}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-800">{persona.fullName}</h3>
                            {/* Show indicator if this is from a single-persona panel */}
                            {personas.filter(p => p.panelId === persona.panelId).length === 1 && (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                                Single
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">{persona.occupation}</p>
                          <p className="text-xs text-gray-500 mt-1">From: {persona.panelName}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 text-xs text-gray-600 mb-3">
                        <span>🎯 RT: {(persona.behavior.riskTolerance * 100).toFixed(0)}%</span>
                        <span>✨ NS: {(persona.behavior.noveltySeeking * 100).toFixed(0)}%</span>
                        <span>👥 CMF: {(persona.behavior.conformity * 100).toFixed(0)}%</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPersona(persona);
                          }}
                          className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300 transition-all flex items-center justify-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSinglePersonaTest(persona);
                          }}
                          className="flex-1 px-3 py-2 bg-aqua text-white rounded-lg text-sm hover:bg-aqua-600 transition-all"
                        >
                          Test
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {filteredPersonas.length === 0 && personas.length > 0 && (
                  <div className="bg-white p-8 rounded-lg shadow-sm text-center border border-gray-200">
                    <p className="text-gray-600">No personas match your search criteria.</p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Single Persona Test Tab */}
        {activeTab === 'test' && (
          <div className="space-y-6">
            {testPersona ? (
              <>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-aqua-200">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="text-5xl">{testPersona.avatar}</div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-800">{testPersona.fullName}</h2>
                        <p className="text-gray-600">{testPersona.occupation}</p>
                        <p className="text-sm text-gray-500 mt-1">{testPersona.bio}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setTestPersona(null);
                        setTestVerdict(null);
                        setTestedContent('');
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                      Change Persona
                    </button>
                  </div>
                </div>

                <ContentTester 
                  personas={[testPersona]} 
                  onTestComplete={handleTestComplete} 
                />

                {testVerdict && (
                  <div className="mt-6">
                    <ResultsPanel verdict={testVerdict} content={testedContent} />
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white p-8 rounded-lg shadow-sm text-center border border-gray-200">
                <p className="text-gray-600 mb-4">Select a persona to test with</p>
                <button
                  onClick={() => setActiveTab('personas')}
                  className="px-6 py-3 bg-aqua text-white rounded-lg hover:bg-aqua-600 transition-all shadow-sm"
                >
                  Browse Personas
                </button>
              </div>
            )}
          </div>
        )}

        {/* Persona Detail Modal */}
        {selectedPersona && (
          <PersonaDetailModal 
            persona={selectedPersona} 
            onClose={() => setSelectedPersona(null)}
            panelId={(selectedPersona as PersonaWithContext).panelId}
            onPersonaUpdated={(updatedPersona) => {
              // Update the persona in the local state
              setPersonas(personas.map(p => 
                p.id === updatedPersona.id && p.panelId === (selectedPersona as PersonaWithContext).panelId
                  ? { ...updatedPersona, panelName: (selectedPersona as PersonaWithContext).panelName, panelId: (selectedPersona as PersonaWithContext).panelId, panelCreatedAt: (selectedPersona as PersonaWithContext).panelCreatedAt }
                  : p
              ));
              setSelectedPersona(updatedPersona);
            }}
          />
        )}
      </div>
    </div>
  );
}

