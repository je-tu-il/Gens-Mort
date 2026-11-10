import { Point } from './pathfinding';
import { isWalkable } from '../worldConfig';

export function findTilesOfType(map: number[][], tileId: number): Point[] {
  const tiles: Point[] = [];
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x] === tileId) {
        tiles.push({ x, y });
      }
    }
  }
  return tiles;
}

export function getRandomWalkableNearby(map: number[][], startX: number, startY: number, radius: number): Point {

  let attempts = 0;
  while (attempts < 20) {
    const rx = startX + Math.floor(Math.random() * (radius * 2 + 1)) - radius;
    const ry = startY + Math.floor(Math.random() * (radius * 2 + 1)) - radius;
    if (isWalkable(map, rx, ry)) {
      return { x: rx, y: ry };
    }
    attempts++;
  }
  return { x: startX, y: startY };
}
