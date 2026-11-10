import { NextResponse } from 'next/server';
import { askGemini } from '@/lib/ai/llmClient';
import { buildAnalyzePrompt } from '@/lib/ai/promptBuilder';
import { AIAnalysisResult } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const { name, role, conversationText, formality, verbosity, humor } = await request.json();

    if (!name || !conversationText) {
      return NextResponse.json({ error: 'Name and conversationText are required' }, { status: 400 });
    }

    try {
      const prompt = buildAnalyzePrompt(name, role, conversationText, formality, verbosity, humor);
      const result: AIAnalysisResult = await askGemini(prompt);
      if (result && result.personality && Array.isArray(result.personality)) {
        return NextResponse.json(result);
      }
    } catch (e) {
      console.warn('Gemini analysis failed, using procedural analyzer fallback:', e);
    }

    // Procedural Fallback Analyzer
    const lines = conversationText
      .split('\n')
      .map((l: string) => l.replace(/^\[.*?\]\s*\d*:\d*\s*:\s*/, '').trim())
      .filter((l: string) => l.length > 5);

    const extractedCatchphrases = lines.slice(0, 3);
    if (extractedCatchphrases.length === 0) {
      extractedCatchphrases.push(`Prends soin de toi !`, `C'est une belle journée.`, `On prend le temps.`);
    }

    const fallback: AIAnalysisResult = {
      personality: [
        formality === 'tu' ? 'chaleureux' : 'respectueux',
        humor !== 'aucun' ? 'enjoué' : 'calme',
        'authentique'
      ],
      speechStyle: {
        formality: (formality as any) || 'tu',
        verbosity: (verbosity as any) || 'normal',
        humor: (humor as any) || 'aucun',
        typicalExpressions: extractedCatchphrases.map((p: string) => p.slice(0, 30)),
        languageTicks: formality === 'tu' ? ['tu vois', 'dis donc'] : ['figurez-vous']
      },
      catchphrases: extractedCatchphrases,
      suggestedRoutine: {
        "08:00": "Se réveille et observe la place du village",
        "10:00": "Se promène tranquillement vers le parc central",
        "12:30": "Prend un repas paisible",
        "15:00": "Se repose sur un banc près de la fontaine",
        "18:00": "Salue les passants et profite du crépuscule",
        "21:30": "Rentre se reposer à la maison"
      },
      sampleDialogues: [
        `Bonjour ! Ça fait plaisir de te croiser.`,
        `Prends ton temps, rien ne presse aujourd'hui.`,
        `Le village est si paisible aujourd'hui.`
      ]
    };

    return NextResponse.json(fallback);
  } catch (error: any) {
    console.error('Error in analyze route:', error);
    return NextResponse.json({ error: 'Failed to analyze character' }, { status: 500 });
  }
}
