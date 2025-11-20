import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { Persona } from '@/lib/types';

// GET - Get all personas from all saved panels
export async function GET() {
  try {
    const collection = await getCollection('panels');
    const panels = await collection.find({}).toArray();
    
    // Extract all personas from all panels with their panel context
    const allPersonas: Array<Persona & { panelName: string; panelId: string; panelCreatedAt: Date }> = [];
    
    panels.forEach(panel => {
      if (panel.personas && Array.isArray(panel.personas)) {
        panel.personas.forEach((persona: Persona) => {
          allPersonas.push({
            ...persona,
            panelName: panel.name || 'Unnamed Panel',
            panelId: panel._id.toString(),
            panelCreatedAt: panel.createdAt || new Date()
          });
        });
      }
    });
    
    return NextResponse.json({ personas: allPersonas });
  } catch (error) {
    console.error('Failed to fetch all personas:', error);
    return NextResponse.json({ error: 'Failed to fetch personas' }, { status: 500 });
  }
}

