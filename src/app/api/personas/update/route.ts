import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { Persona } from '@/lib/types';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  try {
    const { panelId, personaId, updatedPersona } = await req.json();
    
    if (!panelId || !personaId || !updatedPersona) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const collection = await getCollection('panels');
    
    // Convert panelId to ObjectId if it's a string
    const panelObjectId = typeof panelId === 'string' ? new ObjectId(panelId) : panelId;
    
    // Find the panel
    const panel = await collection.findOne({ _id: panelObjectId });
    if (!panel) {
      return NextResponse.json({ error: 'Panel not found' }, { status: 404 });
    }

    // Update the persona in the personas array
    const personas = panel.personas || [];
    const personaIndex = personas.findIndex((p: Persona) => p.id === personaId);
    
    if (personaIndex === -1) {
      return NextResponse.json({ error: 'Persona not found in panel' }, { status: 404 });
    }

    // Replace the persona at the found index
    personas[personaIndex] = updatedPersona;

    // Update the panel in the database
    await collection.updateOne(
      { _id: panelObjectId },
      { 
        $set: { 
          personas: personas,
          updatedAt: new Date()
        } 
      }
    );

    return NextResponse.json({ 
      success: true, 
      persona: updatedPersona,
      panel: { ...panel, personas, updatedAt: new Date() }
    });
  } catch (error) {
    console.error('Failed to update persona:', error);
    return NextResponse.json({ error: 'Failed to update persona' }, { status: 500 });
  }
}

