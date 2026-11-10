import fs from 'fs';
import path from 'path';
import { AvatarState, PlayerMessage } from '../types';

// Global in-memory state
let globalState: AvatarState[] | null = null;
let globalMessages: PlayerMessage[] = [];
let virtualMinutes = 8 * 60; // Start at 08:00 AM

function getVirtualTimeStr() {
  const h = Math.floor(virtualMinutes / 60) % 24;
  const m = virtualMinutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function getState() {
  if (!globalState) {
    // Initial load from JSON
    const avatarsDir = path.join(process.cwd(), 'data', 'avatars');
    if (!fs.existsSync(avatarsDir)) {
      globalState = [];
      return { avatars: globalState, time: getVirtualTimeStr(), messages: globalMessages };
    }
    const folders = fs.readdirSync(avatarsDir);
    globalState = folders.map(folder => {
      const profile = JSON.parse(fs.readFileSync(path.join(avatarsDir, folder, 'profile.json'), 'utf-8'));
      return {
        id: profile.id,
        folder: folder,
        name: profile.name,
        x: profile.baseCoordinates.x,
        y: profile.baseCoordinates.y,
        dialogue: "",
        action: "Attend",
        texturePath: profile.texturePath || "https://pixijs.com/assets/bunny.png"
      };
    });
  }
  return { avatars: globalState, time: getVirtualTimeStr(), messages: globalMessages };
}

export function addPlayerMessage(msg: PlayerMessage) {
  globalMessages.push(msg);
}

export function updateState(newStates: Partial<AvatarState>[]) {
  if (!globalState) return;
  newStates.forEach(newState => {
    const idx = globalState!.findIndex(a => a.id === newState.id);
    if (idx !== -1) {
      globalState![idx] = { ...globalState![idx], ...newState };
    }
  });
}

export function advanceTime() {
  virtualMinutes += 30; // 30 minutes pass each tick
  // Décrémenter la durée de vie des messages
  globalMessages = globalMessages.map(m => ({ ...m, activeTicks: m.activeTicks - 1 })).filter(m => m.activeTicks > 0);
  return getVirtualTimeStr();
}
