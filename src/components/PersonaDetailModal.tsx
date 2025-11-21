'use client';

import { useState } from 'react';
import { Persona } from '@/lib/types';
import { personalityTraits } from '@/data/personalities';
import PersonaEditor from './PersonaEditor';

interface Props {
  persona: Persona;
  onClose: () => void;
  panelId?: string; // Optional panel ID for updating
  onPersonaUpdated?: (updatedPersona: Persona) => void; // Callback when persona is updated
}

export default function PersonaDetailModal({ persona, onClose, panelId, onPersonaUpdated }: Props) {
  const [showEditor, setShowEditor] = useState(false);
  const [currentPersona, setCurrentPersona] = useState(persona);

  const handleSave = async (updatedPersona: Persona) => {
    setCurrentPersona(updatedPersona);
    
    // If panelId is provided, update the persona in the database
    if (panelId) {
      try {
        const res = await fetch('/api/personas/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            panelId: panelId,
            personaId: updatedPersona.id,
            updatedPersona: updatedPersona
          })
        });

        if (!res.ok) {
          throw new Error('Failed to update persona');
        }

        // Call the callback if provided
        if (onPersonaUpdated) {
          onPersonaUpdated(updatedPersona);
        }

        alert('Persona updated successfully!');
        setShowEditor(false);
      } catch (error) {
        console.error('Failed to update persona:', error);
        alert('Failed to save persona update. Please try again.');
      }
    } else {
      // Just update locally if no panelId
      if (onPersonaUpdated) {
        onPersonaUpdated(updatedPersona);
      }
      setShowEditor(false);
    }
  };

  if (showEditor) {
    return (
      <PersonaEditor
        persona={currentPersona}
        onSave={handleSave}
        onCancel={() => setShowEditor(false)}
        panelId={panelId}
      />
    );
  }
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in-up"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-aqua p-6 rounded-t-2xl text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="flex items-center justify-between pr-12">
            <div className="flex items-center gap-4">
              <div className="text-6xl bg-white bg-opacity-20 rounded-full p-4">
                {currentPersona.avatar}
              </div>
              <div>
                <h2 className="text-3xl font-bold">{currentPersona.fullName}</h2>
                <p className="text-white text-opacity-90 text-lg">{currentPersona.occupation}</p>
              </div>
            </div>

            <button
              onClick={() => setShowEditor(true)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Bio */}
          <div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">About</h3>
            <p className="text-gray-700 leading-relaxed">{currentPersona.bio}</p>
          </div>

          {/* Personality Traits */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Personality Traits</h3>
            <div className="flex flex-wrap gap-2">
              {currentPersona.knobs.personalityMix.map(traitId => {
                const trait = personalityTraits.find(t => t.id === traitId);
                return trait ? (
                  <span 
                    key={traitId}
                    className="px-3 py-1 bg-aqua-50 text-aqua-800 rounded-full text-sm font-medium border border-aqua-200"
                  >
                    {trait.name}
                  </span>
                ) : null;
              })}
            </div>
          </div>

          {/* Behavioral Profile */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Behavioral Profile</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Risk Tolerance</span>
                  <span className="text-sm text-gray-600">{(currentPersona.behavior.riskTolerance * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-aqua h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentPersona.behavior.riskTolerance * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Conformity</span>
                  <span className="text-sm text-gray-600">{(currentPersona.behavior.conformity * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentPersona.behavior.conformity * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Novelty Seeking</span>
                  <span className="text-sm text-gray-600">{(currentPersona.behavior.noveltySeeking * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentPersona.behavior.noveltySeeking * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Demographics */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Demographics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Age Range</div>
                <div className="font-semibold text-gray-800">{currentPersona.knobs.ageBand}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Region</div>
                <div className="font-semibold text-gray-800">{currentPersona.knobs.region}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Price Sensitivity</div>
                <div className="font-semibold text-gray-800 capitalize">{currentPersona.knobs.priceSensitivity}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Segment</div>
                <div className="font-semibold text-gray-800">{currentPersona.segment}</div>
              </div>
            </div>
          </div>

          {/* Platform Preferences */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Platform Preferences</h3>
            <div className="flex flex-wrap gap-2">
              {currentPersona.knobs.platformPreference.map(platform => (
                <span 
                  key={platform}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
