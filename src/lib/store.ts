// ==========================================
// Store — localStorage persistence layer
// ==========================================

import {
  GameState, CharacterProfile, CharacterMemory,
  WorldState, JournalEntry, ChatMessage, Mood,
} from './types';
import { getDayPhase } from './worldConfig';

const STORAGE_KEY = 'metaverse_souvenirs_state';

// ── INITIAL WORLD STATE ────────────────────

export function createInitialWorldState(): WorldState {
  return {
    hours: 8,
    minutes: 0,
    dayPhase: 'morning',
    weather: 'sunny',
    season: 'spring',
    dayNumber: 1,
    tickCount: 0,
  };
}

// ── LOAD / SAVE ────────────────────────────

export function loadGameState(): GameState {
  if (typeof window === 'undefined') {
    return createEmptyState();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      // Auto-migrate characters with richer sprite configs if missing
      parsed.characters = parsed.characters.map(c => {
        if (!c.spriteConfig.hairStyle) {
          if (c.category === 'animal' || c.slug === 'chat') {
            c.spriteConfig.isAnimal = true;
            c.spriteConfig.animalType = 'cat';
          } else if (c.slug === 'grand_pere' || c.name === 'Albert') {
            c.spriteConfig.hairStyle = 'bald';
            c.spriteConfig.accessory = 'glasses';
            c.spriteConfig.palette.pants = '#3d4d3c';
          } else if (c.slug === 'voisine' || c.name.includes('Dupont')) {
            c.spriteConfig.hairStyle = 'bun';
            c.spriteConfig.accessory = 'none';
            c.spriteConfig.palette.pants = '#4d1e57';
          } else if (c.slug === 'facteur') {
            c.spriteConfig.hairStyle = 'short';
            c.spriteConfig.accessory = 'hat';
            c.spriteConfig.palette.pants = '#1b2c4d';
          } else {
            c.spriteConfig.hairStyle = 'short';
            c.spriteConfig.accessory = 'none';
          }
        }
        return c;
      });
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to load state from localStorage:', e);
  }
  // First load: seed with default characters
  const state = createSeededState();
  saveGameState(state);
  return state;
}

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

// ── HELPERS ────────────────────────────────

export function addCharacterToState(
  state: GameState,
  profile: CharacterProfile,
  memory: CharacterMemory
): GameState {
  return {
    ...state,
    characters: [...state.characters, profile],
    memories: { ...state.memories, [profile.id]: memory },
  };
}

export function updateMemory(
  state: GameState,
  charId: string,
  updater: (m: CharacterMemory) => CharacterMemory
): GameState {
  const current = state.memories[charId];
  if (!current) return state;
  return {
    ...state,
    memories: { ...state.memories, [charId]: updater(current) },
  };
}

