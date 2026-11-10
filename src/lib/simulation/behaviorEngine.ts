import { AvatarRuntime, CharacterProfile, WorldState, Mood } from '../types';
import { LOCATIONS, findLocationCoordinates } from '../worldConfig';
import { getRandomWalkableNearby } from '../world/tileMap';

export interface AvatarUpdate {
  targetX?: number;
  targetY?: number;
  dialogue?: string;
  action?: string;
  thought?: string;
  mood?: Mood;
  avatarState?: 'idle' | 'walking' | 'talking' | 'resting';
  currentEmote?: string;
}

export function computeLocalBehavior(
  avatar: AvatarRuntime,
  profile: CharacterProfile,
  world: WorldState,
  others: AvatarRuntime[],
  map: number[][]
): AvatarUpdate {
  const update: AvatarUpdate = {};

  // 1. Find scheduled action for current hour
  const scheduledAction = findScheduledAction(profile.routine, world.hours);
  update.action = scheduledAction;

  // 2. Weather overrides
  if (world.weather === 'rainy' || world.weather === 'snowy') {
    if (world.hours > 8 && world.hours < 20) {
      update.action = "Se met à l'abri";
      update.targetX = profile.home.x;
      update.targetY = profile.home.y;
    }
  }

  // 3. Resolve location for the action if we don't have a weather override targeting home
  if (!update.targetX || !update.targetY) {
    const loc = resolveActionLocation(scheduledAction, profile, world, map);
    update.targetX = loc.x;
    update.targetY = loc.y;
  }

  // 4. Inner thoughts (updates regularly or when idle)
  update.thought = pickInnerThought(profile, world, update.action || scheduledAction);

  // 5. Activity Icon / Emote
  update.currentEmote = pickActivityIcon(update.action || scheduledAction, world);

  // 6. Local dialogue / thought (Random chance if idle and not talking)
  if (avatar.dialogueTimer <= 0 && Math.random() < 0.08) {
    update.dialogue = pickLocalDialogue(profile, world);
  }

  // 7. Night time override
  if (world.hours >= 22 || world.hours < 6) {
    update.action = 'Dort paisiblement';
    update.targetX = profile.home.x;
    update.targetY = profile.home.y;
    update.avatarState = 'resting';
    update.currentEmote = 'zzz';
    update.thought = "Dort au calme, entouré de beaux souvenirs.";
  }

  return update;
}

function findScheduledAction(routine: Record<string, string>, currentHour: number): string {
  // Routine keys are like "08:00", "12:00"
  let lastAction = "Se promène";
  let lastHour = -1;

  for (const [timeStr, action] of Object.entries(routine)) {
    const hour = parseInt(timeStr.split(':')[0], 10);
    if (currentHour >= hour && hour > lastHour) {
      lastAction = action;
      lastHour = hour;
    }
  }

  // Wrap around for early morning if nothing found
  if (lastHour === -1) {
    const sorted = Object.entries(routine).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
    if (sorted.length > 0) {
      return sorted[sorted.length - 1][1];
    }
  }

  return lastAction;
}

function resolveActionLocation(action: string, profile: CharacterProfile, world: WorldState, map: number[][]): {x: number, y: number} {
  const a = action.toLowerCase();
  
  let baseLoc = profile.home;

  if (a.includes('parc') || a.includes('promène') || a.includes('marche')) {
    baseLoc = findLocationCoordinates('parc') || baseLoc;
  } else if (a.includes('fontaine')) {
    baseLoc = findLocationCoordinates('fontaine') || baseLoc;
  } else if (a.includes('boulangerie') || a.includes('courses') || a.includes('pain')) {
    baseLoc = findLocationCoordinates('boulangerie') || baseLoc;
  } else if (a.includes('chapelle') || a.includes('prie')) {
    baseLoc = findLocationCoordinates('chapelle') || baseLoc;
  } else if (a.includes('jardin') || a.includes('plante')) {
    baseLoc = findLocationCoordinates('jardins') || baseLoc;
  } else if (a.includes('dort') || a.includes('maison') || a.includes('repos') || a.includes('lit')) {
    baseLoc = profile.home;
  } else {
    // Default wandering
    baseLoc = findLocationCoordinates('parc') || baseLoc;
  }

  // Add some randomness around the base location so everyone doesn't stack
  return getRandomWalkableNearby(map, baseLoc.x, baseLoc.y, 4);
}

