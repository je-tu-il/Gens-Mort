import { CharacterProfile, CharacterMemory, WorldState } from '../types';

export function buildConversationPrompt(profileA: CharacterProfile, profileB: CharacterProfile, world: WorldState, location: string): string {
  return `Tu génères un échange entre 2 personnages dans un village.
PERSO A: ${profileA.name} (Traits: ${profileA.personality.join(', ')}. Expressions: ${profileA.catchphrases.slice(0, 2).join(', ')})
PERSO B: ${profileB.name} (Traits: ${profileB.personality.join(', ')}. Expressions: ${profileB.catchphrases.slice(0, 2).join(', ')})
LIEU: ${location}
HEURE: ${world.hours}h${world.minutes.toString().padStart(2, '0')}
MÉTÉO: ${world.weather}

CONTEXTE: Ils se croisent.
RÈGLES:
- Max 2 répliques chacun.
- 1 à 2 phrases par réplique.
- Utilise leurs expressions typiques de façon naturelle.
- Sujets banals liés au lieu ou à la météo.
- PAS de mention d'IA, de technologie, ou du fait qu'ils sont morts/des souvenirs.

RÉPONSE JSON UNIQUE EXACTEMENT SOUS CE FORMAT:
{
  "exchanges": [
    {"speaker": "${profileA.name}", "text": "..."},
    {"speaker": "${profileB.name}", "text": "..."}
  ],
  "summary": "Résumé en 10 mots"
}`;
}

export function buildChatPrompt(profile: CharacterProfile, memory: CharacterMemory, userMessage: string, recentHistory: string[], currentAction: string, location: string): string {
  return `Tu es ${profile.name}. On vient te parler.
Style: Formel=${profile.speechStyle.formality}, Verbosité=${profile.speechStyle.verbosity}, Humour=${profile.speechStyle.humor}
Expressions typiques: ${profile.catchphrases.join(', ')}
Humeur actuelle: ${memory.emotionalState}
Tu es en train de: ${currentAction} au lieu: ${location}.

HISTORIQUE RÉCENT:
${recentHistory.join('\n')}

MESSAGE DE L'UTILISATEUR: "${userMessage}"

RÈGLES:
- Réponds en 1 ou 2 phrases MAX.
- Utilise tes expressions typiques.
- Tu es un SOUVENIR, reste en surface. Ne fais pas de thérapie.
- Si le sujet est trop lourd, change de sujet naturellement.
- Ne mentionne jamais que tu es une IA.

RÉPONSE JSON UNIQUE EXACTEMENT SOUS CE FORMAT:
{
  "text": "ta réponse",
  "mood": "happy|neutral|sad|peaceful|excited"
}`;
}

export function buildAnalyzePrompt(name: string, role: string, conversationText: string, formality: string, verbosity: string, humor: string): string {
  return `Analyse ce style de parole pour le personnage ${name} (Rôle: ${role}).
Paramètres de base demandés: Formel=${formality}, Verbosité=${verbosity}, Humour=${humor}.

TEXTE DE RÉFÉRENCE:
${conversationText}

EXTRAIS EN JSON EXACT:
{
  "personality": ["trait1", "trait2", "trait3"],
  "speechStyle": {
    "formality": "tu|vous|mixte",
    "verbosity": "bref|normal|bavard",
    "humor": "pince-sans-rire|blagueur|sarcastique|aucun",
    "typicalExpressions": ["expr1", "expr2", "expr3"],
    "languageTicks": ["tic1"]
  },
  "catchphrases": ["phrase1", "phrase2", "phrase3"],
  "suggestedRoutine": {
    "08:00": "action", "12:00": "action", "15:00": "action", "19:00": "action"
  },
  "sampleDialogues": ["exemple1", "exemple2", "exemple3"]
}

RÈGLES: Max 3 items par liste. Expressions courtes.`;
}

export function buildReactionPrompt(profile: CharacterProfile, memory: CharacterMemory, world: WorldState, event: string): string {
  return `Tu es ${profile.name}. 
Événement: ${event}.
Humeur: ${memory.emotionalState}.
Météo: ${world.weather}. Heure: ${world.hours}h.

Génère ta réaction.
RÉPONSE JSON UNIQUE:
{
  "thought": "pensée intérieure brève",
  "dialogue": "phrase dite à voix haute (optionnel, peut être vide)",
  "action": "action immédiate (ex: sourit, s'abrite, etc.)"
}`;
}
