import { NextResponse } from 'next/server';
import { askGemini } from '@/lib/ai/llmClient';
import { buildConversationPrompt } from '@/lib/ai/promptBuilder';
import { AIConversationResult, CharacterProfile, WorldState } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { type, charA, charB, world, location } = await request.json();

    if (type === 'conversation' && charA && charB) {
      try {
        const prompt = buildConversationPrompt(charA as CharacterProfile, charB as CharacterProfile, world as WorldState, location || 'La place du village');
        const result: AIConversationResult = await askGemini(prompt);
        if (result && Array.isArray(result.exchanges) && result.exchanges.length > 0) {
          return NextResponse.json(result);
        }
      } catch (e) {
        console.warn('Gemini simulate conversation failed, using fallback:', e);
      }

      // Procedural conversation fallback based on their personalities and catchphrases
      const catchA = charA.catchphrases?.[0] || "Belle journée aujourd'hui.";
      const catchB = charB.catchphrases?.[0] || "Oui, ça fait plaisir de se croiser.";

      const fallback: AIConversationResult = {
        exchanges: [
          { speaker: charA.name, text: catchA },
          { speaker: charB.name, text: catchB }
        ],
        summary: `Échange amical entre ${charA.name} et ${charB.name}`
      };

      return NextResponse.json(fallback);
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error('Error in simulate route:', error);
    return NextResponse.json({ error: 'Failed simulation' }, { status: 500 });
  }
}
