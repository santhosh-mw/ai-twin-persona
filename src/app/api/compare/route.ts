import { NextRequest, NextResponse } from 'next/server';
import { generateCompletion } from '@/lib/openai';
import { PanelVerdict } from '@/lib/types';
import { PROMPTS } from '@/lib/prompts';

export async function POST(req: NextRequest) {
  try {
    const { verdictA, verdictB, contentA, contentB } = await req.json();
    
    const acceptanceDelta = verdictB.acceptanceRate - verdictA.acceptanceRate;
    
    // Use centralized prompt
    const analysisPrompt = PROMPTS.compareResults(
      contentA,
      contentB,
      verdictA,
      verdictB,
      acceptanceDelta
    );

    const factorsResponse = await generateCompletion(analysisPrompt);
    let keyFactors: string[] = [];
    
    try {
      keyFactors = JSON.parse(factorsResponse);
    } catch {
      keyFactors = factorsResponse.split('\n').filter(f => f.trim()).slice(0, 5);
    }
    
    return NextResponse.json({
      assetA: verdictA,
      assetB: verdictB,
      deltas: {
        acceptanceDelta,
        keyFactors
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to compare' }, { status: 500 });
  }
}
