import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { Persona } from '@/lib/types';

// GET - List all saved panels
export async function GET() {
  try {
    const collection = await getCollection('panels');
    const panels = await collection.find({}).sort({ createdAt: -1 }).limit(50).toArray();
    
    return NextResponse.json({ panels });
  } catch (error) {
    console.error('Failed to fetch panels:', error);
    return NextResponse.json({ error: 'Failed to fetch panels' }, { status: 500 });
  }
}

// POST - Save a new panel
export async function POST(req: NextRequest) {
  try {
    const { name, personas, segments, personalities, knobs } = await req.json();
    
    if (!personas || !Array.isArray(personas) || personas.length === 0) {
      return NextResponse.json({ error: 'Personas array is required' }, { status: 400 });
    }
    
    const collection = await getCollection('panels');
    const isSinglePersona = personas.length === 1;
    const panel = {
      name: name || (isSinglePersona ? `Persona ${new Date().toLocaleDateString()}` : `Panel ${new Date().toLocaleDateString()}`),
      personas, // Includes all psychometric data (OCEAN, VALS, etc.)
      segments: segments || [],
      personalities: personalities || [],
      knobs: knobs || {}, // Save the configuration used to generate personas
      isSinglePersona, // Flag to identify single persona vs panel
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await collection.insertOne(panel);
    
    return NextResponse.json({ 
      success: true, 
      panelId: result.insertedId,
      panel: { ...panel, _id: result.insertedId }
    });
  } catch (error) {
    console.error('Failed to save panel:', error);
    return NextResponse.json({ error: 'Failed to save panel' }, { status: 500 });
  }
}
