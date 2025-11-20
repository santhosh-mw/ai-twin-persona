import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';

export async function GET() {
  try {
    // Try to connect and insert a test document
    const collection = await getCollection('test');
    const testDoc = {
      message: 'MongoDB connection test',
      timestamp: new Date()
    };
    
    const result = await collection.insertOne(testDoc);
    
    // Try to read it back
    const found = await collection.findOne({ _id: result.insertedId });
    
    // Clean up
    await collection.deleteOne({ _id: result.insertedId });
    
    return NextResponse.json({ 
      success: true, 
      message: 'MongoDB connection successful!',
      insertedId: result.insertedId,
      foundDocument: found
    });
  } catch (error: any) {
    console.error('MongoDB connection test failed:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: error.stack 
    }, { status: 500 });
  }
}
