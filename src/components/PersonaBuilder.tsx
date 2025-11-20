'use client';

import { useState } from 'react';
import { segmentTemplates } from '@/data/templates';
import { personalityTraits } from '@/data/personalities';
import { Persona, PersonaKnobs } from '@/lib/types';

interface Props {
  onPersonasGenerated: (personas: Persona[]) => void;
}

export default function PersonaBuilder({ onPersonasGenerated }: Props) {
  const [selectedSegments, setSelectedSegments] = useState<string[]>([segmentTemplates[0].id]);
  const [knobs, setKnobs] = useState<PersonaKnobs>(segmentTemplates[0].defaultKnobs);
  const [count, setCount] = useState(1); // Default to single persona
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [generatedPersonas, setGeneratedPersonas] = useState<Persona[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [panelName, setPanelName] = useState('');
  const [saving, setSaving] = useState(false);
  const [creationMode, setCreationMode] = useState<'template' | 'text'>('template');
  const [textDescription, setTextDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [personaMode, setPersonaMode] = useState<'single' | 'panel'>('single'); // Default to single

  const togglePersonality = (personalityId: string) => {
    const current = knobs.personalityMix || [];
    const updated = current.includes(personalityId)
      ? current.filter(id => id !== personalityId)
      : [...current, personalityId];
    setKnobs({ ...knobs, personalityMix: updated });
  };

  const toggleSegment = (segmentId: string) => {
    const isAdding = !selectedSegments.includes(segmentId);
    setSelectedSegments(prev => 
      prev.includes(segmentId)
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
    
    // If adding a new segment, update knobs to match the template (only if no personas generated yet)
    if (isAdding && generatedPersonas.length === 0) {
      const template = segmentTemplates.find(t => t.id === segmentId);
      if (template) {
        setKnobs(template.defaultKnobs);
      }
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    const messages = [
      'Analyzing demographic patterns...',
      'Crafting unique personas...',
      'Generating realistic profiles...',
      'Adding personality traits...',
      'Finalizing behavioral models...',
      'Almost there...'
    ];
    
    let messageIndex = 0;
    setLoadingMessage(messages[0]);
    
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
    }, 2000);

    try {
      if (creationMode === 'text') {
        // For text-based mode, use a custom segment
        const res = await fetch('/api/personas/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            segment: 'custom',
            segmentName: textDescription.substring(0, 50) || 'Custom Persona',
            knobs,
            count: count,
            textDescription: textDescription
          })
        });
        if (!res.ok) {
          throw new Error('Failed to generate personas');
        }
        const data = await res.json();
        setGeneratedPersonas(data.personas);
        onPersonasGenerated(data.personas);
      } else {
        // Template-based mode
        const personasPerSegment = Math.ceil(count / selectedSegments.length);
        
        // Generate personas for all segments in parallel (batched)
        const segmentPromises = selectedSegments.map(async (segmentId) => {
          const template = segmentTemplates.find(t => t.id === segmentId)!;
          const res = await fetch('/api/personas/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              segment: template.id,
              segmentName: template.name,
              knobs,
              count: personasPerSegment
            })
          });
          if (!res.ok) {
            throw new Error(`Failed to generate personas for ${template.name}`);
          }
          const data = await res.json();
          return data.personas;
        });
        
        // Wait for all segments to complete in parallel
        const allPersonasArrays = await Promise.all(segmentPromises);
        const allPersonas = allPersonasArrays.flat();
        
        const finalPersonas = allPersonas.slice(0, count);
        setGeneratedPersonas(finalPersonas);
        onPersonasGenerated(finalPersonas);
      }
    } catch (error) {
      console.error('Failed to generate personas:', error);
    } finally {
      clearInterval(messageInterval);
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleAnalyzeText = async () => {
    if (!textDescription.trim()) {
      alert('Please enter a persona description');
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch('/api/personas/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: textDescription })
      });

      if (!res.ok) {
        throw new Error('Failed to analyze description');
      }

      const data = await res.json();
      
      // Update knobs with extracted attributes
      setKnobs(data.knobs);
      
      // Update selected segments to use the extracted segment name
      // For text-based, we'll use a custom segment
      setSelectedSegments(['custom']);
      
      setAnalysisComplete(true);
      
      // Scroll to show the extracted attributes
      setTimeout(() => {
        const element = document.querySelector('.bg-gray-50');
        element?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    } catch (error) {
      console.error('Failed to analyze description:', error);
      alert('Failed to analyze description. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSavePanel = async () => {
    if (!panelName.trim()) {
      alert('Please enter a panel name');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/panels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: panelName.trim(),
          personas: generatedPersonas,
          segments: creationMode === 'text' ? ['custom'] : selectedSegments,
          personalities: knobs.personalityMix,
          knobs: knobs
        })
      });

      if (!res.ok) {
        throw new Error('Failed to save panel');
      }

      const data = await res.json();
      alert(`Panel "${panelName}" saved successfully!`);
      setShowSaveModal(false);
      setPanelName('');
    } catch (error) {
      console.error('Failed to save panel:', error);
      alert('Failed to save panel. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-xl border border-purple-100 hover:shadow-2xl transition-shadow duration-300">
      <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        Build Your Panel
      </h2>

      {/* Creation Mode Toggle */}
      <div className="mb-4 flex gap-2 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setCreationMode('template')}
          className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
            creationMode === 'template'
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
              : 'bg-transparent text-gray-700 hover:bg-gray-200'
          }`}
        >
          Use Templates
        </button>
        <button
          onClick={() => setCreationMode('text')}
          className={`flex-1 px-4 py-2 rounded-md transition-all duration-300 font-medium ${
            creationMode === 'text'
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
              : 'bg-transparent text-gray-700 hover:bg-gray-200'
          }`}
        >
          Describe Persona
        </button>
      </div>
      
      <div className="space-y-4">
        {/* Text-based Creation Mode */}
        {creationMode === 'text' && (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg border-2 border-purple-200">
            <label className="block text-sm font-medium mb-2 text-gray-800">
              Describe Your Persona
            </label>
            <textarea
              className="w-full p-3 border rounded-lg h-32 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Example: A 35-year-old marketing manager living in San Francisco. Tech-savvy, values sustainability, active on LinkedIn and Twitter. High income, bachelor's degree, politically moderate. Loves trying new products but skeptical of marketing claims. Family with two kids..."
              value={textDescription}
              onChange={(e) => {
                setTextDescription(e.target.value);
                setAnalysisComplete(false);
              }}
            />
            <p className="text-xs text-gray-600 mt-2 mb-3">
              Describe demographics, personality, values, lifestyle, and preferences. AI will extract attributes automatically.
            </p>
            <button
              onClick={handleAnalyzeText}
              disabled={analyzing || !textDescription.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-400 transition-all duration-300"
            >
              {analyzing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Analyzing...
                </span>
              ) : (
                'Analyze & Extract Attributes'
              )}
            </button>
            {analysisComplete && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800 font-medium flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                  </svg>
                  Attributes extracted! Review and adjust settings below, then click "Generate Panel".
                </p>
              </div>
            )}
          </div>
        )}

        {/* Template-based Creation Mode */}
        {creationMode === 'template' && (
          <div>
            <label className="block text-sm font-medium mb-2">
              Segment Templates <span className="text-xs text-gray-500">(select 1+)</span>
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto p-2 border rounded">
              {segmentTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => toggleSegment(template.id)}
                  className={`w-full p-3 text-left rounded-lg transition-all ${
                    selectedSegments.includes(template.id)
                      ? 'bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-500'
                      : 'bg-gray-50 border border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium text-sm">{template.name}</div>
                  <div className="text-xs text-gray-600 mt-1">{template.description}</div>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Selected: {selectedSegments.length} segment{selectedSegments.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            Personality Mix <span className="text-xs text-gray-500">(select 1-4)</span>
          </label>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded">
            {personalityTraits.map(trait => (
              <button
                key={trait.id}
                onClick={() => togglePersonality(trait.id)}
                className={`p-2 text-xs rounded text-left transition-colors ${
                  knobs.personalityMix?.includes(trait.id)
                    ? 'bg-blue-100 border-2 border-blue-500'
                    : 'bg-gray-50 border border-gray-300 hover:bg-gray-100'
                }`}
                title={trait.description}
              >
                <div className="font-medium">{trait.name}</div>
                <div className="text-gray-600 text-xs truncate">{trait.description}</div>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Selected: {knobs.personalityMix?.length || 0} traits
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Age Band</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={knobs.ageBand}
            onChange={(e) => setKnobs({ ...knobs, ageBand: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Region</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={knobs.region}
            onChange={(e) => setKnobs({ ...knobs, region: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Price Sensitivity</label>
          <select
            className="w-full p-2 border rounded"
            value={knobs.priceSensitivity}
            onChange={(e) => setKnobs({ ...knobs, priceSensitivity: e.target.value as any })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Additional Demographic Knobs */}
        <details className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          <summary className="cursor-pointer font-medium text-sm text-gray-700 mb-2">
            Advanced Demographics (Optional)
          </summary>
          <div className="space-y-3 mt-3">
            <div>
              <label className="block text-xs font-medium mb-1">Income Level</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.incomeLevel || 'medium'}
                onChange={(e) => setKnobs({ ...knobs, incomeLevel: e.target.value as any })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="very-high">Very High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Education Level</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.educationLevel || 'bachelors'}
                onChange={(e) => setKnobs({ ...knobs, educationLevel: e.target.value as any })}
              >
                <option value="high-school">High School</option>
                <option value="some-college">Some College</option>
                <option value="bachelors">Bachelor's</option>
                <option value="masters">Master's</option>
                <option value="phd">PhD</option>
                <option value="professional">Professional Degree</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Location Type</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.locationType || 'urban'}
                onChange={(e) => setKnobs({ ...knobs, locationType: e.target.value as any })}
              >
                <option value="urban">Urban</option>
                <option value="suburban">Suburban</option>
                <option value="rural">Rural</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Tech Savviness</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.techSavviness || 'medium'}
                onChange={(e) => setKnobs({ ...knobs, techSavviness: e.target.value as any })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Social Media Intensity</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.socialMediaIntensity || 'moderate'}
                onChange={(e) => setKnobs({ ...knobs, socialMediaIntensity: e.target.value as any })}
              >
                <option value="minimal">Minimal</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="very-high">Very High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Family Status</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.familyStatus || 'single'}
                onChange={(e) => setKnobs({ ...knobs, familyStatus: e.target.value as any })}
              >
                <option value="single">Single</option>
                <option value="couple">Couple</option>
                <option value="family-with-kids">Family with Kids</option>
                <option value="empty-nester">Empty Nester</option>
                <option value="multi-generational">Multi-Generational</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Political Leaning</label>
              <select
                className="w-full p-2 border rounded text-sm"
                value={knobs.politicalLeaning || 'moderate'}
                onChange={(e) => setKnobs({ ...knobs, politicalLeaning: e.target.value as any })}
              >
                <option value="very-liberal">Very Liberal</option>
                <option value="liberal">Liberal</option>
                <option value="moderate">Moderate</option>
                <option value="conservative">Conservative</option>
                <option value="very-conservative">Very Conservative</option>
                <option value="apolitical">Apolitical</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Industry/Sector</label>
              <input
                type="text"
                className="w-full p-2 border rounded text-sm"
                placeholder="e.g., Technology, Healthcare, Education"
                value={knobs.industry || ''}
                onChange={(e) => setKnobs({ ...knobs, industry: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Primary Values (comma-separated)</label>
              <input
                type="text"
                className="w-full p-2 border rounded text-sm"
                placeholder="e.g., sustainability, innovation, family"
                value={knobs.primaryValues?.join(', ') || ''}
                onChange={(e) => setKnobs({ 
                  ...knobs, 
                  primaryValues: e.target.value.split(',').map(v => v.trim()).filter(v => v) 
                })}
              />
            </div>
          </div>
        </details>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium">Persona Mode</label>
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setPersonaMode('single');
                  setCount(1);
                }}
                className={`px-3 py-1 text-xs rounded transition-all ${
                  personaMode === 'single'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-transparent text-gray-700 hover:bg-gray-200'
                }`}
              >
                Single Persona
              </button>
              <button
                type="button"
                onClick={() => {
                  setPersonaMode('panel');
                  setCount(5);
                }}
                className={`px-3 py-1 text-xs rounded transition-all ${
                  personaMode === 'panel'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-transparent text-gray-700 hover:bg-gray-200'
                }`}
              >
                Panel ({count})
              </button>
            </div>
          </div>
          {personaMode === 'panel' && (
            <div className="mt-2">
              <label className="block text-xs font-medium mb-1 text-gray-600">Panel Size</label>
              <input
                type="number"
                className="w-full p-2 border rounded text-sm"
                value={count}
                min={2}
                max={10}
                onChange={(e) => setCount(Math.max(2, Math.min(10, parseInt(e.target.value) || 2)))}
              />
              <p className="text-xs text-gray-500 mt-1">Generate 2-10 personas for panel testing</p>
            </div>
          )}
          {personaMode === 'single' && (
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
              <p>✓ Single persona mode - Generate one detailed persona for focused testing</p>
            </div>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !knobs.personalityMix?.length || (creationMode === 'template' && selectedSegments.length === 0) || (creationMode === 'text' && !textDescription.trim())}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg hover:shadow-xl relative overflow-hidden group"
        >
          {loading && (
            <span className="absolute inset-0 shimmer-bg"></span>
          )}
          <span className="relative flex flex-col items-center justify-center gap-1">
            {loading ? (
              <>
                <div className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  <span>{personaMode === 'single' ? 'Generating Persona...' : 'Generating Personas...'}</span>
                </div>
                <span className="text-xs opacity-90 animate-pulse">{loadingMessage}</span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/>
                  </svg>
                  {personaMode === 'single' ? 'Generate Persona' : 'Generate Panel'}
                </div>
              </>
            )}
          </span>
        </button>
        
        {!knobs.personalityMix?.length && (
          <p className="text-xs text-amber-600">Select at least one personality trait</p>
        )}
        {creationMode === 'template' && selectedSegments.length === 0 && (
          <p className="text-xs text-amber-600">Select at least one segment</p>
        )}
        {creationMode === 'text' && !textDescription.trim() && (
          <p className="text-xs text-amber-600">Enter a persona description or click "Analyze & Extract Attributes" first</p>
        )}

        {generatedPersonas.length > 0 && (
          <button
            onClick={() => setShowSaveModal(true)}
            className="w-full mt-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            {personaMode === 'single' ? 'Save Persona' : 'Save Panel'}
          </button>
        )}
      </div>

      {/* Save Panel Modal */}
      {showSaveModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowSaveModal(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              {personaMode === 'single' ? 'Save Persona' : 'Save Panel'}
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2 text-gray-700">
                {personaMode === 'single' ? 'Persona Name' : 'Panel Name'}
              </label>
              <input
                type="text"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder={personaMode === 'single' ? "e.g., Sarah Chen - Marketing Manager" : "e.g., Tech Early Adopters - Q1 2025"}
                value={panelName}
                onChange={(e) => setPanelName(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSavePanel();
                  } else if (e.key === 'Escape') {
                    setShowSaveModal(false);
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-2">
                {generatedPersonas.length} {generatedPersonas.length === 1 ? 'persona' : 'personas'} will be saved
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSavePanel}
                disabled={saving || !panelName.trim()}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-400 transition-all duration-300"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setPanelName('');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
