// ==========================================
// World Configuration — Carte, Tuiles, Lieux
// ==========================================

import { TileType, TileInfo } from './types';

// ── TILE CONSTANTS ─────────────────────────

export const TILE = {
  GRASS: 0,
  PATH: 1,
  ROAD: 2,
  WATER: 3,
  BRIDGE: 4,
  WALL: 5,
  DOOR: 6,
  SHOP_WALL: 7,
  SHOP_DOOR: 8,
  TREE: 9,
  BENCH: 10,
  FOUNTAIN: 11,
  MAILBOX: 12,
  LAMP: 13,
  GARDEN: 14,
  FLOWERS: 15,
} as const;

export const MAP_WIDTH = 30;
export const MAP_HEIGHT = 24;
export const TILE_SIZE = 32;

// ── TILE PROPERTIES ────────────────────────

const TILE_PROPS: Record<number, { type: TileType; walkable: boolean; interactable: boolean }> = {
  [TILE.GRASS]:     { type: 'grass',     walkable: true,  interactable: false },
  [TILE.PATH]:      { type: 'path',      walkable: true,  interactable: false },
  [TILE.ROAD]:      { type: 'road',      walkable: true,  interactable: false },
  [TILE.WATER]:     { type: 'water',     walkable: false, interactable: false },
  [TILE.BRIDGE]:    { type: 'bridge',    walkable: true,  interactable: false },
  [TILE.WALL]:      { type: 'wall',      walkable: false, interactable: false },
  [TILE.DOOR]:      { type: 'door',      walkable: true,  interactable: true },
  [TILE.SHOP_WALL]: { type: 'shop_wall', walkable: false, interactable: false },
  [TILE.SHOP_DOOR]: { type: 'shop_door', walkable: true,  interactable: true },
  [TILE.TREE]:      { type: 'tree',      walkable: false, interactable: false },
  [TILE.BENCH]:     { type: 'bench',     walkable: true,  interactable: true },
  [TILE.FOUNTAIN]:  { type: 'fountain',  walkable: false, interactable: false },
  [TILE.MAILBOX]:   { type: 'mailbox',   walkable: true,  interactable: true },
  [TILE.LAMP]:      { type: 'lamp',      walkable: false, interactable: false },
  [TILE.GARDEN]:    { type: 'garden',    walkable: true,  interactable: false },
  [TILE.FLOWERS]:   { type: 'flowers',   walkable: true,  interactable: false },
};

export function getTileInfo(tileId: number): TileInfo {
  const p = TILE_PROPS[tileId] || TILE_PROPS[TILE.GRASS];
  return { type: p.type, walkable: p.walkable, interactable: p.interactable };
}

export function isWalkable(map: number[][], x: number, y: number): boolean {
  if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) return false;
  return getTileInfo(map[y][x]).walkable;
}

// ── TILE COLORS (for Canvas2D fallback & minimap) ──

export const TILE_COLORS: Record<number, string> = {
  [TILE.GRASS]:     '#7ec850',
  [TILE.PATH]:      '#d4b896',
  [TILE.ROAD]:      '#9e9e9e',
  [TILE.WATER]:     '#5b9bd5',
  [TILE.BRIDGE]:    '#a0785a',
  [TILE.WALL]:      '#c4785a',
  [TILE.DOOR]:      '#8B5E3C',
  [TILE.SHOP_WALL]: '#e8c170',
  [TILE.SHOP_DOOR]: '#a0785a',
  [TILE.TREE]:      '#4a8c3f',
  [TILE.BENCH]:     '#a0785a',
  [TILE.FOUNTAIN]:  '#7eb8da',
  [TILE.MAILBOX]:   '#d45050',
  [TILE.LAMP]:      '#f0d060',
  [TILE.GARDEN]:    '#6aaa3a',
  [TILE.FLOWERS]:   '#e87ebe',
};

// ── NAMED LOCATIONS ────────────────────────

export interface NamedLocation {
  name: string;
  x: number;
  y: number;
  radius?: number;
}

