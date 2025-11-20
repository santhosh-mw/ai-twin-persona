import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Get a specific panel
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const collection = await getCollection('panels');
    const panel = await collection.findOne({ _id: new ObjectId(params.id) });
    
    if (!panel) {
      return NextResponse.json({ error: 'Panel not found' }, { status: 404 });
    }
    
    return NextResponse.json({ panel });
  } catch (error) {
    console.error('Failed to fetch panel:', error);
    return NextResponse.json({ error: 'Failed to fetch panel' }, { status: 500 });
  }
}

// DELETE - Delete a panel
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const collection = await getCollection('panels');
    const result = await collection.deleteOne({ _id: new ObjectId(params.id) });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Panel not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete panel:', error);
    return NextResponse.json({ error: 'Failed to delete panel' }, { status: 500 });
  }
}
