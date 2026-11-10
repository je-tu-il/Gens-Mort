import { AvatarRuntime, Weather, Mood, SpriteConfig } from '../../lib/types';
import { MAP_WIDTH, MAP_HEIGHT, TILE_SIZE, TILE } from '../../lib/worldConfig';

export function renderTileMap(
  ctx: CanvasRenderingContext2D, 
  map: number[][], 
  camera: {x: number, y: number, zoom: number},
  worldHours: number = 12
) {
  // Ensure crisp retro pixel art rendering
  ctx.imageSmoothingEnabled = false;

  const startX = Math.max(0, Math.floor(-camera.x / (TILE_SIZE * camera.zoom)));
  const startY = Math.max(0, Math.floor(-camera.y / (TILE_SIZE * camera.zoom)));
  const endX = Math.min(MAP_WIDTH, startX + Math.ceil(ctx.canvas.width / (TILE_SIZE * camera.zoom)) + 1);
  const endY = Math.min(MAP_HEIGHT, startY + Math.ceil(ctx.canvas.height / (TILE_SIZE * camera.zoom)) + 1);
  const time = Date.now();
  const isNightOrDusk = worldHours >= 19 || worldHours < 7;

  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const tileId = map[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      // Base background for ground tiles (Lush pastoral meadow)
      if (
        tileId === TILE.GRASS || 
        tileId === TILE.TREE || 
        tileId === TILE.FLOWERS || 
        tileId === TILE.GARDEN || 
        tileId === TILE.BENCH || 
        tileId === TILE.MAILBOX || 
        tileId === TILE.LAMP
      ) {
        // Soft pasture green
        ctx.fillStyle = '#73ab48';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        // Organic grass tufts and clover pattern
        const seed = (x * 37 + y * 59);
        if (seed % 4 === 0) {
          ctx.fillStyle = '#83bd54';
          ctx.fillRect(px + 4, py + 6, 2, 4);
          ctx.fillRect(px + 6, py + 8, 2, 3);
          ctx.fillRect(px + 20, py + 18, 3, 2);
        } else if (seed % 7 === 0) {
          ctx.fillStyle = '#65973c';
          ctx.fillRect(px + 14, py + 12, 3, 2);
          ctx.fillRect(px + 16, py + 10, 2, 3);
        }
        // Tiny wild clover/daisies in grass
        if (seed % 13 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 10, py + 22, 2, 2);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px + 12, py + 22, 1, 1);
        }
      }

      // Tile-specific rendering
      switch (tileId) {
        case TILE.PATH: {
          // Warm dirt/gravel trail with soft edges
          ctx.fillStyle = '#dec5a3';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Darker dirt texture
          ctx.fillStyle = '#cca982';
          ctx.fillRect(px + 3, py + 5, 4, 3);
          ctx.fillRect(px + 18, py + 14, 5, 3);
          ctx.fillRect(px + 8, py + 24, 4, 2);
          // Tiny smooth pebbles
          ctx.fillStyle = '#a98763';
          ctx.fillRect(px + 24, py + 8, 2, 2);
          ctx.fillRect(px + 12, py + 18, 2, 2);
          break;
        }

        case TILE.ROAD: {
          // Authentic beveled cobblestones
          ctx.fillStyle = '#868994';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Mortar / grout lines
          ctx.fillStyle = '#5c5f6a';
          ctx.fillRect(px, py + 15, TILE_SIZE, 2);
          ctx.fillRect(px + 15, py, 2, TILE_SIZE);
          // Stone blocks highlights (top-left bevel)
          ctx.fillStyle = '#9ea1ad';
          ctx.fillRect(px + 2, py + 2, 12, 2);
          ctx.fillRect(px + 2, py + 2, 2, 11);
          ctx.fillRect(px + 18, py + 2, 12, 2);
          ctx.fillRect(px + 18, py + 2, 2, 11);
          ctx.fillRect(px + 2, py + 18, 12, 2);
          ctx.fillRect(px + 2, py + 18, 2, 11);
          ctx.fillRect(px + 18, py + 18, 12, 2);
          ctx.fillRect(px + 18, py + 18, 2, 11);
          break;
        }

        case TILE.WATER: {
          // Flowing shimmering river
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Flowing ripples (animated sine wave)
          const waveOff = Math.sin(time / 450 + x * 0.8 + y * 0.4) * 3;
          const waveOff2 = Math.cos(time / 400 + x * 0.6 - y * 0.3) * 3;
          ctx.fillStyle = '#60a5fa';
          ctx.fillRect(px + 2, py + 7 + waveOff, 18, 3);
          ctx.fillRect(px + 12, py + 19 + waveOff2, 16, 3);
          // White sun glints on crests
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(px + 8, py + 8 + waveOff, 6, 1);
          ctx.fillRect(px + 18, py + 20 + waveOff2, 5, 1);
          // Shore edge soft foam
          ctx.fillStyle = 'rgba(219, 234, 254, 0.3)';
          ctx.fillRect(px, py, TILE_SIZE, 2);
          break;
        }

        case TILE.BRIDGE: {
          // Wooden arched bridge over the river
          ctx.fillStyle = '#2563eb'; // river below
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Bridge timber body
          ctx.fillStyle = '#8f5c35';
          ctx.fillRect(px, py + 3, TILE_SIZE, TILE_SIZE - 6);
          // Timber planks
          ctx.fillStyle = '#6e4321';
          for (let p = 6; p < TILE_SIZE; p += 6) {
            ctx.fillRect(px, py + p, TILE_SIZE, 1.5);
          }
          // Bridge guardrail posts and railing
          ctx.fillStyle = '#543217';
          ctx.fillRect(px, py + 2, TILE_SIZE, 3);
          ctx.fillRect(px, py + TILE_SIZE - 5, TILE_SIZE, 3);
          ctx.fillStyle = '#a67246';
          ctx.fillRect(px + 4, py + 1, 3, 5);
          ctx.fillRect(px + 14, py + 1, 3, 5);
          ctx.fillRect(px + 24, py + 1, 3, 5);
          ctx.fillRect(px + 4, py + TILE_SIZE - 6, 3, 5);
          ctx.fillRect(px + 14, py + TILE_SIZE - 6, 3, 5);
          ctx.fillRect(px + 24, py + TILE_SIZE - 6, 3, 5);
          break;
        }

        case TILE.WALL: {
          // Cozy European cottage roof with shingles
          ctx.fillStyle = '#b94435'; // Terracotta red clay tiles
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Tile rows & texture
          ctx.fillStyle = '#943123';
          ctx.fillRect(px, py + 6, TILE_SIZE, 2);
          ctx.fillRect(px, py + 14, TILE_SIZE, 2);
          ctx.fillRect(px, py + 22, TILE_SIZE, 2);
          // Roof highlights
          ctx.fillStyle = '#d45a4a';
          ctx.fillRect(px + 4, py + 2, 8, 2);
          ctx.fillRect(px + 18, py + 10, 10, 2);
          ctx.fillRect(px + 6, py + 18, 8, 2);

          // Chimney smoke if house top
          if ((x * 13 + y * 7) % 3 === 0) {
            // Little brick chimney
            ctx.fillStyle = '#78350f';
            ctx.fillRect(px + 22, py - 4, 6, 8);
            ctx.fillStyle = '#451a03';
            ctx.fillRect(px + 21, py - 6, 8, 2);
            // Smoke puff
            const smokeY = (time / 100) % 20;
            const smokeAlpha = Math.max(0, 1 - smokeY / 20) * 0.45;
            ctx.fillStyle = `rgba(255, 255, 255, ${smokeAlpha})`;
            ctx.beginPath();
            ctx.arc(px + 25 + Math.sin(time / 300) * 3, py - 8 - smokeY, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          // Cozy multi-paned window
          const winX = px + 8;
          const winY = py + 9;
          const winW = 15;
          const winH = 12;

          if (isNightOrDusk) {
            // Warm golden glowing light inside!
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(winX, winY, winW, winH);
            // Soft warm light glow cast around
            const grad = ctx.createRadialGradient(winX + 7, winY + 6, 2, winX + 7, winY + 6, 22);
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
            grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(winX + 7, winY + 6, 22, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Daylight sky reflection
            ctx.fillStyle = '#bfdbfe';
            ctx.fillRect(winX, winY, winW, winH);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(winX + 2, winY + 2, 4, 3);
          }

          // Window wooden frame & crossbars
          ctx.strokeStyle = '#543217';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(winX, winY, winW, winH);
          ctx.beginPath();
          ctx.moveTo(winX + 7.5, winY); ctx.lineTo(winX + 7.5, winY + winH);
          ctx.moveTo(winX, winY + 6); ctx.lineTo(winX + winW, winY + 6);
          ctx.stroke();

          // Flower planter box under window!
          ctx.fillStyle = '#5c3317';
          ctx.fillRect(winX - 1, winY + winH, winW + 2, 3.5);
          // Blooming pink/red geraniums
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(winX + 1, winY + winH - 1, 3, 2);
          ctx.fillRect(winX + 9, winY + winH - 1, 3, 2);
          ctx.fillStyle = '#ec4899';
          ctx.fillRect(winX + 5, winY + winH - 1, 3, 2);
          ctx.fillRect(winX + 13, winY + winH - 1, 2, 2);
          break;
        }

        case TILE.DOOR: {
          // Half-timbered cream wall and arched wooden door
          ctx.fillStyle = '#f5eedb'; // Plaster wall
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Dark timber beams
          ctx.fillStyle = '#5c3924';
          ctx.fillRect(px, py, 4, TILE_SIZE);
          ctx.fillRect(px + TILE_SIZE - 4, py, 4, TILE_SIZE);
          ctx.fillRect(px, py, TILE_SIZE, 3);

          // Arched door
          const doorX = px + 6;
          const doorY = py + 4;
          const doorW = 20;
          const doorH = 28;

          // Door frame
          ctx.fillStyle = '#452512';
          ctx.fillRect(doorX - 1, doorY, doorW + 2, doorH);
          // Door planks
          ctx.fillStyle = '#854d24';
          ctx.fillRect(doorX + 1, doorY + 1, doorW - 2, doorH - 1);
          // Wood planks lines
          ctx.fillStyle = '#5c3317';
          ctx.fillRect(doorX + 6, doorY + 2, 1, doorH - 2);
          ctx.fillRect(doorX + 13, doorY + 2, 1, doorH - 2);
          // Black iron door hinges
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(doorX + 1, doorY + 6, 5, 2);
          ctx.fillRect(doorX + 1, doorY + 18, 5, 2);
          // Brass round door knob
          ctx.fillStyle = '#facc15';
          ctx.fillRect(doorX + 15, doorY + 14, 3, 3);
          // Stone step threshold
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(doorX - 2, doorY + doorH - 2, doorW + 4, 3);
          break;
        }

        case TILE.SHOP_WALL: {
          // Village Commerce (Boulangerie / Épicerie)
          ctx.fillStyle = '#faebd7';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          // Scalloped striped awning
          for (let s = 0; s < TILE_SIZE; s += 8) {
            ctx.fillStyle = (s / 8) % 2 === 0 ? '#dc2626' : '#ffffff';
            ctx.fillRect(px + s, py, 8, 12);
            // Shadow under awning
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.fillRect(px + s, py + 12, 8, 2);
          }

          // Large bakery display window
          ctx.fillStyle = isNightOrDusk ? '#fef08a' : '#dbeafe';
          ctx.fillRect(px + 5, py + 16, 22, 13);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 5, py + 16, 22, 13);
          // Golden bread basket inside
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px + 8, py + 22, 16, 5);
          break;
        }

        case TILE.SHOP_DOOR: {
          // Shop entrance with glass door & welcome mat
          ctx.fillStyle = '#faebd7';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          // Timber beams
          ctx.fillStyle = '#5c3924';
          ctx.fillRect(px, py, 3, TILE_SIZE);
          ctx.fillRect(px + TILE_SIZE - 3, py, 3, TILE_SIZE);

          // Door
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 5, py + 3, 22, 29);
          // Glass panel in shop door
          ctx.fillStyle = isNightOrDusk ? '#fef08a' : '#bae6fd';
          ctx.fillRect(px + 8, py + 6, 16, 14);
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 8, py + 6, 16, 14);
          // Door handle
          ctx.fillStyle = '#facc15';
          ctx.fillRect(px + 20, py + 21, 3, 2);
          // Green welcome mat
          ctx.fillStyle = '#15803d';
          ctx.fillRect(px + 4, py + 28, 24, 4);
          break;
        }

        case TILE.TREE: {
          // Volumetric fluffy tree with depth shading & subtle breeze
          const sway = Math.sin(time / 900 + x * 0.5) * 1.5;

          // Shadow on grass
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 27, 10, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          // Trunk with bark texture
          ctx.fillStyle = '#5c381c';
          ctx.fillRect(px + 13, py + 16, 6, 12);
          ctx.fillStyle = '#3d2410';
          ctx.fillRect(px + 13, py + 16, 2, 12);

          // Canopy - Layer 1: Deep forest shadow
          ctx.fillStyle = '#265e2a';
          ctx.beginPath();
          ctx.arc(px + 16 + sway, py + 12, 13, 0, Math.PI * 2);
          ctx.fill();

          // Canopy - Layer 2: Mid-tone lush green
          ctx.fillStyle = '#3c8f40';
          ctx.beginPath();
          ctx.arc(px + 15 + sway, py + 10, 11, 0, Math.PI * 2);
          ctx.fill();

          // Canopy - Layer 3: Sunny leaf highlight
          ctx.fillStyle = '#65c46b';
          ctx.beginPath();
          ctx.arc(px + 13 + sway, py + 7, 7, 0, Math.PI * 2);
          ctx.fill();
          break;
        }

        case TILE.BENCH: {
          // Park bench
          // Bench legs
          ctx.fillStyle = '#334155';
          ctx.fillRect(px + 5, py + 18, 3, 9);
          ctx.fillRect(px + 24, py + 18, 3, 9);
          // Wood seat & backrest
          ctx.fillStyle = '#9c6634';
          ctx.fillRect(px + 3, py + 16, 26, 5);
          ctx.fillRect(px + 3, py + 10, 26, 4);
          // Slats highlight
          ctx.fillStyle = '#b87c47';
          ctx.fillRect(px + 4, py + 11, 24, 1.5);
          ctx.fillRect(px + 4, py + 17, 24, 1.5);
          break;
        }

        case TILE.FOUNTAIN: {
          // Ornate stone fountain with clear animated water
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 24, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          // Outer stone basin
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 18, 14, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 16, 12, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          // Inner water pool
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 16, 10, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Water jet spray
          const spray = Math.sin(time / 180) * 2.5;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 15, py + 5 + spray, 2, 9);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.fillRect(px + 13, py + 4 + spray, 6, 2);
          break;
        }

        case TILE.MAILBOX: {
          // Village mailbox
          ctx.fillStyle = '#475569';
          ctx.fillRect(px + 14, py + 16, 4, 14);
          ctx.fillStyle = '#dc2626'; // Red mailbox
          ctx.fillRect(px + 10, py + 7, 12, 11);
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(px + 10, py + 15, 12, 3);
          ctx.fillStyle = '#fef08a'; // Letter slot
          ctx.fillRect(px + 12, py + 10, 8, 2);
          break;
        }

        case TILE.LAMP: {
          // Victorian wrought iron street lamp post
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(px + 14, py + 9, 4, 21);
          ctx.fillRect(px + 11, py + 28, 10, 4);
          ctx.fillRect(px + 12, py + 4, 8, 7);

          if (isNightOrDusk) {
            // Glowing lantern glass
            ctx.fillStyle = '#fde047';
            ctx.fillRect(px + 13, py + 5, 6, 5);

            // Warm radial ambient light pool on the ground
            const grad = ctx.createRadialGradient(px + 16, py + 18, 4, px + 16, py + 18, 36);
            grad.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
            grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(px + 16, py + 18, 36, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(px + 13, py + 5, 6, 5);
          }
          break;
        }

        case TILE.GARDEN: {
          // Rich tilled soil garden plot
          ctx.fillStyle = '#4a3321';
          ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#382517';
          ctx.fillRect(px + 4, py + 8, TILE_SIZE - 8, 2);
          ctx.fillRect(px + 4, py + 16, TILE_SIZE - 8, 2);
          ctx.fillRect(px + 4, py + 24, TILE_SIZE - 8, 2);

          // Fresh green sprouts & carrots
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(px + 7, py + 5, 4, 4);
          ctx.fillRect(px + 17, py + 5, 4, 4);
          ctx.fillRect(px + 11, py + 13, 5, 4);
          ctx.fillRect(px + 21, py + 21, 4, 4);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(px + 9, py + 22, 3, 3);
          break;
        }

        case TILE.FLOWERS: {
          // Colorful flower bed
          const flowerPalette = ['#f43f5e', '#a855f7', '#38bdf8', '#fbbf24', '#ec4899'];
          const spots = [
            { x: 6, y: 7, c: 0 },
            { x: 20, y: 8, c: 1 },
            { x: 13, y: 15, c: 2 },
            { x: 7, y: 22, c: 3 },
            { x: 21, y: 22, c: 4 },
          ];
          for (const s of spots) {
            ctx.fillStyle = '#15803d';
            ctx.fillRect(px + s.x + 1, py + s.y + 2, 2, 4);
            ctx.fillStyle = flowerPalette[s.c];
            ctx.beginPath();
            ctx.arc(px + s.x + 2, py + s.y + 1, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(px + s.x + 1, py + s.y, 2, 2);
          }
          break;
        }
      }
    }
  }
}

