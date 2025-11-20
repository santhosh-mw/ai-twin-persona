import { NextRequest, NextResponse } from 'next/server';
import { generateCompletion, researchSocialSentiment, researchSimilarPosts } from '@/lib/openai';
import { getCollection } from '@/lib/mongodb';
import { Persona, PersonaResponse, PanelVerdict, SimilarPostReaction } from '@/lib/types';
import { PROMPTS, SYSTEM_PROMPTS } from '@/lib/prompts';

export async function POST(req: NextRequest) {
  try {
    const { content, personas, saveResult = true, useWebSearch = true } = await req.json();
    
    if (!personas || !Array.isArray(personas) || personas.length === 0) {
      return NextResponse.json({ error: 'Personas array is required' }, { status: 400 });
    }
    
    // Gather social sentiment research once before testing personas (if enabled)
    const socialSentiment = useWebSearch ? await gatherSocialSentiment(content) : '';
    
    // Research similar posts and reactions from web (if enabled)
    let similarPostReactions: SimilarPostReaction[] = [];
    if (useWebSearch) {
      try {
        const similarPostsData = await researchSimilarPosts(content);
        try {
          const parsed = JSON.parse(similarPostsData);
          if (Array.isArray(parsed)) {
            similarPostReactions = parsed;
          }
        } catch (e) {
          console.error('Failed to parse similar posts data:', e);
        }
      } catch (error) {
        console.error('Failed to research similar posts:', error);
      }
    }
    
    // Test all personas in parallel - rate limiting in generateCompletion() manages API limits
    // Works for both single persona and panel testing
    const responses: PersonaResponse[] = await Promise.all(
      personas.map((persona: Persona) => testPersona(content, persona, socialSentiment))
    );
    
    const verdict = calculateVerdict(responses, personas, similarPostReactions);
    
    // Save result to MongoDB
    if (saveResult) {
      try {
        console.log('Attempting to save result to MongoDB...');
        const collection = await getCollection('results');
        const result = {
          content,
          verdict,
          personaCount: personas.length,
          isSinglePersonaTest: personas.length === 1,
          createdAt: new Date()
        };
        console.log('Inserting document:', { content: content.substring(0, 50), hasVerdict: !!verdict, personaCount: personas.length });
        const insertResult = await collection.insertOne(result);
        console.log('Successfully saved to MongoDB with ID:', insertResult.insertedId);
        return NextResponse.json({ verdict, resultId: insertResult.insertedId });
      } catch (dbError: any) {
        console.error('Failed to save to DB, returning verdict anyway:', dbError);
        console.error('Error details:', dbError.message, dbError.stack);
      }
    }
    
    return NextResponse.json({ verdict });
  } catch (error) {
    console.error('Test error:', error);
    return NextResponse.json({ error: 'Failed to test content' }, { status: 500 });
  }
}

async function gatherSocialSentiment(content: string): Promise<string> {
  try {
    // Extract a topic/headline from the content for sentiment research
    const topic = content.length > 100 ? content.substring(0, 100) + '...' : content;
    const sentiment = await researchSocialSentiment(content, topic);
    return sentiment;
  } catch (error) {
    console.error('[Social Sentiment] Failed to gather sentiment, continuing without it:', error);
    return '';
  }
}

async function testPersona(content: string, persona: Persona, socialSentiment?: string): Promise<PersonaResponse> {
  // Use centralized prompts - extract OCEAN and VALS from persona if available
  const oceanProfile = (persona as any).psychometricProfile ? {
    O: (persona as any).psychometricProfile.O,
    C: (persona as any).psychometricProfile.C,
    E: (persona as any).psychometricProfile.E,
    A: (persona as any).psychometricProfile.A,
    N: (persona as any).psychometricProfile.N,
  } : undefined;
  
  const valsSegment = (persona as any).psychometricProfile?.VALS_Segment;

  const systemPrompt = SYSTEM_PROMPTS.PERSONA_SIMULATION(
    {
      background: persona.background,
      riskTolerance: persona.behavior.riskTolerance,
      conformity: persona.behavior.conformity,
      noveltySeeking: persona.behavior.noveltySeeking,
      priceSensitivity: persona.knobs.priceSensitivity,
      oceanProfile,
      valsSegment,
    },
    socialSentiment
  );

  const prompt = PROMPTS.testPersonaReaction(content);

  const response = await generateCompletion(prompt, systemPrompt);
  
  try {
    // Handle XML-wrapped JSON response with thinking tags
    let cleaned = response.trim();
    
    // Extract JSON from <response> tags if present
    const responseMatch = cleaned.match(/<response>([\s\S]*?)<\/response>/);
    if (responseMatch) {
      cleaned = responseMatch[1].trim();
    }
    
    // Remove code block markers
    cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    const parsed = JSON.parse(cleaned);
    
    return {
      personaId: persona.id,
      personaName: persona.name,
      reaction: parsed.reaction || 'neutral',
      reasoning: parsed.reasoning || '',
      predictedMisreads: parsed.predictedMisreads || [],
      concerns: parsed.concerns || [],
      predictedAction: parsed.predictedAction || 'ignore',
      socialMediaComments: parsed.socialMediaComments || [],
    };
  } catch (error) {
    console.error('Failed to parse persona response:', error, response);
    return {
      personaId: persona.id,
      personaName: persona.name,
      reaction: 'neutral',
      reasoning: response.substring(0, 200),
      predictedMisreads: [],
      concerns: []
    };
  }
}

function calculateVerdict(responses: PersonaResponse[], personas: Persona[], similarPostReactions: SimilarPostReaction[] = []): PanelVerdict {
  const positive = responses.filter(r => r.reaction === 'positive').length;
  const acceptanceRate = (positive / responses.length) * 100;
  
  const allMisreads = responses.flatMap(r => r.predictedMisreads);
  const allConcerns = responses.flatMap(r => r.concerns);
  
  const confusionThemes = [...new Set(allMisreads)].slice(0, 5);
  const riskNotes = [...new Set(allConcerns)].slice(0, 5);
  
  return {
    acceptanceRate,
    confusionThemes,
    riskNotes,
    responses,
    personas,
    similarPostReactions
  };
}
