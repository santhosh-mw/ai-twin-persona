'use client';

import { useState } from 'react';
import { Persona, PersonaKnobs } from '@/lib/types';
import { personalityTraits } from '@/data/personalities';

interface Props {
  persona: Persona;
  onSave: (updatedPersona: Persona) => void;
  onCancel: () => void;
  panelId?: string; // Optional panel ID for saving updates
}

export default function PersonaEditor({ persona, onSave, onCancel, panelId }: Props) {
  const [knobs, setKnobs] = useState<PersonaKnobs>(persona.knobs);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const togglePersonality = (personalityId: string) => {
    const current = knobs.personalityMix || [];
    const updated = current.includes(personalityId)
      ? current.filter(id => id !== personalityId)
      : [...current, personalityId];
    setKnobs({ ...knobs, personalityMix: updated });
  };

  const handleRegenerate = async () => {
    if (!knobs.personalityMix?.length) {
      alert('Please select at least one personality trait');
      return;
    }

    setLoading(true);
    const messages = [
      'Updating persona with new attributes...',
      'Regenerating profile...',
      'Applying behavioral adjustments...',
      'Finalizing updated persona...'
    ];
    
    let messageIndex = 0;
    setLoadingMessage(messages[0]);
    
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
    }, 2000);

    try {
      const res = await fetch('/api/personas/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personaId: persona.id,
          originalPersona: persona,
          knobs: knobs,
          segment: persona.segment
        })
      });

      if (!res.ok) {
        throw new Error('Failed to regenerate persona');
      }

      const data = await res.json();
      onSave(data.persona);
    } catch (error) {
      console.error('Failed to regenerate persona:', error);
      alert('Failed to regenerate persona. Please try again.');
    } finally {
      clearInterval(messageInterval);
      setLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-aqua p-6 rounded-t-2xl text-white sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Edit Persona</h2>
              <p className="text-white text-opacity-90 mt-1">{persona.fullName}</p>
            </div>
            <button
              onClick={onCancel}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Adjust the knobs below to modify this persona. When you click "Regenerate Persona", 
              the AI will create a new persona profile based on your updated settings while maintaining the persona's core identity.
              {!panelId && (
                <span className="block mt-2 text-amber-700">
                  ⚠️ This persona is not saved to a panel. Changes will only be applied locally.
                </span>
              )}
            </p>
          </div>

          {/* Personality Traits */}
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
                      ? 'bg-aqua-50 border-2 border-aqua'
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

          {/* Basic Demographics */}
          <div className="grid grid-cols-2 gap-4">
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

            <div>
              <label className="block text-sm font-medium mb-2">Platform Preferences</label>
              <input
                type="text"
                className="w-full p-2 border rounded"
                placeholder="Comma-separated (e.g., LinkedIn, Twitter)"
                value={knobs.platformPreference.join(', ')}
                onChange={(e) => setKnobs({ 
                  ...knobs, 
                  platformPreference: e.target.value.split(',').map(p => p.trim()).filter(p => p) 
                })}
              />
            </div>
          </div>

          {/* Advanced Demographics */}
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

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <button
              onClick={handleRegenerate}
              disabled={loading || !knobs.personalityMix?.length}
              className="flex-1 bg-aqua text-white py-3 px-4 rounded-lg font-semibold hover:bg-aqua-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  {loadingMessage || 'Regenerating...'}
                </span>
              ) : (
                'Regenerate Persona'
              )}
            </button>
            <button
              onClick={onCancel}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all duration-300"
            >
              Cancel
            </button>
          </div>

          {!knobs.personalityMix?.length && (
            <p className="text-xs text-amber-600">Select at least one personality trait</p>
          )}
        </div>
      </div>
    </div>
  );
}