export function renderAvatars(
  ctx: CanvasRenderingContext2D, 
  avatars: AvatarRuntime[], 
  selectedId: string | null,
  time: number
) {
  // Sort avatars by Y position for proper isometric depth layering
  const sorted = [...avatars].sort((a, b) => a.y - b.y);

  for (const avatar of sorted) {
    const rx = avatar.x * TILE_SIZE;
    const ry = avatar.y * TILE_SIZE;
    const isSelected = avatar.id === selectedId;
    const dir = avatar.direction || 'down';
    const isWalking = avatar.avatarState === 'walking';
    const isResting = avatar.avatarState === 'resting';
    const isAnimal = avatar.spriteConfig?.isAnimal || avatar.slug === 'chat';

    // Walk step rhythm (synced with actual movement speed)
    const walkCycle = isWalking ? Math.sin(time / 110) : 0;
    const stepBob = isWalking ? Math.abs(walkCycle) * 1.5 : 0;

    // 1. Soft character shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(rx + 16, ry + 27, isAnimal ? 11 : 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Selection Ring / Halo
    if (isSelected) {
      const pulse = Math.sin(time / 180) * 2;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(rx + 16, ry + 27, 14 + pulse, 6 + pulse / 2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Bouncing pointer marker
      const arrowBounce = Math.sin(time / 220) * 3;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(rx + 16, ry - 18 + arrowBounce);
      ctx.lineTo(rx + 11, ry - 25 + arrowBounce);
      ctx.lineTo(rx + 21, ry - 25 + arrowBounce);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Render Sprite
    if (isAnimal) {
      renderAnimalSprite(ctx, rx, ry - stepBob, avatar, time, dir, isWalking, isResting);
    } else {
      renderHumanSprite(ctx, rx, ry - stepBob, avatar, time, dir, isWalking, isResting, walkCycle);
    }

    // 4. Name Tag Banner
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    
    const nameWidth = ctx.measureText(avatar.name).width;
    ctx.fillStyle = isSelected ? 'rgba(245, 158, 11, 0.9)' : 'rgba(15, 23, 42, 0.75)';
    ctx.beginPath();
    ctx.roundRect(rx + 16 - nameWidth / 2 - 5, ry - 18, nameWidth + 10, 15, 4);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(avatar.name, rx + 16, ry - 6);

    // 5. Overhead Emote Badge
    renderOverheadEmote(ctx, rx + 16, ry - 24, avatar, time);

    // 6. Dialogue Bubble
    if (avatar.dialogue && avatar.dialogueTimer > 0) {
      renderSpeechBubble(ctx, rx + 16, ry - 32, avatar.dialogue);
    }
  }
}

function renderHumanSprite(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  avatar: AvatarRuntime,
  time: number,
  dir: 'up' | 'down' | 'left' | 'right',
  isWalking: boolean,
  isResting: boolean,
  walkCycle: number
) {
  const palette = avatar.spriteConfig?.palette || { hair: '#4b5563', skin: '#fcd34d', clothes: '#3b82f6', pants: '#1e293b' };
  const hairStyle = avatar.spriteConfig?.hairStyle || 'short';
  const accessory = avatar.spriteConfig?.accessory || 'none';
  const skinColor = palette.skin || '#fcd34d';
  const clothesColor = palette.clothes || '#3b82f6';
  const pantsColor = palette.pants || '#1e293b';
  const hairColor = palette.hair || '#4b5563';

  // 1. Feet & Legs (Smooth 60 FPS Stepping Cycle)
  if (!isResting) {
    ctx.fillStyle = pantsColor;
    const lLegOff = isWalking ? walkCycle * 3.5 : 0;
    const rLegOff = isWalking ? -walkCycle * 3.5 : 0;

    if (dir === 'left' || dir === 'right') {
      // Profile legs
      ctx.fillRect(rx + 11 + lLegOff, ry + 21, 5, 7);
      ctx.fillStyle = '#0f172a'; // shoes
      ctx.fillRect(rx + 10 + lLegOff, ry + 26, 6, 3);
    } else {
      // Front or Back legs
      ctx.fillRect(rx + 10, ry + 21 + lLegOff, 4, 7);
      ctx.fillRect(rx + 18, ry + 21 + rLegOff, 4, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(rx + 9, ry + 26 + lLegOff, 5, 3);
      ctx.fillRect(rx + 18, ry + 26 + rLegOff, 5, 3);
    }
  } else {
    // Resting/Sleeping tucked legs
    ctx.fillStyle = pantsColor;
    ctx.fillRect(rx + 8, ry + 23, 16, 5);
  }

  // 2. Torso & Knitwear Clothes
  ctx.fillStyle = clothesColor;
  ctx.fillRect(rx + 8, ry + 12, 16, 11);

  // Clothing details (collar, buttons, profile seams)
  if (dir !== 'up') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(rx + 15, ry + 12, 2, 7);
  }

  // 3. Arms & Hands
  ctx.fillStyle = clothesColor;
  const armSwing = isWalking ? walkCycle * 2.5 : 0;

  if (dir === 'left') {
    ctx.fillRect(rx + 11 + armSwing, ry + 13, 4, 7);
    ctx.fillStyle = skinColor;
    ctx.fillRect(rx + 11 + armSwing, ry + 19, 4, 2.5);
  } else if (dir === 'right') {
    ctx.fillRect(rx + 17 - armSwing, ry + 13, 4, 7);
    ctx.fillStyle = skinColor;
    ctx.fillRect(rx + 17 - armSwing, ry + 19, 4, 2.5);
  } else {
    // Both arms
    ctx.fillRect(rx + 5, ry + 13 - armSwing, 3, 7);
    ctx.fillRect(rx + 24, ry + 13 + armSwing, 3, 7);
    ctx.fillStyle = skinColor;
    ctx.fillRect(rx + 5, ry + 19 - armSwing, 3, 2.5);
    ctx.fillRect(rx + 24, ry + 19 + armSwing, 3, 2.5);
  }

  // 4. Head & Face
  ctx.fillStyle = skinColor;
  ctx.fillRect(rx + 9, ry + 3, 14, 11);

  if (dir !== 'up') {
    // Natural soft blink every ~3.8 seconds
    const isBlinking = (time % 3800) < 180 || isResting;

    if (isBlinking || isResting) {
      // Peaceful closed curved eyes `_ _`
      ctx.fillStyle = '#475569';
      if (dir === 'left') {
        ctx.fillRect(rx + 10, ry + 8, 3, 1.5);
      } else if (dir === 'right') {
        ctx.fillRect(rx + 19, ry + 8, 3, 1.5);
      } else {
        ctx.fillRect(rx + 11, ry + 8, 3, 1.5);
        ctx.fillRect(rx + 18, ry + 8, 3, 1.5);
      }
    } else {
      // Expressive eyes with pupils looking in direction
      ctx.fillStyle = '#ffffff';
      if (dir === 'left') {
        ctx.fillRect(rx + 10, ry + 7, 4, 4);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx + 10, ry + 7, 2.5, 3);
      } else if (dir === 'right') {
        ctx.fillRect(rx + 18, ry + 7, 4, 4);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx + 20, ry + 7, 2.5, 3);
      } else {
        ctx.fillRect(rx + 11, ry + 7, 3.5, 4);
        ctx.fillRect(rx + 18, ry + 7, 3.5, 4);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(rx + 12, ry + 7.5, 2, 3);
        ctx.fillRect(rx + 19, ry + 7.5, 2, 3);
      }
    }

    // Rosy peach cheeks!
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    if (dir === 'left') {
      ctx.fillRect(rx + 9, ry + 10, 2, 2);
    } else if (dir === 'right') {
      ctx.fillRect(rx + 21, ry + 10, 2, 2);
    } else {
      ctx.fillRect(rx + 9, ry + 10, 2.5, 2);
      ctx.fillRect(rx + 21, ry + 10, 2.5, 2);
    }

    // Accessories
    if (accessory === 'mustache') {
      ctx.fillStyle = hairColor;
      ctx.fillRect(rx + 13, ry + 11, 6, 2);
    }
    if (accessory === 'glasses') {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      if (dir === 'left') {
        ctx.strokeRect(rx + 9, ry + 6, 5, 5);
      } else if (dir === 'right') {
        ctx.strokeRect(rx + 18, ry + 6, 5, 5);
      } else {
        ctx.strokeRect(rx + 10, ry + 6.5, 5, 4.5);
        ctx.strokeRect(rx + 17, ry + 6.5, 5, 4.5);
        ctx.beginPath();
        ctx.moveTo(rx + 15, ry + 8.5); ctx.lineTo(rx + 17, ry + 8.5);
        ctx.stroke();
      }
    }
  }

  // 5. Hair Styles
  ctx.fillStyle = hairColor;
  if (dir === 'up') {
    // Back of head
    ctx.fillRect(rx + 8, ry + 2, 16, 12);
  } else {
    switch (hairStyle) {
      case 'bald':
        // Grandpa fringe on sides
        ctx.fillRect(rx + 8, ry + 5, 2, 8);
        ctx.fillRect(rx + 22, ry + 5, 2, 8);
        ctx.fillRect(rx + 9, ry + 2, 14, 2);
        break;
      case 'bun':
        // Grandma cozy bun
        ctx.fillRect(rx + 8, ry + 1, 16, 5);
        ctx.fillRect(rx + 7, ry + 3, 3, 6);
        ctx.fillRect(rx + 22, ry + 3, 3, 6);
        ctx.beginPath();
        ctx.arc(rx + 16, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'long':
        ctx.fillRect(rx + 8, ry + 1, 16, 5);
        ctx.fillRect(rx + 7, ry + 3, 3, 14);
        ctx.fillRect(rx + 22, ry + 3, 3, 14);
        break;
      case 'curly':
        ctx.fillRect(rx + 7, ry, 18, 6);
        ctx.fillRect(rx + 6, ry + 3, 4, 8);
        ctx.fillRect(rx + 22, ry + 3, 4, 8);
        break;
      case 'hat':
        // Peaked postman cap
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(rx + 6, ry + 1, 20, 5);
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(rx + 8, ry - 3, 16, 4);
        ctx.fillStyle = '#facc15'; // Gold postal horn emblem
        ctx.fillRect(rx + 15, ry - 2, 2, 2);
        break;
      default: // short
        ctx.fillRect(rx + 8, ry + 1, 16, 5);
        ctx.fillRect(rx + 7, ry + 3, 3, 5);
        ctx.fillRect(rx + 22, ry + 3, 3, 5);
        break;
    }
  }
}

function renderAnimalSprite(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number,
  avatar: AvatarRuntime,
  time: number,
  dir: 'up' | 'down' | 'left' | 'right',
  isWalking: boolean,
  isResting: boolean
) {
  const furColor = avatar.spriteConfig?.palette?.clothes || '#f97316';
  const tailSway = Math.sin(time / 180) * 4;

  // Cat Body
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(rx + 16, ry + 20, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // White bib/chest patch
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(rx + 16, ry + 21, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated swishing tail
  ctx.strokeStyle = furColor;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const tailBaseX = dir === 'right' ? rx + 8 : rx + 24;
  ctx.moveTo(tailBaseX, ry + 22);
  ctx.quadraticCurveTo(
    tailBaseX + (dir === 'right' ? -6 : 6), 
    ry + 12 + tailSway, 
    tailBaseX + (dir === 'right' ? -10 : 10), 
    ry + 8 + tailSway
  );
  ctx.stroke();

  // Head
  ctx.fillStyle = furColor;
  const headX = dir === 'right' ? rx + 22 : dir === 'left' ? rx + 10 : rx + 16;
  ctx.beginPath();
  ctx.arc(headX, ry + 14, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Pointed Ears
  ctx.beginPath();
  ctx.moveTo(headX - 5, ry + 10); ctx.lineTo(headX - 4, ry + 4); ctx.lineTo(headX - 1, ry + 9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX + 1, ry + 9); ctx.lineTo(headX + 4, ry + 4); ctx.lineTo(headX + 5, ry + 10);
  ctx.fill();
  // Pink inner ears
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(headX - 4, ry + 6, 2, 2);
  ctx.fillRect(headX + 2, ry + 6, 2, 2);

  // Eyes & Whiskers
  if (dir !== 'up') {
    if (isResting) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(headX - 3, ry + 13, 2, 1);
      ctx.fillRect(headX + 1, ry + 13, 2, 1);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(headX - 3, ry + 13, 2, 2);
      ctx.fillRect(headX + 1, ry + 13, 2, 2);
      ctx.fillStyle = '#f472b6'; // Cute pink nose
      ctx.fillRect(headX - 1, ry + 15, 2, 1);
    }
  }

  // Paws (walking animation)
  ctx.fillStyle = '#ffffff';
  const pawOffset = isWalking ? Math.sin(time / 110) * 2 : 0;
  ctx.fillRect(rx + 10, ry + 25 + pawOffset, 4, 3);
  ctx.fillRect(rx + 18, ry + 25 - pawOffset, 4, 3);
}

function renderOverheadEmote(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  avatar: AvatarRuntime,
  time: number
) {
  const emote = avatar.currentEmote;
  const mood = avatar.mood;
  const floatBob = Math.sin(time / 220) * 3;

  if (emote === 'zzz') {
    const zPhase = (time % 2000) / 2000;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = `rgba(168, 85, 247, ${1 - zPhase * 0.7})`;
    ctx.fillText('Z', cx + 6 + zPhase * 5, cy - zPhase * 14);
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('z', cx + 1 + zPhase * 3, cy - 6 - zPhase * 10);
    return;
  }

  if (emote === 'heart') {
    const pulse = 1 + Math.sin(time / 140) * 0.2;
    ctx.save();
    ctx.translate(cx, cy + floatBob);
    ctx.scale(pulse, pulse);
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤️', 0, 0);
    ctx.restore();
    return;
  }

  const iconMap: Record<string, string> = {
    coffee: '☕',
    book: '📖',
    flower: '🌸',
    food: '🥖',
    mail: '✉️',
    music: '🎵',
    rain: '☔',
  };

  if (emote && iconMap[emote]) {
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(iconMap[emote], cx, cy + floatBob);
    return;
  }

  if (mood && mood !== 'neutral') {
    const moodEmojis: Record<Mood, string> = {
      happy: '😊',
      peaceful: '😌',
      excited: '😃',
      sad: '😢',
      neutral: '😐'
    };
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(moodEmojis[mood] || '😌', cx, cy + floatBob);
  }
}

function renderSpeechBubble(
  ctx: CanvasRenderingContext2D, 
  x: number, 
  y: number, 
  text: string
) {
  ctx.font = 'bold 11px system-ui, sans-serif';
  const paddingX = 9;
  const paddingY = 7;
  const maxW = 150;

  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = words[0] || '';

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + ' ' + word).width;
    if (width < maxW) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);

  const lineH = 15;
  const contentW = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width)));
  const bubbleW = contentW + paddingX * 2;
  const bubbleH = lines.length * lineH + paddingY * 2;

  const bx = Math.round(x - bubbleW / 2);
  const by = Math.round(y - bubbleH - 8);

  // Soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.roundRect(bx + 1, by + 2, bubbleW, bubbleH, 8);
  ctx.fill();

  // White bubble with crisp border
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, bubbleW, bubbleH, 8);
  ctx.fill();
  ctx.stroke();

  // Downward pointer tail
  ctx.beginPath();
  ctx.moveTo(x - 5, by + bubbleH);
  ctx.lineTo(x, by + bubbleH + 6);
  ctx.lineTo(x + 5, by + bubbleH);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // Text
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => {
    ctx.fillText(line, bx + paddingX, by + paddingY + i * lineH);
  });
}

