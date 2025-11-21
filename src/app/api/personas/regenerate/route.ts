import { NextRequest, NextResponse } from 'next/server';
import { Persona, PersonaKnobs } from '@/lib/types';
import { generatePersonas } from '@/lib/personas';

export async function POST(req: NextRequest) {
  try {
    const { personaId, originalPersona, knobs, segment } = await req.json();
    
    if (!originalPersona || !knobs || !segment) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate a single persona with the updated knobs
    const personas = await generatePersonas(
      segment,
      originalPersona.segment || segment,
      knobs as PersonaKnobs,
      1, // Generate only one persona
      true, // Use web search
      undefined // No text description for regeneration
    );

    if (personas.length === 0) {
      return NextResponse.json({ error: 'Failed to generate persona' }, { status: 500 });
    }

    // Preserve the original persona ID and name to maintain continuity
    const updatedPersona: Persona = {
      ...personas[0],
      id: originalPersona.id, // Keep the same ID
      name: originalPersona.name, // Keep the same name
    };

    return NextResponse.json({ persona: updatedPersona });
  } catch (error) {
    console.error('Persona regeneration error:', error);
    return NextResponse.json({ error: 'Failed to regenerate persona' }, { status: 500 });
  }
}

