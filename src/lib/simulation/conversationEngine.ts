import { CharacterProfile, CharacterMemory, WorldState, AvatarRuntime, AIConversationResult } from '../types';

export function shouldTriggerConversation(avatars: AvatarRuntime[], tickCount: number): {a: string, b: string}[] {
  const pairs: {a: string, b: string}[] = [];
  const interacting = new Set<string>();

  for (let i = 0; i < avatars.length; i++) {
    for (let j = i + 1; j < avatars.length; j++) {
      const a = avatars[i];
      const b = avatars[j];

      if (interacting.has(a.id) || interacting.has(b.id)) continue;
      
      // Can't talk if they are already talking
      if (a.dialogueTimer > 0 || b.dialogueTimer > 0) continue;

      const dist = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (dist < 3) {
        pairs.push({ a: a.id, b: b.id });
        interacting.add(a.id);
        interacting.add(b.id);
      }
    }
  }

  return pairs;
}

export function parseConversationResponse(response: any): AIConversationResult {
  if (response.mock) {
    return {
      exchanges: [
        { speaker: "A", text: "Bonjour !" },
        { speaker: "B", text: "Bonjour à vous aussi." }
      ],
      summary: "Une salutation simple."
    };
  }
  return {
    exchanges: response.exchanges || [],
    summary: response.summary || "Discussion brève."
  };
}
