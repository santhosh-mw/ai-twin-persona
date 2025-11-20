import { generateCompletion } from './openai';
import { PersonaKnobs, BehaviorPrior } from './types';
import { PROMPTS, SYSTEM_PROMPTS } from './prompts';

interface AIPersonaDetails {
  fullName: string;
  occupation: string;
  bio: string;
  avatar: string;
  psychometricProfile?: {
    O: number;
    C: number;
    E: number;
    A: number;
    N: number;
    VALS_Segment: string;
  };
  behavioralCoefficients?: {
    RT: number;
    CMF: number;
    NS: number;
  };
  biasMitigation?: string;
}

export async function generatePersonaDetails(
  segment: string,
  knobs: PersonaKnobs,
  behavior: BehaviorPrior,
  index: number,
  demographicResearch?: string,
  textDescription?: string
): Promise<AIPersonaDetails> {
  // Use centralized prompts
  const prompt = PROMPTS.generatePersonaDetails(segment, knobs, behavior, index, demographicResearch, textDescription);
  const systemPrompt = SYSTEM_PROMPTS.PERSONA_GENERATION;

  const response = await generateCompletion(prompt, systemPrompt);

  try {
    // Try to parse the response - handle both JSON and XML-wrapped JSON
    let cleaned = response.trim();
    
    // Extract JSON from XML tags if present
    const xmlMatch = cleaned.match(/<response>([\s\S]*?)<\/response>/);
    if (xmlMatch) {
      cleaned = xmlMatch[1].trim();
    }
    
    // Remove code block markers
    cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    const parsed = JSON.parse(cleaned);
    
    return {
      fullName: parsed.fullName || `Person ${index + 1}`,
      occupation: parsed.occupation || 'Professional',
      bio: parsed.bio || 'A unique individual.',
      avatar: parsed.avatar || '👤',
      psychometricProfile: parsed.psychometricProfile,
      behavioralCoefficients: parsed.behavioralCoefficients,
      biasMitigation: parsed.biasMitigation
    };
  } catch (error) {
    console.error('Failed to parse AI persona:', error, response);
    const personalityTraits = knobs.personalityMix.join(', ');
    // Fallback to basic generation
    return {
      fullName: `${segment} Person ${index + 1}`,
      occupation: 'Professional',
      bio: `A ${knobs.ageBand} year old from ${knobs.region} with ${personalityTraits} personality traits.`,
      avatar: ['👨‍💼', '👩‍💻', '👨‍🎨', '👩‍🔬', '👨‍🏫'][index % 5]
    };
  }
}
