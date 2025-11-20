export interface PersonaKnobs {
  ageBand: string;
  region: string;
  priceSensitivity: 'low' | 'medium' | 'high';
  platformPreference: string[];
  personalityMix: string[]; // e.g., ["analytical", "creative", "skeptical"]
  
  // Additional demographic knobs
  incomeLevel?: 'low' | 'medium' | 'high' | 'very-high';
  educationLevel?: 'high-school' | 'some-college' | 'bachelors' | 'masters' | 'phd' | 'professional';
  locationType?: 'urban' | 'suburban' | 'rural';
  techSavviness?: 'low' | 'medium' | 'high' | 'expert';
  socialMediaIntensity?: 'minimal' | 'moderate' | 'high' | 'very-high';
  familyStatus?: 'single' | 'couple' | 'family-with-kids' | 'empty-nester' | 'multi-generational';
  politicalLeaning?: 'very-liberal' | 'liberal' | 'moderate' | 'conservative' | 'very-conservative' | 'apolitical';
  industry?: string; // e.g., "Technology", "Healthcare", "Education"
  primaryValues?: string[]; // e.g., ["sustainability", "innovation", "family"]
}

export interface BehaviorPrior {
  riskTolerance: number; // 0-1
  conformity: number; // 0-1
  noveltySeeking: number; // 0-1
}

export interface Persona {
  id: string;
  name: string;
  segment: string;
  knobs: PersonaKnobs;
  behavior: BehaviorPrior;
  background: string;

  avatar: string; // Avatar URL or emoji
  fullName: string; // Meaningful human name
  occupation: string;
  bio: string; // Detailed bio
  
  // Enhanced psychometric data (optional, added by AI generation)
  psychometricProfile?: {
    O: number; // Openness to Experience
    C: number; // Conscientiousness
    E: number; // Extraversion
    A: number; // Agreeableness
    N: number; // Neuroticism
    VALS_Segment: string; // VALS classification
  };
  behavioralCoefficients?: {
    RT: number; // Risk Tolerance
    CMF: number; // Conformity
    NS: number; // Novelty Seeking
  };
  biasMitigation?: string;
}

export interface SocialMediaComment {
  platform: 'twitter' | 'linkedin' | 'facebook' | 'reddit' | 'instagram';
  comment: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface PersonaResponse {
  personaId: string;
  personaName: string;
  reaction: 'positive' | 'neutral' | 'negative' | 'confused';
  reasoning: string;
  predictedMisreads: string[];
  concerns: string[];
  predictedAction?: 'purchase' | 'ignore' | 'share_skepticism' | 'further_research';
  socialMediaComments?: SocialMediaComment[];
}

export interface SimilarPostReaction {
  platform: 'twitter' | 'linkedin' | 'facebook' | 'reddit' | 'instagram';
  comment: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  source?: string;
}

export interface PanelVerdict {
  acceptanceRate: number;
  confusionThemes: string[];
  riskNotes: string[];
  responses: PersonaResponse[];
  personas?: Persona[]; // Include personas for display
  similarPostReactions?: SimilarPostReaction[]; // Real reactions from web research
}

export interface ComparisonResult {
  assetA: PanelVerdict;
  assetB: PanelVerdict;
  deltas: {
    acceptanceDelta: number;
    keyFactors: string[];
  };
}