export function addJournalEntry(state: GameState, entry: Omit<JournalEntry, 'id' | 'timestamp'>): GameState {
  const full: JournalEntry = {
    ...entry,
    id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  return {
    ...state,
    journal: [full, ...state.journal].slice(0, 500), // Keep last 500
  };
}

export function addChatMessage(state: GameState, msg: Omit<ChatMessage, 'id' | 'timestamp'>): GameState {
  const full: ChatMessage = {
    ...msg,
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  const history = state.chatHistory[msg.characterId] || [];
  return {
    ...state,
    chatHistory: {
      ...state.chatHistory,
      [msg.characterId]: [...history, full].slice(-30), // Keep last 30 per character
    },
  };
}

export function advanceWorldTime(world: WorldState): WorldState {
  let h = world.hours;
  let m = world.minutes + 30;
  if (m >= 60) { m -= 60; h += 1; }
  let dayNumber = world.dayNumber;
  if (h >= 24) { h -= 24; dayNumber += 1; }
  return {
    ...world,
    hours: h,
    minutes: m,
    dayPhase: getDayPhase(h),
    dayNumber,
    tickCount: world.tickCount + 1,
  };
}

// ── EMPTY STATE ────────────────────────────

function createEmptyState(): GameState {
  return {
    characters: [],
    memories: {},
    world: createInitialWorldState(),
    journal: [],
    chatHistory: {},
  };
}

// ── DEFAULT CHARACTERS (Migration) ─────────

function createSeededState(): GameState {
  const state = createEmptyState();

  const albert: CharacterProfile = {
    id: 'avatar_albert_01',
    slug: 'grand_pere',
    name: 'Albert',
    nickname: 'Papi',
    role: 'Grand-père',
    category: 'memorial',
    personality: ['nostalgique', 'calme', 'passionné de jardinage', 'bienveillant'],
    speechStyle: {
      formality: 'tu',
      verbosity: 'bref',
      humor: 'pince-sans-rire',
      typicalExpressions: ['bah dis donc', "c'est comme ça", 'de mon temps'],
      languageTicks: ['hein', 'tu vois'],
    },
    catchphrases: [
      'Les tomates, faut les arroser le soir, jamais en plein soleil.',
      'Bah dis donc, le temps passe vite.',
      'De mon temps, on prenait le temps de vivre.',
    ],
    routine: {
      '08:00': 'Se réveille, boit un café en regardant par la fenêtre.',
      '09:00': 'Jardine dans son potager.',
      '12:00': 'Déjeune calmement.',
      '14:00': 'Fait une sieste ou lit un vieux journal sur le banc.',
      '18:00': 'Arrose les plantes et observe le coucher du soleil.',
      '20:00': 'Rentre chez lui et se couche.',
    },
    home: { x: 3, y: 3 },
    speed: 0.8,
    spriteConfig: {
      source: 'custom',
      texturePath: '/assets/sprites/grand_pere.png',
      palette: { hair: '#DDDDDD', skin: '#E5B887', clothes: '#4A6B48', pants: '#3A4B38' },
      hairStyle: 'bald',
      accessory: 'glasses',
    },
    relationships: [
      { targetId: 'avatar_dupont_01', type: 'neighbor', sentiment: 0.5 },
      { targetId: 'avatar_chat_01', type: 'acquaintance', sentiment: 0.3 },
    ],
    createdAt: new Date().toISOString(),
  };

  const albertMemory: CharacterMemory = {
    coreMemories: [
      'Aime profondément sa famille, même s\'il ne le disait pas souvent.',
      'A planté le grand chêne au centre du village avec son propre père en 1980.',
      'Sa femme préparait les meilleures tartes aux pommes le dimanche.',
    ],
    recentMemories: [],
    emotionalState: 'peaceful',
    energy: 0.7,
    conversationsToday: 0,
  };

  const dupont: CharacterProfile = {
    id: 'avatar_dupont_01',
    slug: 'voisine',
    name: 'Mme. Dupont',
    role: 'Voisine',
    category: 'fictional',
    personality: ['bavarde', 'observatrice', 'curieuse', 'énergique'],
    speechStyle: {
      formality: 'vous',
      verbosity: 'bavard',
      humor: 'aucun',
      typicalExpressions: ['vous savez quoi', 'figurez-vous', 'entre nous'],
      languageTicks: ['enfin bon', 'je dis ça je dis rien'],
    },
    catchphrases: [
      'Vous savez quoi ? J\'ai vu le facteur passer trois fois aujourd\'hui !',
      'Figurez-vous que la boulangerie a changé ses horaires.',
      'Entre nous, ce quartier n\'est plus ce qu\'il était.',
    ],
    routine: {
      '07:30': 'Balaye devant sa porte pour observer la rue.',
      '10:00': 'Fait le tour du quartier.',
      '12:30': 'Déjeune et écoute la radio.',
      '15:00': 'Prend le thé sur son balcon.',
      '18:00': 'Discute avec les passants.',
      '21:00': 'Rentre et ferme les volets.',
    },
    home: { x: 6, y: 3 },
    speed: 1.2,
    spriteConfig: {
      source: 'custom',
      texturePath: '/assets/sprites/voisine.png',
      palette: { hair: '#8B6914', skin: '#E8C39E', clothes: '#7B2D8B', pants: '#4D1E57' },
      hairStyle: 'bun',
      accessory: 'none',
    },
    relationships: [
      { targetId: 'avatar_albert_01', type: 'neighbor', sentiment: 0.6 },
      { targetId: 'avatar_facteur_01', type: 'acquaintance', sentiment: 0.4 },
    ],
    createdAt: new Date().toISOString(),
  };

  const dupontMemory: CharacterMemory = {
    coreMemories: [
      'Connait tous les potins du quartier depuis 30 ans.',
      'Apprécie Albert mais le trouve un peu trop silencieux.',
      'Aime quand la rue est animée.',
    ],
    recentMemories: [],
    emotionalState: 'happy',
    energy: 0.9,
    conversationsToday: 0,
  };

  const facteur: CharacterProfile = {
    id: 'avatar_facteur_01',
    slug: 'facteur',
    name: 'Le Facteur',
    role: 'Facteur',
    category: 'fictional',
    personality: ['pressé', 'souriant', 'marcheur', 'siffleur'],
    speechStyle: {
      formality: 'mixte',
      verbosity: 'bref',
      humor: 'blagueur',
      typicalExpressions: ['allez hop', 'bonne journée', 'du courrier pour vous'],
      languageTicks: ['hep'],
    },
    catchphrases: [
      'Allez hop, le courrier n\'attend pas !',
      'Bonne journée à vous !',
      'Pfiou, encore des factures pour tout le monde.',
    ],
    routine: {
      '08:00': 'Trie le courrier à la poste.',
      '09:30': 'Commence sa tournée, marche vite.',
      '11:00': 'Distribue les lettres aux voisins.',
      '12:30': 'Mange un sandwich en marchant.',
      '14:00': 'Finit sa tournée.',
      '16:00': 'Discute un peu si quelqu\'un l\'arrête.',
      '18:00': 'Rentre chez lui.',
    },
    home: { x: 9, y: 3 },
    speed: 1.5,
    spriteConfig: {
      source: 'custom',
      texturePath: '/assets/sprites/facteur.png',
      palette: { hair: '#3D2B1F', skin: '#D4A76A', clothes: '#2E5090', pants: '#1B2C4D' },
      hairStyle: 'short',
      accessory: 'hat',
    },
    relationships: [
      { targetId: 'avatar_dupont_01', type: 'acquaintance', sentiment: 0.3 },
    ],
    createdAt: new Date().toISOString(),
  };

  const facteurMemory: CharacterMemory = {
    coreMemories: [
      'Connait toutes les adresses par coeur.',
      'Aime bien quand les gens lui disent bonjour.',
      'A peur du chien du bout de la rue.',
    ],
    recentMemories: [],
    emotionalState: 'happy',
    energy: 0.8,
    conversationsToday: 0,
  };

  const chat: CharacterProfile = {
    id: 'avatar_chat_01',
    slug: 'chat',
    name: 'Le Chat',
    role: 'Chat de gouttière',
    category: 'animal',
    personality: ['paresseux', 'curieux', 'miauleur', 'indépendant'],
    speechStyle: {
      formality: 'tu',
      verbosity: 'bref',
      humor: 'aucun',
      typicalExpressions: ['Miaou', 'Prrr', 'Mrrw'],
      languageTicks: [],
    },
    catchphrases: [
      'Miaou.',
      '*s\'étire longuement au soleil*',
      '*regarde un oiseau avec intensité*',
    ],
    routine: {
      '08:00': 'Se réveille, s\'étire et demande à manger.',
      '10:00': 'Dort au soleil sur un muret.',
      '13:00': 'Explore les alentours du quartier.',
      '15:00': 'Fait sa toilette.',
      '17:00': 'Chasse les papillons ou regarde les oiseaux.',
      '20:00': 'Miaule devant une porte pour rentrer.',
    },
    home: { x: 17, y: 3 },
    speed: 2.0,
    spriteConfig: {
      source: 'custom',
      texturePath: '/assets/sprites/chat.png',
      palette: { hair: '#FF8C00', skin: '#FF8C00', clothes: '#FFA500', pants: '#E67E00' },
      isAnimal: true,
      animalType: 'cat',
      accessory: 'collar',
    },
    relationships: [
      { targetId: 'avatar_albert_01', type: 'acquaintance', sentiment: 0.2 },
    ],
    createdAt: new Date().toISOString(),
  };

  const chatMemory: CharacterMemory = {
    coreMemories: [
      'Aime le poisson.',
      'Déteste l\'eau.',
      'Pense que les humains sont bizarres mais utiles pour la nourriture.',
    ],
    recentMemories: [],
    emotionalState: 'neutral',
    energy: 0.5,
    conversationsToday: 0,
  };

  return {
    characters: [albert, dupont, facteur, chat],
    memories: {
      [albert.id]: albertMemory,
      [dupont.id]: dupontMemory,
      [facteur.id]: facteurMemory,
      [chat.id]: chatMemory,
    },
    world: createInitialWorldState(),
    journal: [],
    chatHistory: {},
  };
}