export const LOCATIONS: NamedLocation[] = [
  { name: 'Parc Central', x: 14, y: 8, radius: 4 },
  { name: 'Fontaine', x: 12, y: 8 },
  { name: 'Boulangerie', x: 6, y: 14 },
  { name: 'Épicerie', x: 9, y: 14 },
  { name: 'Rivière', x: 14, y: 17, radius: 5 },
  { name: 'Pont', x: 14, y: 18 },
  { name: 'Jardin Communautaire', x: 3, y: 8, radius: 2 },
  { name: 'Place du Village', x: 14, y: 5 },
  { name: 'Entrée Nord', x: 14, y: 0 },
  { name: 'Entrée Sud', x: 14, y: 23 },
];

export function findLocationCoordinates(nameOrType: string): {x: number, y: number} | null {
  const query = nameOrType.toLowerCase();
  const loc = LOCATIONS.find(l => l.name.toLowerCase().includes(query));
  if (loc) return { x: loc.x, y: loc.y };
  return null;
}

export function findNearestLocation(x: number, y: number): string {
  let best = 'Quelque part dans le village';
  let bestDist = Infinity;
  for (const loc of LOCATIONS) {
    const d = Math.abs(loc.x - x) + Math.abs(loc.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = loc.name;
    }
  }
  return bestDist <= 5 ? `près de ${best}` : 'dans le village';
}

// ── HOUSE POSITIONS ────────────────────────

export interface HousePosition {
  id: number;
  doorX: number;
  doorY: number;
  label: string;
  occupied: boolean;
}

export const HOUSES: HousePosition[] = [
  // Nord (rangée 2-3)
  { id: 1,  doorX: 3,  doorY: 3,  label: 'Maison 1',  occupied: true },
  { id: 2,  doorX: 6,  doorY: 3,  label: 'Maison 2',  occupied: true },
  { id: 3,  doorX: 9,  doorY: 3,  label: 'Maison 3',  occupied: true },
  { id: 4,  doorX: 17, doorY: 3,  label: 'Maison 4',  occupied: true },
  { id: 5,  doorX: 20, doorY: 3,  label: 'Maison 5',  occupied: false },
  { id: 6,  doorX: 23, doorY: 3,  label: 'Maison 6',  occupied: false },
  // Milieu (rangée 13-14)
  { id: 7,  doorX: 3,  doorY: 14, label: 'Maison 7',  occupied: false },
  { id: 8,  doorX: 17, doorY: 14, label: 'Maison 8',  occupied: false },
  { id: 9,  doorX: 20, doorY: 14, label: 'Maison 9',  occupied: false },
  { id: 10, doorX: 23, doorY: 14, label: 'Maison 10', occupied: false },
  { id: 11, doorX: 26, doorY: 14, label: 'Maison 11', occupied: false },
  // Sud (rangée 20-21)
  { id: 12, doorX: 3,  doorY: 21, label: 'Maison 12', occupied: false },
  { id: 13, doorX: 17, doorY: 21, label: 'Maison 13', occupied: false },
  { id: 14, doorX: 20, doorY: 21, label: 'Maison 14', occupied: false },
  { id: 15, doorX: 23, doorY: 21, label: 'Maison 15', occupied: false },
  { id: 16, doorX: 26, doorY: 21, label: 'Maison 16', occupied: false },
  // Terrains libres (expansion)
  { id: 17, doorX: 26, doorY: 3,  label: 'Terrain 17', occupied: false },
  { id: 18, doorX: 6,  doorY: 21, label: 'Terrain 18', occupied: false },
  { id: 19, doorX: 9,  doorY: 21, label: 'Terrain 19', occupied: false },
  { id: 20, doorX: 12, doorY: 21, label: 'Terrain 20', occupied: false },
];

export function getNextAvailableHouse(): HousePosition | null {
  return HOUSES.find(h => !h.occupied) || null;
}

// ── MAP GENERATION ─────────────────────────

