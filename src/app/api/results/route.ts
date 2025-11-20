import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { PanelVerdict } from '@/lib/types';

// GET - List all test results
export async function GET() {
  try {
    const collection = await getCollection('results');
    const results = await collection.find({}).sort({ createdAt: -1 }).limit(50).toArray();
    
    return NextResponse.json({ results });
  } catch (error) {
    console.error('Failed to fetch results:', error);
    return NextResponse.json({ error: 'Failed to fetch results' }, { status: 500 });
  }
}

// POST - Save a test result
export async function POST(req: NextRequest) {
  try {
    const { content, verdict, panelId } = await req.json();
    
    const collection = await getCollection('results');
    const result = {
      content,
      verdict,
      panelId: panelId || null,
      createdAt: new Date()
    };
    
    const insertResult = await collection.insertOne(result);
    
    return NextResponse.json({ 
      success: true, 
      resultId: insertResult.insertedId,
      result: { ...result, _id: insertResult.insertedId }
    });
  } catch (error) {
    console.error('Failed to save result:', error);
    return NextResponse.json({ error: 'Failed to save result' }, { status: 500 });
  }
}
