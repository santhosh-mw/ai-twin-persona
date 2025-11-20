import { generateCompletion } from './openai';

/**
 * Configuration for batch processing
 */
interface BatchConfig {
  maxConcurrency?: number; // Maximum concurrent requests (default: 5)
  delayBetweenBatches?: number; // Delay in ms between batches (default: 100)
}

/**
 * Batch process multiple OpenAI completion requests with rate limiting
 * This helps avoid hitting API rate limits while maximizing throughput
 */
export async function batchCompletions<T>(
  requests: Array<{
    prompt: string;
    systemPrompt?: string;
    useWebSearch?: boolean;
    metadata?: T; // Optional metadata to track which request this is
  }>,
  config: BatchConfig = {}
): Promise<Array<{ result: string; metadata?: T; error?: Error }>> {
  const {
    maxConcurrency = 5,
    delayBetweenBatches = 100,
  } = config;

  const results: Array<{ result: string; metadata?: T; error?: Error }> = [];
  
  // Process in batches to respect rate limits
  for (let i = 0; i < requests.length; i += maxConcurrency) {
    const batch = requests.slice(i, i + maxConcurrency);
    
    const batchPromises = batch.map(async (req) => {
      try {
        const result = await generateCompletion(
          req.prompt,
          req.systemPrompt,
          req.useWebSearch || false
        );
        return { result, metadata: req.metadata };
      } catch (error) {
        console.error('Batch completion error:', error);
        return {
          result: '',
          metadata: req.metadata,
          error: error instanceof Error ? error : new Error(String(error)),
        };
      }
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // Add delay between batches to avoid rate limits (except for last batch)
    if (i + maxConcurrency < requests.length) {
      await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
    }
  }

  return results;
}

/**
 * Process persona generation requests in parallel with batching
 * This is optimized for generating multiple personas at once
 */
export async function batchPersonaDetails(
  requests: Array<{
    segment: string;
    knobs: any;
    behavior: any;
    index: number;
    demographicResearch?: string;
  }>
): Promise<Array<{
  fullName: string;
  occupation: string;
  bio: string;
  avatar: string;
  index: number;
}>> {
  const { generatePersonaDetails } = await import('./aiPersonaGenerator');
  
  // Process all persona generations in parallel with batching
  const personaPromises = requests.map(async (req, idx) => {
    try {
      const details = await generatePersonaDetails(
        req.segment,
        req.knobs,
        req.behavior,
        req.index,
        req.demographicResearch
      );
      return { ...details, index: req.index };
    } catch (error) {
      console.error(`Failed to generate persona ${req.index}:`, error);
      // Return fallback persona
      return {
        fullName: `${req.segment} Person ${req.index + 1}`,
        occupation: 'Professional',
        bio: `A person from ${req.knobs.region} with ${req.knobs.personalityMix?.join(', ') || 'mixed'} personality traits.`,
        avatar: ['👨‍💼', '👩‍💻', '👨‍🎨', '👩‍🔬', '👨‍🏫'][req.index % 5],
        index: req.index,
      };
    }
  });

  return Promise.all(personaPromises);
}

