// Ce endpoint est déprécié. L'état est géré côté client (localStorage).
import { NextResponse } from 'next/server';
export async function GET() { return NextResponse.json({ deprecated: true }); }
export async function POST() { return NextResponse.json({ deprecated: true }); }
