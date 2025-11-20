import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Get a specific result
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const collection = await getCollection('results');
    const result = await collection.findOne({ _id: new ObjectId(params.id) });
    
    if (!result) {
      return NextResponse.json({ error: 'Result not found' }, { status: 404 });
    }
    
    return NextResponse.json({ result });
  } catch (error) {
    console.error('Failed to fetch result:', error);
    return NextResponse.json({ error: 'Failed to fetch result' }, { status: 500 });
  }
}

// DELETE - Delete a result
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const collection = await getCollection('results');
    const result = await collection.deleteOne({ _id: new ObjectId(params.id) });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Result not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete result:', error);
    return NextResponse.json({ error: 'Failed to delete result' }, { status: 500 });
  }
}
