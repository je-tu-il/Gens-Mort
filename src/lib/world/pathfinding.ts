import { isWalkable as checkWalkable } from '../worldConfig';

export interface Point {
  x: number;
  y: number;
}

interface Node {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

export function findPath(map: number[][], startX: number, startY: number, endX: number, endY: number): Point[] {
  if (startX === endX && startY === endY) return [];

  const isWalkable = (x: number, y: number) => checkWalkable(map, x, y);

  if (!isWalkable(endX, endY)) {
    // If target is an obstacle (e.g. house), find the nearest walkable tile to it
    const nearby = getWalkableNeighbors(map, endX, endY, isWalkable);
    if (nearby.length > 0) {
      endX = nearby[0].x;
      endY = nearby[0].y;
    } else {
      return [];
    }
  }

  const openList: Node[] = [];
  const closedList: boolean[][] = Array.from({ length: map.length }, () => Array(map[0].length).fill(false));

  const startNode: Node = { x: startX, y: startY, g: 0, h: heuristic(startX, startY, endX, endY), f: 0, parent: null };
  startNode.f = startNode.g + startNode.h;
  openList.push(startNode);

  let iterations = 0;
  const MAX_ITERATIONS = 500; // safety limit

  while (openList.length > 0 && iterations < MAX_ITERATIONS) {
    iterations++;
    
    // Sort by lowest f
    openList.sort((a, b) => a.f - b.f);
    const currentNode = openList.shift()!;
    closedList[currentNode.y][currentNode.x] = true;

    // Reached destination
    if (currentNode.x === endX && currentNode.y === endY) {
      const path: Point[] = [];
      let current: Node | null = currentNode;
      while (current) {
        path.push({ x: current.x, y: current.y });
        current = current.parent;
      }
      path.reverse();
      if (path.length > 0 && path[0].x === startX && path[0].y === startY) {
        path.shift();
      }
      return path;
    }

    const neighbors = getNeighbors(currentNode.x, currentNode.y);
    for (const neighbor of neighbors) {
      if (!isWalkable(neighbor.x, neighbor.y) || closedList[neighbor.y][neighbor.x]) {
        continue;
      }

      const gCost = currentNode.g + 1;
      const hCost = heuristic(neighbor.x, neighbor.y, endX, endY);
      const fCost = gCost + hCost;

      const existingNode = openList.find(n => n.x === neighbor.x && n.y === neighbor.y);
      if (existingNode) {
        if (gCost < existingNode.g) {
          existingNode.g = gCost;
          existingNode.f = fCost;
          existingNode.parent = currentNode;
        }
      } else {
        openList.push({
          x: neighbor.x,
          y: neighbor.y,
          g: gCost,
          h: hCost,
          f: fCost,
          parent: currentNode
        });
      }
    }
  }

  return [];
}

function heuristic(x1: number, y1: number, x2: number, y2: number): number {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2); // Manhattan distance
}

function getNeighbors(x: number, y: number): Point[] {
  return [
    { x: x, y: y - 1 },
    { x: x, y: y + 1 },
    { x: x - 1, y: y },
    { x: x + 1, y: y }
  ];
}

function getWalkableNeighbors(map: number[][], x: number, y: number, isWalkable: (x: number, y: number) => boolean): Point[] {
  return getNeighbors(x, y).filter(p => isWalkable(p.x, p.y));
}
