import OpenAI from 'openai';
import { PROMPTS, SYSTEM_PROMPTS } from './prompts';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Rate limiting: Track request timestamps to prevent overwhelming the API
const requestQueue: number[] = [];
const MAX_REQUESTS_PER_MINUTE = 50; // Adjust based on your API tier
const REQUEST_WINDOW_MS = 60000; // 1 minute

/**
 * Wait if we're approaching rate limits
 */
async function rateLimitCheck() {
  const now = Date.now();
  
  // Remove requests older than 1 minute
  while (requestQueue.length > 0 && requestQueue[0] < now - REQUEST_WINDOW_MS) {
    requestQueue.shift();
  }
  
  // If we're at the limit, wait until we can make another request
  if (requestQueue.length >= MAX_REQUESTS_PER_MINUTE) {
    const oldestRequest = requestQueue[0];
    const waitTime = REQUEST_WINDOW_MS - (now - oldestRequest) + 100; // Add 100ms buffer
    if (waitTime > 0) {
      console.log(`Rate limit: waiting ${waitTime}ms before next request`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      // Clean up again after waiting
      while (requestQueue.length > 0 && requestQueue[0] < now - REQUEST_WINDOW_MS) {
        requestQueue.shift();
      }
    }
  }
  
  // Record this request
  requestQueue.push(Date.now());
}

/**
 * Generate a single completion with rate limiting
 * For batch processing, use batchCompletions from './openaiBatch'
 */
export async function generateCompletion(prompt: string, systemPrompt?: string, useWebSearch: boolean = false) {
  // Check rate limits before making request
  await rateLimitCheck();
  
  // Build the input string with system prompt if provided
  const input = systemPrompt 
    ? `System: ${systemPrompt}\n\nUser: ${prompt}`
    : prompt;

  try {
    const response = await openai.responses.create({
      model: 'gpt-5',
      tools: useWebSearch ? [{ type: "web_search" }] : [],
      input,
    });
    
    return response.output_text || '';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
}

export async function researchDemographic(segment: string, ageBand: string, region: string, personalities: string[], useWebSearch: boolean = true) {
  // Use web search by default for current insights
  if (useWebSearch) {
    return researchDemographicWithWeb(segment, ageBand, region, personalities);
  }
  
  // Fallback to non-web search
  const prompt = PROMPTS.researchDemographic(segment, ageBand, region, personalities);
  const systemPrompt = SYSTEM_PROMPTS.DEMOGRAPHIC_RESEARCH;

  return generateCompletion(prompt, systemPrompt);
}

export async function researchDemographicWithWeb(
  segment: string, 
  ageBand: string, 
  region: string, 
  personalities: string[]
): Promise<string> {
  console.log('[Web Search] Researching demographic:', { segment, ageBand, region, personalities });
  
  try {
    const prompt = PROMPTS.researchDemographicWithWeb(segment, ageBand, region, personalities);
    const systemPrompt = SYSTEM_PROMPTS.DEMOGRAPHIC_RESEARCH_WEB;
    
    const result = await generateCompletion(prompt, systemPrompt, true);
    
    console.log('[Web Search] Demographic research completed, result length:', result.length);
    
    return result;
  } catch (error) {
    console.error('[Web Search] Demographic research failed, falling back to non-web search:', error);
    // Fallback to non-web search
    return researchDemographic(segment, ageBand, region, personalities);
  }
}

export async function researchSocialSentiment(
  newsContent: string,
  topic: string
): Promise<string> {
  console.log('[Web Search] Researching social sentiment for topic:', topic);
  
  try {
    const prompt = PROMPTS.researchSocialSentiment(topic);
    const systemPrompt = SYSTEM_PROMPTS.SOCIAL_SENTIMENT;
    
    const result = await generateCompletion(prompt, systemPrompt, true);
    
    console.log('[Web Search] Social sentiment research completed, result length:', result.length);
    
    return result;
  } catch (error) {
    console.error('[Web Search] Social sentiment research failed:', error);
    // Return empty string as fallback - caller should handle gracefully
    return '';
  }
}

export async function researchSimilarPosts(content: string): Promise<string> {
  console.log('[Web Search] Researching similar posts and reactions');
  
  try {
    // Extract key topics/keywords from content
    const topic = content.length > 150 ? content.substring(0, 150) + '...' : content;
    
    const prompt = `Search for similar posts, announcements, or press releases related to: "${topic}"

Find real social media reactions and comments from platforms like Twitter, LinkedIn, Facebook, Reddit, and Instagram.

**REQUIRED OUTPUT:**
Return a JSON array of actual reactions/comments found, with this structure:
[
  {
    "platform": "twitter|linkedin|facebook|reddit|instagram",
    "comment": "The actual comment text found",
    "sentiment": "positive|neutral|negative",
    "source": "Brief context about where this was found (optional)"
  }
]

Include 5-10 diverse reactions showing different perspectives. Focus on real, authentic comments that people have made about similar topics.`;

    const systemPrompt = 'You are a social media research analyst. Find real, authentic social media reactions to similar posts and announcements. Return only valid JSON array.';
    
    const result = await generateCompletion(prompt, systemPrompt, true);
    
    console.log('[Web Search] Similar posts research completed');
    
    return result;
  } catch (error) {
    console.error('[Web Search] Similar posts research failed:', error);
    return '[]';
  }
}
