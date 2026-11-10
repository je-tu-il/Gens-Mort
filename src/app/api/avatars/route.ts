import { NextResponse } from 'next/server';
import { getState } from '@/lib/simulation/state';

export async function GET() {
  return NextResponse.json(getState());
}