export function renderWeather(
  ctx: CanvasRenderingContext2D, 
  weather: Weather, 
  hours: number, 
  minutes: number, 
  width: number, 
  height: number,
  time: number
) {
  const timeOfDay = hours + minutes / 60;

  // Dawn (5h - 7h30)
  if (timeOfDay >= 5 && timeOfDay < 7.5) {
    const dawnAlpha = Math.max(0, (7.5 - timeOfDay) / 2.5 * 0.35);
    ctx.fillStyle = `rgba(251, 146, 60, ${dawnAlpha})`;
    ctx.fillRect(0, 0, width, height);
  }
  // Golden Hour Sunset (17h30 - 20h30)
  else if (timeOfDay >= 17.5 && timeOfDay < 20.5) {
    const duskAlpha = Math.min(0.4, (timeOfDay - 17.5) / 3 * 0.4);
    ctx.fillStyle = `rgba(249, 115, 22, ${duskAlpha})`;
    ctx.fillRect(0, 0, width, height);
  }
  // Night (20h30 - 5h)
  else if (timeOfDay >= 20.5 || timeOfDay < 5) {
    let nightAlpha = 0.55;
    if (timeOfDay >= 20.5 && timeOfDay < 22) {
      nightAlpha = 0.2 + ((timeOfDay - 20.5) / 1.5) * 0.35;
    } else if (timeOfDay >= 4 && timeOfDay < 5) {
      nightAlpha = 0.55 - ((timeOfDay - 4) / 1) * 0.35;
    }
    ctx.fillStyle = `rgba(10, 15, 35, ${nightAlpha})`;
    ctx.fillRect(0, 0, width, height);

    // Twinkling stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    for (let s = 0; s < 35; s++) {
      const sx = ((s * 197) % width);
      const sy = ((s * 113) % (height * 0.4));
      const starTwinkle = (Math.sin(time / 300 + s) + 1) / 2;
      ctx.fillRect(sx, sy, 1.5 * starTwinkle, 1.5 * starTwinkle);
    }

    // Peaceful fireflies near ground
    for (let f = 0; f < 12; f++) {
      const fx = ((f * 157 + Math.sin(time / 600 + f) * 40) % width);
      const fy = ((height * 0.4 + (f * 93 + Math.cos(time / 500 + f) * 30)) % height);
      const fireAlpha = (Math.sin(time / 200 + f) + 1) / 2 * 0.8;
      ctx.fillStyle = `rgba(254, 240, 138, ${fireAlpha})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rain
  if (weather === 'rainy') {
    ctx.strokeStyle = 'rgba(165, 215, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const count = 100;
    for (let i = 0; i < count; i++) {
      const rx = (i * 137 + time * 0.2) % width;
      const ry = ((i * 389 + time * 0.8) % height);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 12);
    }
    ctx.stroke();
  }
  
  // Snow
  if (weather === 'snowy') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    const count = 80;
    for (let i = 0; i < count; i++) {
      const rx = (i * 283 + Math.sin(time / 1000 + i) * 25) % width;
      const ry = ((i * 151 + time * 0.06) % height);
      ctx.moveTo(rx, ry);
      ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  // Foggy
  if (weather === 'foggy') {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
    ctx.fillRect(0, 0, width, height);
  }
}
