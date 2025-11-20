'use client';

import { PanelVerdict } from '@/lib/types';

interface Props {
  verdict: PanelVerdict;
  content: string;
}

export default function ResultsPanel({ verdict, content }: Props) {
  const getReactionColor = (reaction: string) => {
    switch (reaction) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      case 'confused': return 'text-amber-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-xl border border-blue-100 animate-fade-in-up">
      <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
        <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
          <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
        </svg>
        Panel Verdict
      </h2>
      
      <div className="mb-6 p-4 bg-gray-50 rounded">
        <p className="text-sm text-gray-600 mb-2">Tested Content:</p>
        <p className="italic">"{content}"</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105 animate-fade-in-up">
          <div className="text-4xl font-bold text-blue-600 mb-1">
            {verdict.acceptanceRate.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-700 font-medium">Acceptance Rate</div>
        </div>
        
        <div className="p-5 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl border-2 border-amber-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="text-4xl font-bold text-amber-600 mb-1">
            {verdict.confusionThemes.length}
          </div>
          <div className="text-sm text-gray-700 font-medium">Confusion Themes</div>
        </div>
        
        <div className="p-5 bg-gradient-to-br from-red-50 to-red-100 rounded-xl border-2 border-red-200 hover:shadow-lg transition-all duration-300 transform hover:scale-105 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="text-4xl font-bold text-red-600 mb-1">
            {verdict.riskNotes.length}
          </div>
          <div className="text-sm text-gray-700 font-medium">Risk Notes</div>
        </div>
      </div>

      {verdict.confusionThemes.length > 0 && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Confusion Themes:</h3>
          <ul className="list-disc list-inside space-y-1">
            {verdict.confusionThemes.map((theme, i) => (
              <li key={i} className="text-sm text-gray-700">{theme}</li>
            ))}
          </ul>
        </div>
      )}

      {verdict.riskNotes.length > 0 && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2">Risk Notes:</h3>
          <ul className="list-disc list-inside space-y-1">
            {verdict.riskNotes.map((note, i) => (
              <li key={i} className="text-sm text-gray-700">{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="font-semibold mb-3">Individual Responses:</h3>
        <div className="space-y-3">
          {verdict.responses.map((response, idx) => {
            const persona = verdict.personas?.find(p => p.id === response.personaId);
            return (
              <div 
                key={response.personaId} 
                className="p-4 border-2 border-gray-200 rounded-xl bg-gradient-to-r from-white to-gray-50 hover:shadow-lg transition-all duration-300 hover:scale-102 animate-slide-in-right"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                <div className="flex items-start gap-3 mb-3">
                  {persona && (
                    <div className="text-3xl flex-shrink-0">{persona.avatar}</div>
                  )}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        {persona && (
                          <>
                            <div className="font-semibold text-gray-800">{persona.fullName}</div>
                            <div className="text-xs text-gray-600">{persona.occupation}</div>
                          </>
                        )}
                        {!persona && (
                          <span className="font-semibold text-gray-800">{response.personaName}</span>
                        )}
                      </div>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                        response.reaction === 'positive' ? 'bg-green-100 text-green-700' :
                        response.reaction === 'negative' ? 'bg-red-100 text-red-700' :
                        response.reaction === 'confused' ? 'bg-amber-100 text-amber-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {response.reaction.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-2 leading-relaxed">{response.reasoning}</p>
                {response.concerns.length > 0 && (
                  <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200 mt-2">
                    <span className="font-semibold">⚠️ Concerns:</span> {response.concerns.join(', ')}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
