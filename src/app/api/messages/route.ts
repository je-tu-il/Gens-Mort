import { NextResponse } from 'next/server';
import { addPlayerMessage } from '@/lib/simulation/state';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (body.text && typeof body.x === 'number' && typeof body.y === 'number') {
      addPlayerMessage({
        text: body.text,
        x: body.x,
        y: body.y,
        activeTicks: 2 // Dure pendant 2 ticks de simulation
      });
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
