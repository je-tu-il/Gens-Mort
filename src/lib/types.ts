// ==========================================
// Le Metaverse des Souvenirs — Type System
// ==========================================

// ── CHARACTER ──────────────────────────────

export interface CharacterProfile {
  id: string;
  slug: string;
  name: string;
  nickname?: string;
  role: string;
  category: 'memorial' | 'fictional' | 'animal';
  personality: string[];
  speechStyle: SpeechStyle;
  catchphrases: string[];
  routine: Record<string, string>;
  home: { x: number; y: number };
  speed: number;
  spriteConfig: SpriteConfig;
  relationships: { targetId: string; type: string; sentiment: number }[];
  createdAt: string;
  allowSocialInteractions?: boolean;
}

export interface SpeechStyle {
  formality: 'tu' | 'vous' | 'mixte';
  verbosity: 'bref' | 'normal' | 'bavard';
  humor: 'pince-sans-rire' | 'blagueur' | 'sarcastique' | 'aucun';
  typicalExpressions: string[];
  languageTicks: string[];
}

export interface SpriteConfig {
  source: 'procedural' | 'generated' | 'custom';
  texturePath: string;
  palette: { hair: string; skin: string; clothes: string; pants?: string };
  hairStyle?: 'short' | 'long' | 'bald' | 'curly' | 'bun' | 'hat';
  isAnimal?: boolean;
  animalType?: 'cat' | 'dog' | 'bird';
  accessory?: 'none' | 'glasses' | 'hat' | 'mustache' | 'collar';
}

// ── MEMORY ─────────────────────────────────

export interface CharacterMemory {
  coreMemories: string[];
  recentMemories: string[];
  emotionalState: Mood;
  energy: number;
  conversationsToday: number;
}

export type Mood = 'happy' | 'neutral' | 'sad' | 'peaceful' | 'excited';

// ── WORLD ──────────────────────────────────

export interface WorldState {
  hours: number;
  minutes: number;
  dayPhase: DayPhase;
  weather: Weather;
  season: Season;
  dayNumber: number;
  tickCount: number;
}

export type DayPhase = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'evening' | 'night';
export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'foggy';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface WorldEvent {
  id: string;
  type: string;
  description: string;
  x: number;
  y: number;
  radius: number;
  remainingTicks: number;
}

// ── AVATAR RUNTIME (client-side) ───────────

export interface AvatarRuntime {
  id: string;
  slug: string;
  name: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  path: { x: number; y: number }[];
  dialogue: string;
  dialogueTimer: number;
  action: string;
  thought: string;
  mood: Mood;
  avatarState: 'idle' | 'walking' | 'talking' | 'resting';
  direction: 'up' | 'down' | 'left' | 'right';
  spriteConfig: SpriteConfig;
  conversationsLeft: number;
  currentEmote?: string;
  emoteTimer?: number;
}

// ── TILES ──────────────────────────────────

export type TileType =
  | 'grass' | 'path' | 'road' | 'water' | 'bridge'
  | 'wall' | 'door' | 'shop_wall' | 'shop_door'
  | 'tree' | 'bench' | 'fountain' | 'mailbox'
  | 'lamp' | 'garden' | 'flowers';

export interface TileInfo {
  type: TileType;
  walkable: boolean;
  interactable: boolean;
  label?: string;
}

// ── JOURNAL ────────────────────────────────

export interface JournalEntry {
  id: string;
  timestamp: string;
  virtualTime: string;
  dayNumber: number;
  type: 'dialogue' | 'conversation' | 'event' | 'chat' | 'action';
  characters: string[];
  text: string;
  saved: boolean;
}

// ── CHAT ───────────────────────────────────

export interface ChatMessage {
  id: string;
  characterId: string;
  sender: 'user' | 'character';
  text: string;
  timestamp: string;
}

// ── AI API TYPES ───────────────────────────

export interface AIConversationResult {
  exchanges: { speaker: string; text: string }[];
  summary: string;
}

export interface AIChatResult {
  text: string;
  mood: Mood;
  refused?: boolean;
}

export interface AIAnalysisResult {
  personality: string[];
  speechStyle: SpeechStyle;
  catchphrases: string[];
  suggestedRoutine: Record<string, string>;
  sampleDialogues: string[];
}

// ── GAME STATE (localStorage) ──────────────

export interface GameState {
  characters: CharacterProfile[];
  memories: Record<string, CharacterMemory>;
  world: WorldState;
  journal: JournalEntry[];
  chatHistory: Record<string, ChatMessage[]>;
}

// ── LEGACY COMPAT ──────────────────────────

export interface AvatarState {
  id: string;
  folder: string;
  name: string;
  x: number;
  y: number;
  dialogue: string;
  action: string;
  thought?: string;
  texturePath: string;
}

export interface PlayerMessage {
  text: string;
  x: number;
  y: number;
  activeTicks: number;
}