function pickLocalDialogue(profile: CharacterProfile, world: WorldState): string {
  if (profile.catchphrases && profile.catchphrases.length > 0 && Math.random() < 0.5) {
    return profile.catchphrases[Math.floor(Math.random() * profile.catchphrases.length)];
  }

  const weatherReactions: Record<string, string[]> = {
    rainy: ["Encore de la pluie...", "Je devrais rentrer.", "Quel temps de chien."],
    snowy: ["Il fait froid aujourd'hui.", "C'est beau la neige."],
    sunny: ["Quelle belle journée !", "Le soleil fait du bien."],
    cloudy: ["Le ciel est gris aujourd'hui.", "J'espère qu'il ne va pas pleuvoir."],
    foggy: ["On n'y voit rien du tout.", "C'est brumeux ce matin."]
  };

  const timeReactions = {
    morning: ["Ah, le café du matin...", "Belle matinée.", "Il est l'heure de se lever."],
    evening: ["La journée est vite passée.", "Le soleil se couche déjà."],
    night: ["Je ferais bien d'aller dormir.", "Quelle nuit calme."]
  };

  const pool = [];
  if (weatherReactions[world.weather]) pool.push(...weatherReactions[world.weather]);
  
  if (world.hours > 5 && world.hours < 10) pool.push(...timeReactions.morning);
  else if (world.hours >= 18 && world.hours < 21) pool.push(...timeReactions.evening);
  else if (world.hours >= 21) pool.push(...timeReactions.night);

  if (pool.length > 0) {
    return pool[Math.floor(Math.random() * pool.length)];
  }

  return "...";
}

function pickGreeting(profile: CharacterProfile): string {
  const greetingsTu = ["Salut !", "Coucou !", "Tiens, salut !", "Hé !"];
  const greetingsVous = ["Bonjour.", "Salutations.", "Bonjour à vous."];
  
  const pool = profile.speechStyle?.formality === 'vous' ? greetingsVous : greetingsTu;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function pickActivityIcon(action: string, world: WorldState): string {
  const a = action.toLowerCase();
  if (a.includes('dort') || a.includes('sieste') || a.includes('repos') || a.includes('nuit')) return 'zzz';
  if (a.includes('café') || a.includes('thé') || a.includes('boit')) return 'coffee';
  if (a.includes('lit') || a.includes('journal') || a.includes('livre')) return 'book';
  if (a.includes('jardin') || a.includes('arrose') || a.includes('plante') || a.includes('fleur')) return 'flower';
  if (a.includes('mange') || a.includes('déjeune') || a.includes('pain') || a.includes('boulangerie')) return 'food';
  if (a.includes('courrier') || a.includes('lettre') || a.includes('facteur')) return 'mail';
  if (a.includes('musique') || a.includes('siffle') || a.includes('chante')) return 'music';
  if (world.weather === 'rainy') return 'rain';
  return 'idle';
}

export function pickInnerThought(profile: CharacterProfile, world: WorldState, action: string): string {
  const a = action.toLowerCase();
  const isAnimal = profile.category === 'animal' || profile.spriteConfig?.isAnimal;

  if (isAnimal) {
    if (a.includes('dort') || a.includes('sieste')) {
      return "« Prrr... Une bonne sieste au chaud. »";
    }
    if (a.includes('oiseau') || a.includes('chasse') || a.includes('papillon')) {
      return "« Les oiseaux chantent dans les arbres... »";
    }
    if (a.includes('mange') || a.includes('faim')) {
      return "« Une petite friandise ne serait pas de refus... »";
    }
    return "« Savourer le calme du village. »";
  }

  if (a.includes('dort') || a.includes('lit') || a.includes('repos')) {
    return "« De doux souvenirs me bercent ce soir... »";
  }
  if (a.includes('jardin') || a.includes('plante') || a.includes('arrose') || a.includes('tomate')) {
    return "« Il faut toujours prendre soin de ce que l'on aime. »";
  }
  if (a.includes('café') || a.includes('thé')) {
    return "« Rien de tel qu'une boisson chaude pour débuter la journée. »";
  }
  if (a.includes('banc') || a.includes('parc') || a.includes('promène')) {
    return "« Le temps passe, mais la douceur des souvenirs reste intacte. »";
  }
  if (a.includes('courrier') || a.includes('tournée')) {
    return "« J'espère apporter un sourire à chaque porte. »";
  }

  if (profile.catchphrases && profile.catchphrases.length > 0) {
    return `« ${profile.catchphrases[0]} »`;
  }

  return "« Quelle journée paisible au village. »";
}