function placeHouse(map: number[][], x: number, y: number): void {
  // 2×2 block: WW on top, WD on bottom
  if (x + 1 < MAP_WIDTH && y + 1 < MAP_HEIGHT) {
    map[y][x] = TILE.WALL;     map[y][x + 1] = TILE.WALL;
    map[y + 1][x] = TILE.WALL; map[y + 1][x + 1] = TILE.DOOR;
  }
}

function placeShop(map: number[][], x: number, y: number): void {
  if (x + 1 < MAP_WIDTH && y + 1 < MAP_HEIGHT) {
    map[y][x] = TILE.SHOP_WALL;     map[y][x + 1] = TILE.SHOP_WALL;
    map[y + 1][x] = TILE.SHOP_WALL; map[y + 1][x + 1] = TILE.SHOP_DOOR;
  }
}

export function generateDefaultMap(): number[][] {
  const map: number[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array(MAP_WIDTH).fill(TILE.GRASS)
  );

  // ── Bordures d'arbres ──
  for (let x = 0; x < MAP_WIDTH; x++) {
    map[0][x] = TILE.TREE;
    map[MAP_HEIGHT - 1][x] = TILE.TREE;
  }
  for (let y = 0; y < MAP_HEIGHT; y++) {
    map[y][0] = TILE.TREE;
    map[y][MAP_WIDTH - 1] = TILE.TREE;
  }

  // ── Chemin principal (vertical, colonne 14) ──
  for (let y = 0; y < MAP_HEIGHT; y++) {
    map[y][14] = TILE.PATH;
  }

  // ── Routes est-ouest (rangées 5 et 11) ──
  for (let x = 1; x < MAP_WIDTH - 1; x++) {
    map[5][x] = TILE.ROAD;
    map[11][x] = TILE.ROAD;
  }
  // Croisements
  map[5][14] = TILE.PATH;
  map[11][14] = TILE.PATH;

  // ── Maisons Nord (rangée 2-3) ──
  placeHouse(map, 2, 2);   // Maison 1 → porte (3,3)
  placeHouse(map, 5, 2);   // Maison 2 → porte (6,3)
  placeHouse(map, 8, 2);   // Maison 3 → porte (9,3)
  placeHouse(map, 16, 2);  // Maison 4 → porte (17,3)
  placeHouse(map, 19, 2);  // Maison 5 → porte (20,3)
  placeHouse(map, 22, 2);  // Maison 6 → porte (23,3)

  // Boîtes aux lettres nord
  map[4][3] = TILE.MAILBOX;  map[4][6] = TILE.MAILBOX;
  map[4][9] = TILE.MAILBOX;  map[4][17] = TILE.MAILBOX;
  map[4][20] = TILE.MAILBOX; map[4][23] = TILE.MAILBOX;

  // ── Parc Central (rangées 7-9) ──
  map[8][12] = TILE.FOUNTAIN;
  // Arbres du parc
  map[7][7] = TILE.TREE;  map[7][21] = TILE.TREE;
  map[9][7] = TILE.TREE;  map[9][21] = TILE.TREE;
  map[8][5] = TILE.TREE;  map[8][23] = TILE.TREE;
  // Bancs
  map[7][10] = TILE.BENCH; map[7][18] = TILE.BENCH;
  map[9][10] = TILE.BENCH; map[9][18] = TILE.BENCH;
  // Jardin communautaire
  map[7][2] = TILE.GARDEN; map[7][3] = TILE.GARDEN;
  map[8][2] = TILE.GARDEN; map[8][3] = TILE.GARDEN;
  // Fleurs
  map[7][25] = TILE.FLOWERS; map[8][25] = TILE.FLOWERS;
  map[9][25] = TILE.FLOWERS;

  // ── Section Milieu: Maisons + Commerces (rangée 13-14) ──
  placeHouse(map, 2, 13);   // Maison 7 → porte (3,14)
  placeShop(map, 5, 13);    // Boulangerie → porte (6,14)
  placeShop(map, 8, 13);    // Épicerie → porte (9,14)
  placeHouse(map, 16, 13);  // Maison 8
  placeHouse(map, 19, 13);  // Maison 9
  placeHouse(map, 22, 13);  // Maison 10
  placeHouse(map, 25, 13);  // Maison 11

  // Boîtes aux lettres milieu
  map[15][3] = TILE.MAILBOX;
  map[15][17] = TILE.MAILBOX; map[15][20] = TILE.MAILBOX;
  map[15][23] = TILE.MAILBOX; map[15][26] = TILE.MAILBOX;

  // ── Rivière (rangées 17-18) ──
  for (let x = 8; x <= 20; x++) map[17][x] = TILE.WATER;
  for (let x = 7; x <= 21; x++) map[18][x] = TILE.WATER;
  // Pont au centre
  map[17][14] = TILE.BRIDGE;
  map[18][14] = TILE.BRIDGE;

  // ── Maisons Sud (rangée 20-21) ──
  placeHouse(map, 2, 20);   // Maison 12
  placeHouse(map, 16, 20);  // Maison 13
  placeHouse(map, 19, 20);  // Maison 14
  placeHouse(map, 22, 20);  // Maison 15
  placeHouse(map, 25, 20);  // Maison 16

  // Boîtes aux lettres sud
  map[22][3] = TILE.MAILBOX;
  map[22][17] = TILE.MAILBOX; map[22][20] = TILE.MAILBOX;
  map[22][23] = TILE.MAILBOX; map[22][26] = TILE.MAILBOX;

  // ── Lampadaires ──
  map[3][12] = TILE.LAMP;  map[3][16] = TILE.LAMP;
  map[6][7] = TILE.LAMP;   map[6][21] = TILE.LAMP;
  map[10][10] = TILE.LAMP;  map[10][18] = TILE.LAMP;
  map[12][7] = TILE.LAMP;  map[12][21] = TILE.LAMP;
  map[16][10] = TILE.LAMP;  map[16][18] = TILE.LAMP;
  map[19][12] = TILE.LAMP;  map[19][16] = TILE.LAMP;

  // ── Fleurs décoratives ──
  map[1][3] = TILE.FLOWERS;  map[1][26] = TILE.FLOWERS;
  map[10][2] = TILE.FLOWERS; map[10][27] = TILE.FLOWERS;
  map[22][6] = TILE.FLOWERS; map[22][27] = TILE.FLOWERS;
  map[12][3] = TILE.FLOWERS; map[16][26] = TILE.FLOWERS;

  return map;
}

