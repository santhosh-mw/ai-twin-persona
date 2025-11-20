'use client';

import { useState } from 'react';
import { PanelVerdict, SocialMediaComment, SimilarPostReaction } from '@/lib/types';

interface Props {
  verdict: PanelVerdict;
  content: string;
}

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  comment: SocialMediaComment | SimilarPostReaction | null;
  personaName?: string;
  personaAvatar?: string;
  isRealReaction?: boolean;
  source?: string;
}

function CommentModal({ isOpen, onClose, comment, personaName, personaAvatar, isRealReaction, source }: CommentModalProps) {
  if (!isOpen || !comment) return null;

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
        <div className={`p-6 rounded-t-2xl text-white ${
          comment.sentiment === 'positive' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
          comment.sentiment === 'negative' ? 'bg-gradient-to-r from-red-500 to-rose-600' :
          'bg-gradient-to-r from-gray-500 to-gray-600'
        } relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="flex items-center gap-4">
            <div className="text-5xl">
              {getPlatformIcon(comment.platform, 'w-12 h-12')}
            </div>
            <div>
              <h2 className="text-2xl font-bold capitalize">{comment.platform}</h2>
              <p className="text-white/90 text-sm">
                {isRealReaction ? 'Real Reaction from Web Research' : `Comment from ${personaName || 'Persona'}`}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {!isRealReaction && personaName && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              {personaAvatar && <div className="text-3xl">{personaAvatar}</div>}
              <div>
                <p className="font-semibold text-gray-800">{personaName}</p>
                <p className="text-xs text-gray-600">Persona Comment</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-gray-800 leading-relaxed">{comment.comment}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sentiment</label>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                comment.sentiment === 'positive' ? 'bg-green-100 text-green-700' :
                comment.sentiment === 'negative' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {comment.sentiment.charAt(0).toUpperCase() + comment.sentiment.slice(1)}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
              <div className="flex items-center gap-2">
                {getPlatformIcon(comment.platform)}
                <span className="text-sm text-gray-700 capitalize">{comment.platform}</span>
              </div>
            </div>
          </div>

          {isRealReaction && source && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Source</label>
              <p className="text-sm text-gray-600 italic">{source}</p>
            </div>
          )}

          {isRealReaction && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800">
                <strong>Note:</strong> This is a real reaction found through web research of similar posts and announcements.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPanel({ verdict, content }: Props) {
  const [selectedComment, setSelectedComment] = useState<SocialMediaComment | SimilarPostReaction | null>(null);
  const [selectedPersonaName, setSelectedPersonaName] = useState<string | undefined>();
  const [selectedPersonaAvatar, setSelectedPersonaAvatar] = useState<string | undefined>();
  const [isRealReaction, setIsRealReaction] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const getReactionColor = (reaction: string) => {
    switch (reaction) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      case 'confused': return 'text-amber-600';
      default: return 'text-gray-600';
    }
  };

  const openCommentModal = (
    comment: SocialMediaComment | SimilarPostReaction,
    personaName?: string,
    personaAvatar?: string,
    realReaction: boolean = false,
    source?: string
  ) => {
    setSelectedComment(comment);
    setSelectedPersonaName(personaName);
    setSelectedPersonaAvatar(personaAvatar);
    setIsRealReaction(realReaction);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedComment(null);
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
                {response.socialMediaComments && response.socialMediaComments.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-600 mb-2">Sample Social Media Comments:</p>
                    <div className="flex flex-wrap gap-2">
                      {response.socialMediaComments.map((comment, commentIdx) => (
                        <button
                          key={commentIdx}
                          onClick={() => openCommentModal(
                            comment,
                            persona?.fullName || response.personaName,
                            persona?.avatar
                          )}
                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-all text-left group cursor-pointer hover:shadow-md"
                          title={`Click to view ${comment.platform} comment details`}
                        >
                          {getPlatformIcon(comment.platform)}
                          <span className="text-xs text-gray-700 group-hover:text-gray-900 max-w-xs truncate">
                            {comment.comment}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Similar Post Reactions from Web Research */}
      {verdict.similarPostReactions && verdict.similarPostReactions.length > 0 && (
        <div className="mt-6 pt-6 border-t-2 border-gray-300">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Real Reactions to Similar Posts
          </h3>
          <p className="text-xs text-gray-600 mb-4">Based on web research of similar announcements and posts</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {verdict.similarPostReactions.map((reaction, idx) => (
              <div
                key={idx}
                onClick={() => openCommentModal(reaction, undefined, undefined, true, reaction.source)}
                className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 hover:shadow-md transition-all cursor-pointer hover:scale-[1.02]"
              >
                <div className="flex-shrink-0 mt-1">
                  {getPlatformIcon(reaction.platform)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-700 capitalize">{reaction.platform}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      reaction.sentiment === 'positive' ? 'bg-green-100 text-green-700' :
                      reaction.sentiment === 'negative' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {reaction.sentiment}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 line-clamp-2">{reaction.comment}</p>
                  {reaction.source && (
                    <p className="text-xs text-gray-500 mt-1 italic">{reaction.source}</p>
                  )}
                  <p className="text-xs text-blue-600 mt-2 font-medium">Click to view details →</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comment Modal */}
      <CommentModal
        isOpen={isModalOpen}
        onClose={closeModal}
        comment={selectedComment}
        personaName={selectedPersonaName}
        personaAvatar={selectedPersonaAvatar}
        isRealReaction={isRealReaction}
        source={selectedComment && 'source' in selectedComment ? selectedComment.source : undefined}
      />
    </div>
  );
}

function getPlatformIcon(platform: string, sizeClass: string = "w-5 h-5 flex-shrink-0") {
  const platformLower = platform.toLowerCase();
  
  switch (platformLower) {
    case 'twitter':
      return (
        <div className="text-blue-400">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
          </svg>
        </div>
      );
    case 'linkedin':
      return (
        <div className="text-blue-600">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
        </div>
      );
    case 'facebook':
      return (
        <div className="text-blue-700">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        </div>
      );
    case 'reddit':
      return (
        <div className="text-orange-500">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
          </svg>
        </div>
      );
    case 'instagram':
      return (
        <div className="text-pink-600">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
        </div>
      );
    default:
      return (
        <div className="text-gray-500">
          <svg className={sizeClass} fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
      );
  }
}
