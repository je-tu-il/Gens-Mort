import { AvatarRuntime, CharacterProfile, CharacterMemory, WorldState, JournalEntry } from '../types';
import { computeLocalBehavior } from './behaviorEngine';
import { generateEvents } from './eventGenerator';
import { findPath } from '../world/pathfinding';
import { getRandomWalkableNearby } from '../world/tileMap';

export function processLocalTick(
  avatars: AvatarRuntime[],
  characters: CharacterProfile[],
  memories: Record<string, CharacterMemory>,
  world: WorldState,
  map: number[][]
): { updatedAvatars: AvatarRuntime[], updatedWorld: WorldState, newEvents: any[], journalEntries: JournalEntry[] } {
  
  const updatedAvatars = [...avatars];
  const journalEntries: JournalEntry[] = [];
  
  // 1. Advance World Time
  const updatedWorld = { ...world };
  updatedWorld.tickCount += 1;
  updatedWorld.minutes += 15; // 1 tick = 15 virtual minutes for faster simulation
  if (updatedWorld.minutes >= 60) {
    updatedWorld.minutes -= 60;
    updatedWorld.hours += 1;
    if (updatedWorld.hours >= 24) {
      updatedWorld.hours -= 24;
      updatedWorld.dayNumber += 1;
      // Reset daily limits
      Object.values(memories).forEach(m => m.conversationsToday = 0);
    }
  }

  // Phase computation
  if (updatedWorld.hours >= 6 && updatedWorld.hours < 9) updatedWorld.dayPhase = 'dawn';
  else if (updatedWorld.hours >= 9 && updatedWorld.hours < 12) updatedWorld.dayPhase = 'morning';
  else if (updatedWorld.hours >= 12 && updatedWorld.hours < 14) updatedWorld.dayPhase = 'noon';
  else if (updatedWorld.hours >= 14 && updatedWorld.hours < 18) updatedWorld.dayPhase = 'afternoon';
  else if (updatedWorld.hours >= 18 && updatedWorld.hours < 21) updatedWorld.dayPhase = 'evening';
  else updatedWorld.dayPhase = 'night';

  const newEvents = generateEvents(updatedWorld);

  // 2. Update Avatars
  for (let i = 0; i < updatedAvatars.length; i++) {
    const avatar = { ...updatedAvatars[i] };
    const profile = characters.find(c => c.id === avatar.id);
    if (!profile) continue;

    // Decrement dialogue timer
    if (avatar.dialogueTimer > 0) {
      avatar.dialogueTimer -= 1;
      if (avatar.dialogueTimer <= 0) {
        avatar.dialogue = "";
      }
    }
    
    // Only compute new path and schedule if avatar has finished its current path
    const isMoving = avatar.path && avatar.path.length > 0;

    if (!isMoving) {
      // Compute behavior when idle at destination
      const update = computeLocalBehavior(avatar, profile, updatedWorld, updatedAvatars, map);
      
      if (update.action) avatar.action = update.action;
      if (update.thought) avatar.thought = update.thought;
      if (update.currentEmote) avatar.currentEmote = update.currentEmote;
      if (update.dialogue) {
        avatar.dialogue = update.dialogue;
        avatar.dialogueTimer = 10;
      }
      if (update.mood) avatar.mood = update.mood;
      if (update.avatarState) avatar.avatarState = update.avatarState;
      
      // If idle and not at target, or target changed, compute path
      const curX = Math.round(avatar.x);
      const curY = Math.round(avatar.y);
      if (update.targetX !== undefined && update.targetY !== undefined) {
        if (curX !== update.targetX || curY !== update.targetY) {
          avatar.targetX = update.targetX;
          avatar.targetY = update.targetY;
          avatar.path = findPath(map, curX, curY, avatar.targetX, avatar.targetY);
        } else if (Math.random() < 0.45 && updatedWorld.dayPhase !== 'night') {
          // If already at destination and idle during the day, stroll around the area!
          const wanderSpot = getRandomWalkableNearby(map, curX, curY, 3);
          if (wanderSpot.x !== curX || wanderSpot.y !== curY) {
            avatar.targetX = wanderSpot.x;
            avatar.targetY = wanderSpot.y;
            avatar.path = findPath(map, curX, curY, wanderSpot.x, wanderSpot.y);
          }
        }
      }
    }
    
    updatedAvatars[i] = avatar;
  }

  // 3. Spontaneous Social Encounters
  const vTime = `${updatedWorld.hours.toString().padStart(2, '0')}h${updatedWorld.minutes.toString().padStart(2, '0')}`;
  for (let i = 0; i < updatedAvatars.length; i++) {
    for (let j = i + 1; j < updatedAvatars.length; j++) {
      const a = updatedAvatars[i];
      const b = updatedAvatars[j];
      const profA = characters.find(c => c.id === a.id);
      const profB = characters.find(c => c.id === b.id);
      if (!profA || !profB) continue;
      if (profA.allowSocialInteractions === false || profB.allowSocialInteractions === false) continue;
      if (a.dialogueTimer > 0 || b.dialogueTimer > 0) continue;

      const dist = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      if (dist <= 2 && Math.random() < 0.35) { // 35% chance when close
        // Face each other
        if (a.x < b.x) { a.direction = 'right'; b.direction = 'left'; }
        else if (a.x > b.x) { a.direction = 'left'; b.direction = 'right'; }
        else if (a.y < b.y) { a.direction = 'down'; b.direction = 'up'; }
        else { a.direction = 'up'; b.direction = 'down'; }

        const isAnimalA = profA.category === 'animal' || profA.spriteConfig?.isAnimal;
        const isAnimalB = profB.category === 'animal' || profB.spriteConfig?.isAnimal;

        let lineA = profA.catchphrases?.[0] || (profA.speechStyle?.formality === 'vous' ? "Bonjour à vous !" : "Salut !");
        let lineB = profB.catchphrases?.[0] || (profB.speechStyle?.formality === 'vous' ? "Bonjour, belle journée !" : "Coucou, tout va bien ?");

        if (isAnimalA) lineA = "Miaou ! *se frotte amicalement*";
        if (isAnimalB) lineB = "Miaou ! *ronronne*";

        a.dialogue = lineA;
        a.dialogueTimer = 8;
        a.avatarState = 'talking';
        a.currentEmote = 'heart';

        b.dialogue = lineB;
        b.dialogueTimer = 8;
        b.avatarState = 'talking';
        b.currentEmote = 'heart';

        journalEntries.push({
          id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toISOString(),
          virtualTime: vTime,
          dayNumber: updatedWorld.dayNumber,
          type: 'conversation',
          characters: [profA.name, profB.name],
          text: `${profA.name} croise ${profB.name} : « ${lineA} » — « ${lineB} »`,
          saved: false
        });
      }
    }
  }

  return { updatedAvatars, updatedWorld, newEvents, journalEntries };
}

export function shouldCallAI(avatars: AvatarRuntime[], tickCount: number): boolean {
  return Math.random() < 0.10; // 10% chance per tick to do an AI reaction call
}