// ── WEATHER PROBABILITIES BY SEASON ────────

export const WEATHER_WEIGHTS: Record<string, Record<string, number>> = {
  spring: { sunny: 3, cloudy: 3, rainy: 3, foggy: 1, snowy: 0 },
  summer: { sunny: 6, cloudy: 2, rainy: 1, foggy: 0, snowy: 0 },
  autumn: { sunny: 2, cloudy: 4, rainy: 3, foggy: 2, snowy: 0 },
  winter: { sunny: 1, cloudy: 3, rainy: 1, foggy: 2, snowy: 4 },
};

// ── DAY PHASE LOGIC ────────────────────────

export function getDayPhase(hours: number): 'dawn' | 'morning' | 'noon' | 'afternoon' | 'evening' | 'night' {
  if (hours >= 5 && hours < 7) return 'dawn';
  if (hours >= 7 && hours < 12) return 'morning';
  if (hours >= 12 && hours < 14) return 'noon';
  if (hours >= 14 && hours < 18) return 'afternoon';
  if (hours >= 18 && hours < 21) return 'evening';
  return 'night';
}

export function getDayPhaseOverlayAlpha(hours: number, minutes: number): number {
  const t = hours + minutes / 60;
  if (t >= 7 && t <= 18) return 0;         // Plein jour
  if (t >= 21 || t <= 4) return 0.55;      // Nuit
  if (t > 18 && t < 21) return (t - 18) / 3 * 0.55; // Crépuscule
  return (1 - (t - 4) / 3) * 0.55;        // Aube
}

// ── MAX CONVERSATIONS PER DAY ──────────────
export const MAX_CONVERSATIONS_PER_DAY = 3;
export const CONVERSATION_COOLDOWN_TICKS = 4; // ~2h virtuelles (30min/tick)
