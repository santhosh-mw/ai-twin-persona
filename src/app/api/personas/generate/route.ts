import { NextRequest, NextResponse } from 'next/server';
import { generatePersonas } from '@/lib/personas';
import { getCollection } from '@/lib/mongodb';

export async function POST(req: NextRequest) {
  try {
    const { segment, segmentName, knobs, count, savePanel = false, panelName, useWebSearch = true, textDescription } = await req.json();
    
    const personas = await generatePersonas(segment, segmentName, knobs, count || 5, useWebSearch, textDescription);
    
    // Optionally save panel to MongoDB
    if (savePanel) {
      try {
        const collection = await getCollection('panels');
        const panel = {
          name: panelName || `Panel ${new Date().toLocaleDateString()}`,
          personas,
          segment,
          segmentName,
          knobs,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const result = await collection.insertOne(panel);
        return NextResponse.json({ personas, panelId: result.insertedId });
      } catch (dbError) {
        console.error('Failed to save panel to DB, returning personas anyway:', dbError);
      }
    }
    
    return NextResponse.json({ personas });
  } catch (error) {
    console.error('Persona generation error:', error);
    return NextResponse.json({ error: 'Failed to generate personas' }, { status: 500 });
  }
}
