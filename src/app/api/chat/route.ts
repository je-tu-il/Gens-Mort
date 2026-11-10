import { NextResponse } from 'next/server';
import { askGemini } from '@/lib/ai/llmClient';
import { buildChatPrompt } from '@/lib/ai/promptBuilder';
import { AIChatResult, CharacterProfile, CharacterMemory } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { characterId, userMessage, profile, memory, currentAction, location, recentHistory } = await request.json();

    if (!characterId || !userMessage || !profile || !memory) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Safety check (although client should prevent it too)
    if (memory.conversationsToday >= 3) {
      return NextResponse.json({
        text: "Je suis fatigué(e) aujourd'hui, on se parle demain ?",
        mood: memory.emotionalState,
        refused: true
      });
    }

    try {
      const prompt = buildChatPrompt(
        profile as CharacterProfile, 
        memory as CharacterMemory, 
        userMessage, 
        recentHistory || [], 
        currentAction || 'Rien de spécial', 
        location || 'La ville'
      );
      
      const result: AIChatResult = await askGemini(prompt);
      if (result && result.text) {
        return NextResponse.json(result);
      }
    } catch (e) {
      console.warn('Gemini chat failed, using fallback:', e);
    }

    // Fallback response based on character
    const catchphrase = profile.catchphrases?.[Math.floor(Math.random() * (profile.catchphrases.length || 1))] 
      || "Ça fait plaisir d'avoir de tes nouvelles.";
    
    const fallbackResponse: AIChatResult = {
      text: catchphrase,
      mood: memory.emotionalState || 'peaceful'
    };

    return NextResponse.json(fallbackResponse);
  } catch (error: any) {
    console.error('Error in chat route:', error);
    return NextResponse.json({ error: 'Failed to chat with character' }, { status: 500 });
  }
}
