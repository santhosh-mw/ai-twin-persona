import { Persona, PersonaKnobs, BehaviorPrior } from './types';
import { personalityTraits } from '@/data/personalities';
import { researchDemographic } from './openai';

// Sample behavior priors from psychology literature
function sampleBehaviorPrior(segment: string, personalityMix: string[]): BehaviorPrior {
  const priors: Record<string, BehaviorPrior> = {
    'eco-millennial': {
      riskTolerance: 0.6,
      conformity: 0.4,
      noveltySeeking: 0.7
    },
    'tech-early-adopter': {
      riskTolerance: 0.9,
      conformity: 0.2,
      noveltySeeking: 0.95
    },
    'budget-conscious-parent': {
      riskTolerance: 0.3,
      conformity: 0.7,
      noveltySeeking: 0.3
    },
    'gen-z-creator': {
      riskTolerance: 0.7,
      conformity: 0.3,
      noveltySeeking: 0.85
    }
  };

  const base = priors[segment] || { riskTolerance: 0.5, conformity: 0.5, noveltySeeking: 0.5 };
  
  // Apply personality modifiers
  let modified = { ...base };
  personalityMix.forEach(personalityId => {
    const trait = personalityTraits.find(t => t.id === personalityId);
    if (trait) {
      modified.riskTolerance += trait.behaviorModifier.riskTolerance;
      modified.conformity += trait.behaviorModifier.conformity;
      modified.noveltySeeking += trait.behaviorModifier.noveltySeeking;
    }
  });
  
  // Add variance (±0.1) and clamp to [0, 1]
  return {
    riskTolerance: Math.max(0, Math.min(1, modified.riskTolerance + (Math.random() - 0.5) * 0.2)),
    conformity: Math.max(0, Math.min(1, modified.conformity + (Math.random() - 0.5) * 0.2)),
    noveltySeeking: Math.max(0, Math.min(1, modified.noveltySeeking + (Math.random() - 0.5) * 0.2))
  };
}

export async function generatePersonas(
  segment: string,
  segmentName: string,
  knobs: PersonaKnobs,
  count: number = 5,
  useWebSearch: boolean = true,
  textDescription?: string
): Promise<Persona[]> {

  // Research demographic insights before generating personas
  let demographicResearch: string | undefined;
  if (useWebSearch) {
    try {
      demographicResearch = await researchDemographic(
        segmentName,
        knobs.ageBand,
        knobs.region,
        knobs.personalityMix,
        useWebSearch
      );
      console.log('[Persona Generation] Demographic research completed');
    } catch (error) {
      console.error('[Persona Generation] Failed to research demographic, continuing without:', error);
    }
  }

  // Generate all personas in parallel with AI (already optimized with Promise.all)
  // Each persona generation is independent and can run concurrently
  const personaPromises = Array.from({ length: count }, async (_, i) => {
    const behavior = sampleBehaviorPrior(segment, knobs.personalityMix);
    
    // Use AI to generate unique persona details
    const { generatePersonaDetails } = await import('./aiPersonaGenerator');
    const aiDetails = await generatePersonaDetails(segmentName, knobs, behavior, i, demographicResearch, textDescription);
    
    return {
      id: `${segment}-${i + 1}`,
      name: `${segmentName} #${i + 1}`,
      fullName: aiDetails.fullName,
      occupation: aiDetails.occupation,
      segment: segmentName,
      knobs,
      behavior,
      background: generateBackground(segmentName, knobs, behavior),
      bio: aiDetails.bio,
      avatar: aiDetails.avatar,
      // Store psychometric data if available
      ...(aiDetails.psychometricProfile && { psychometricProfile: aiDetails.psychometricProfile }),
      ...(aiDetails.behavioralCoefficients && { behavioralCoefficients: aiDetails.behavioralCoefficients }),
      ...(aiDetails.biasMitigation && { biasMitigation: aiDetails.biasMitigation }),
    };
  });
  
  // All persona generations run in parallel - this is already optimized
  const personas = await Promise.all(personaPromises);
  return personas;
}

function generateBackground(segment: string, knobs: PersonaKnobs, behavior: BehaviorPrior): string {
  const traits = [];
  
  if (behavior.riskTolerance > 0.7) traits.push('adventurous');
  else if (behavior.riskTolerance < 0.4) traits.push('cautious');
  
  if (behavior.conformity > 0.7) traits.push('traditional');
  else if (behavior.conformity < 0.4) traits.push('independent-minded');
  
  if (behavior.noveltySeeking > 0.7) traits.push('innovation-focused');
  else if (behavior.noveltySeeking < 0.4) traits.push('prefers proven solutions');
  
  const personalityNames = knobs.personalityMix
    .map(id => personalityTraits.find(t => t.id === id)?.name)
    .filter(Boolean)
    .join(', ');
  
  return `${segment} from ${knobs.region}, age ${knobs.ageBand}. Personality: ${personalityNames}. ${traits.join(', ')}. Primary platforms: ${knobs.platformPreference.join(', ')}.`;
}


