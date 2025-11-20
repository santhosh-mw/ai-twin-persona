import { NextRequest, NextResponse } from 'next/server';
import { generateCompletion } from '@/lib/openai';
import { PROMPTS, SYSTEM_PROMPTS } from '@/lib/prompts';
import { PersonaKnobs } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();
    
    if (!description || !description.trim()) {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 });
    }

    // Use AI to analyze the description and extract persona attributes
    const analysisPrompt = `Analyze the following persona description and extract structured attributes. Return ONLY valid JSON.

Persona Description: "${description}"

Extract and return the following attributes in JSON format:
{
  "ageBand": "e.g., '25-35' or '30-40'",
  "region": "e.g., 'Urban coastal', 'Midwest', 'Tech hubs'",
  "priceSensitivity": "low|medium|high",
  "platformPreference": ["array", "of", "platforms"],
  "personalityMix": ["array", "of", "personality", "traits"],
  "incomeLevel": "low|medium|high|very-high",
  "educationLevel": "high-school|some-college|bachelors|masters|phd|professional",
  "locationType": "urban|suburban|rural",
  "techSavviness": "low|medium|high|expert",
  "socialMediaIntensity": "minimal|moderate|high|very-high",
  "familyStatus": "single|couple|family-with-kids|empty-nester|multi-generational",
  "politicalLeaning": "very-liberal|liberal|moderate|conservative|very-conservative|apolitical",
  "industry": "e.g., 'Technology', 'Healthcare', 'Education'",
  "primaryValues": ["array", "of", "values"],
  "segmentName": "A descriptive segment name based on the description",
  "suggestedPersonalityTraits": ["suggested", "traits", "from", "description"]
}

If any attribute cannot be determined from the description, use reasonable defaults:
- ageBand: "30-40"
- region: "Urban"
- priceSensitivity: "medium"
- platformPreference: ["Instagram", "LinkedIn"]
- personalityMix: ["analytical"]
- incomeLevel: "medium"
- educationLevel: "bachelors"
- locationType: "urban"
- techSavviness: "medium"
- socialMediaIntensity: "moderate"
- familyStatus: "single"
- politicalLeaning: "moderate"
- industry: ""
- primaryValues: []
- segmentName: "Custom Persona"
- suggestedPersonalityTraits: ["analytical"]`;

    const systemPrompt = 'You are a persona analyst. Extract structured demographic and psychographic attributes from natural language persona descriptions. Return only valid JSON.';

    const response = await generateCompletion(analysisPrompt, systemPrompt);
    
    try {
      // Parse the response
      let cleaned = response.trim();
      cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      const parsed = JSON.parse(cleaned);
      
      // Validate and structure the response
      const extractedKnobs: PersonaKnobs = {
        ageBand: parsed.ageBand || '30-40',
        region: parsed.region || 'Urban',
        priceSensitivity: parsed.priceSensitivity || 'medium',
        platformPreference: Array.isArray(parsed.platformPreference) ? parsed.platformPreference : ['Instagram', 'LinkedIn'],
        personalityMix: Array.isArray(parsed.personalityMix) ? parsed.personalityMix : ['analytical'],
        incomeLevel: parsed.incomeLevel,
        educationLevel: parsed.educationLevel,
        locationType: parsed.locationType,
        techSavviness: parsed.techSavviness,
        socialMediaIntensity: parsed.socialMediaIntensity,
        familyStatus: parsed.familyStatus,
        politicalLeaning: parsed.politicalLeaning,
        industry: parsed.industry || '',
        primaryValues: Array.isArray(parsed.primaryValues) ? parsed.primaryValues : []
      };

      return NextResponse.json({
        knobs: extractedKnobs,
        segmentName: parsed.segmentName || 'Custom Persona',
        suggestedPersonalityTraits: Array.isArray(parsed.suggestedPersonalityTraits) ? parsed.suggestedPersonalityTraits : []
      });
    } catch (error) {
      console.error('Failed to parse persona analysis:', error, response);
      return NextResponse.json({ 
        error: 'Failed to analyze persona description',
        rawResponse: response 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Persona analysis error:', error);
    return NextResponse.json({ error: 'Failed to analyze persona' }, { status: 500 });
  }
}

