'use client';

import { Persona } from '@/lib/types';
import { personalityTraits } from '@/data/personalities';

interface Props {
  persona: Persona;
  onClose: () => void;
}

export default function PersonaDetailModal({ persona, onClose }: Props) {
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
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-t-2xl text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="text-6xl bg-white bg-opacity-20 rounded-full p-4">
              {persona.avatar}
            </div>
            <div>
              <h2 className="text-3xl font-bold">{persona.fullName}</h2>
              <p className="text-blue-100 text-lg">{persona.occupation}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Bio */}
          <div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">About</h3>
            <p className="text-gray-700 leading-relaxed">{persona.bio}</p>
          </div>

          {/* Personality Traits */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Personality Traits</h3>
            <div className="flex flex-wrap gap-2">
              {persona.knobs.personalityMix.map(traitId => {
                const trait = personalityTraits.find(t => t.id === traitId);
                return trait ? (
                  <span 
                    key={traitId}
                    className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 rounded-full text-sm font-medium border border-blue-200"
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
                  <span className="text-sm text-gray-600">{(persona.behavior.riskTolerance * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${persona.behavior.riskTolerance * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Conformity</span>
                  <span className="text-sm text-gray-600">{(persona.behavior.conformity * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${persona.behavior.conformity * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">Novelty Seeking</span>
                  <span className="text-sm text-gray-600">{(persona.behavior.noveltySeeking * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-pink-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${persona.behavior.noveltySeeking * 100}%` }}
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
                <div className="font-semibold text-gray-800">{persona.knobs.ageBand}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Region</div>
                <div className="font-semibold text-gray-800">{persona.knobs.region}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Price Sensitivity</div>
                <div className="font-semibold text-gray-800 capitalize">{persona.knobs.priceSensitivity}</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Segment</div>
                <div className="font-semibold text-gray-800">{persona.segment}</div>
              </div>
            </div>
          </div>

          {/* Platform Preferences */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Platform Preferences</h3>
            <div className="flex flex-wrap gap-2">
              {persona.knobs.platformPreference.map(platform => (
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
