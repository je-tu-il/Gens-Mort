import { WorldState, WorldEvent } from '../types';

export function generateEvents(world: WorldState): WorldEvent[] {
  const events: WorldEvent[] = [];
  
  if (Math.random() < 0.05) {
    events.push({
      id: `evt_${Date.now()}`,
      type: 'ambient',
      description: 'Un vent doux souffle dans les arbres.',
      x: 15,
      y: 12,
      radius: 10,
      remainingTicks: 10
    });
  }
  
  return events;
}
