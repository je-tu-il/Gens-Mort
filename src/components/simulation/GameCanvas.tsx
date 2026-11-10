'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AvatarRuntime, WorldState } from '../../lib/types';
import { renderTileMap, renderAvatars, renderWeather } from './CanvasRenderers';
import { TILE_SIZE, MAP_WIDTH, MAP_HEIGHT, generateDefaultMap } from '../../lib/worldConfig';

interface GameCanvasProps {
  avatars: AvatarRuntime[];
  world: WorldState;
  speed?: 1 | 2 | 5;
  onAvatarClick: (id: string) => void;
  selectedAvatarId: string | null;
  liveAvatarsRef?: React.MutableRefObject<AvatarRuntime[]>;
}

export default function GameCanvas({ 
  avatars, 
  world, 
  speed = 1,
  onAvatarClick, 
  selectedAvatarId,
  liveAvatarsRef
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<number[][]>(generateDefaultMap());
  
  // Camera state
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1.35 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [followMode, setFollowMode] = useState(true);
  const [hoveredAvatar, setHoveredAvatar] = useState<AvatarRuntime | null>(null);

  // References to keep render loop in sync without stale closures
  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  const followModeRef = useRef(followMode);
  followModeRef.current = followMode;
  const selectedAvatarIdRef = useRef(selectedAvatarId);
  selectedAvatarIdRef.current = selectedAvatarId;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const internalAvatarsRef = useRef<AvatarRuntime[]>(avatars);
  const activeAvatarsRef = liveAvatarsRef || internalAvatarsRef;

  // Sync incoming avatars while preserving smooth continuous float positions
  useEffect(() => {
    const list = activeAvatarsRef.current;
    if (!list || list.length === 0) {
      activeAvatarsRef.current = avatars.map(a => ({ ...a }));
      return;
    }

    const merged = avatars.map(incoming => {
      const existing = list.find(a => a.id === incoming.id);
      if (!existing) return { ...incoming };

      const hasNewTarget = incoming.targetX !== existing.targetX || incoming.targetY !== existing.targetY;

      return {
        ...existing,
        // Keep smooth continuous float positions
        x: existing.x,
        y: existing.y,
        // Update destination and path if changed
        targetX: incoming.targetX,
        targetY: incoming.targetY,
        path: hasNewTarget ? (incoming.path || []) : (existing.path && existing.path.length > 0 ? existing.path : (incoming.path || [])),
        // Update simulation metadata
        action: incoming.action,
        thought: incoming.thought,
        mood: incoming.mood,
        dialogue: incoming.dialogue,
        dialogueTimer: incoming.dialogueTimer,
        currentEmote: incoming.currentEmote,
        conversationsLeft: incoming.conversationsLeft,
        avatarState: existing.path && existing.path.length > 0 ? 'walking' : incoming.avatarState,
        direction: existing.direction || incoming.direction || 'down',
        spriteConfig: incoming.spriteConfig || existing.spriteConfig
      };
    });

    activeAvatarsRef.current = merged;
  }, [avatars, activeAvatarsRef]);

  // Center camera on start or on map
  const centerOnMap = useCallback(() => {
    if (containerRef.current) {
      const cx = containerRef.current.clientWidth / 2;
      const cy = containerRef.current.clientHeight / 2;
      const mapW = MAP_WIDTH * TILE_SIZE * 1;
      const mapH = MAP_HEIGHT * TILE_SIZE * 1;
      const nextCam = {
        x: cx - mapW / 2,
        y: cy - mapH / 2,
        zoom: 1
      };
      cameraRef.current = nextCam;
      setCamera(nextCam);
      setFollowMode(false);
    }
  }, []);

  // Center camera on a specific avatar
  const centerOnAvatar = useCallback((avatar: AvatarRuntime, zoomLevel = 2) => {
    if (!containerRef.current) return;
    const cw = containerRef.current.clientWidth;
    const ch = containerRef.current.clientHeight;
    const ax = (avatar.x * TILE_SIZE + TILE_SIZE / 2) * zoomLevel;
    const ay = (avatar.y * TILE_SIZE + TILE_SIZE / 2) * zoomLevel;
    const nextCam = {
      x: cw / 2 - ax,
      y: ch / 2 - ay,
      zoom: zoomLevel
    };
    cameraRef.current = nextCam;
    setCamera(nextCam);
    setFollowMode(true);
  }, []);

  // Center on start
  useEffect(() => {
    if (avatars.length > 0 && selectedAvatarId) {
      const target = avatars.find(a => a.id === selectedAvatarId);
      if (target) centerOnAvatar(target, 1.6);
    } else if (avatars.length > 0) {
      centerOnAvatar(avatars[0], 1.5);
    } else {
      centerOnMap();
    }
  }, []); // Run on mount

  // Main 60 FPS continuous sub-pixel stepping and render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = () => {
      const time = Date.now();
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const currentCamera = cameraRef.current;
      const currentSpeed = speedRef.current || 1;
      const moveSpeed = 2.4 * currentSpeed; // in tiles/second
      const currentAvatars = activeAvatarsRef.current;

      // 1. Continuous 60 FPS Sub-Pixel Motion
      if (currentAvatars) {
        for (const av of currentAvatars) {
          if (av.path && av.path.length > 0) {
            let distBudget = moveSpeed * dt;

            while (distBudget > 0 && av.path.length > 0) {
              const target = av.path[0];
              const dx = target.x - av.x;
              const dy = target.y - av.y;
              const dist = Math.hypot(dx, dy);

              if (dist <= distBudget || dist < 0.02) {
                // Reached waypoint
                av.x = target.x;
                av.y = target.y;
                distBudget -= dist;
                av.path.shift();
                if (av.path.length === 0) {
                  av.avatarState = 'idle';
                  break;
                }
              } else {
                // Smooth sub-pixel stepping
                av.x += (dx / dist) * distBudget;
                av.y += (dy / dist) * distBudget;
                distBudget = 0;

                // Set facing direction
                if (Math.abs(dx) > Math.abs(dy)) {
                  av.direction = dx > 0 ? 'right' : 'left';
                } else if (Math.abs(dy) > 0.01) {
                  av.direction = dy > 0 ? 'down' : 'up';
                }
                av.avatarState = 'walking';
              }
            }
          } else if (av.avatarState === 'walking') {
            av.avatarState = 'idle';
          }
        }
      }

      // 2. Smooth Lerp Camera Follow (Zero stutter, purely visual in ref)
      if (followModeRef.current && selectedAvatarIdRef.current && currentAvatars) {
        const targetAvatar = currentAvatars.find(a => a.id === selectedAvatarIdRef.current);
        if (targetAvatar) {
          const targetCamX = canvas.width / 2 - (targetAvatar.x * TILE_SIZE + TILE_SIZE / 2) * currentCamera.zoom;
          const targetCamY = canvas.height / 2 - (targetAvatar.y * TILE_SIZE + TILE_SIZE / 2) * currentCamera.zoom;

          const dx = targetCamX - currentCamera.x;
          const dy = targetCamY - currentCamera.y;

          if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
            cameraRef.current = {
              ...currentCamera,
              x: currentCamera.x + dx * 0.12,
              y: currentCamera.y + dy * 0.12
            };
          }
        }
      }

      // 3. Clear canvas & keep crisp pixel art
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#14111d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      
      // Apply camera transform
      ctx.translate(cameraRef.current.x, cameraRef.current.y);
      ctx.scale(cameraRef.current.zoom, cameraRef.current.zoom);

      // Render world tiles with dynamic daytime/night lighting
      renderTileMap(ctx, mapRef.current, cameraRef.current, world.hours);
      
      // Render avatars at their smooth float positions
      renderAvatars(ctx, currentAvatars || [], selectedAvatarIdRef.current, time);
      
      ctx.restore();

      // Render overlays (weather, rain, snow, night haze)
      renderWeather(ctx, world.weather, world.hours, world.minutes, canvas.width, canvas.height, time);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [world.hours, world.minutes, world.weather, activeAvatarsRef]);

  // Interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - cameraRef.current.x, y: e.clientY - cameraRef.current.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isDragging) {
      // User manual drag disables follow mode
      setFollowMode(false);
      const nextCam = {
        ...cameraRef.current,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      };
      cameraRef.current = nextCam;
      setCamera(nextCam);
    } else {
      // Hover detection on live coordinates
      const rect = canvas.getBoundingClientRect();
      const clickX = (e.clientX - rect.left - cameraRef.current.x) / cameraRef.current.zoom;
      const clickY = (e.clientY - rect.top - cameraRef.current.y) / cameraRef.current.zoom;

      const currentList = activeAvatarsRef.current || avatars;
      const hovered = currentList.find(a => {
        const ax = a.x * TILE_SIZE;
        const ay = a.y * TILE_SIZE;
        return clickX >= ax - 4 && clickX <= ax + TILE_SIZE + 4 &&
               clickY >= ay - 8 && clickY <= ay + TILE_SIZE + 4;
      });
      setHoveredAvatar(hovered || null);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDragging && (Math.abs(e.clientX - dragStart.x - cameraRef.current.x) > 6 || Math.abs(e.clientY - dragStart.y - cameraRef.current.y) > 6)) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left - cameraRef.current.x) / cameraRef.current.zoom;
    const clickY = (e.clientY - rect.top - cameraRef.current.y) / cameraRef.current.zoom;

    const currentList = activeAvatarsRef.current || avatars;
    const clickedAvatar = currentList.find(a => {
      const ax = a.x * TILE_SIZE;
      const ay = a.y * TILE_SIZE;
      return clickX >= ax - 4 && clickX <= ax + TILE_SIZE + 4 &&
             clickY >= ay - 8 && clickY <= ay + TILE_SIZE + 4;
    });

    if (clickedAvatar) {
      onAvatarClick(clickedAvatar.id);
      setFollowMode(true);
    } else {
      onAvatarClick("");
      setFollowMode(false);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const zoomAmount = -e.deltaY * 0.0015;
    let newZoom = cameraRef.current.zoom + zoomAmount;
    newZoom = Math.max(0.6, Math.min(3.2, newZoom));

    const rect = canvasRef.current!.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const wx = (mouseX - cameraRef.current.x) / cameraRef.current.zoom;
    const wy = (mouseY - cameraRef.current.y) / cameraRef.current.zoom;

    const nextCam = {
      x: mouseX - wx * newZoom,
      y: mouseY - wy * newZoom,
      zoom: newZoom
    };
    cameraRef.current = nextCam;
    setCamera(nextCam);
  };

  const zoomIn = () => {
    const newZoom = Math.min(3.2, cameraRef.current.zoom * 1.3);
    const nextCam = { ...cameraRef.current, zoom: newZoom };
    cameraRef.current = nextCam;
    setCamera(nextCam);
  };

  const zoomOut = () => {
    const newZoom = Math.max(0.6, cameraRef.current.zoom / 1.3);
    const nextCam = { ...cameraRef.current, zoom: newZoom };
    cameraRef.current = nextCam;
    setCamera(nextCam);
  };

  const setZoomPreset = (level: number) => {
    const nextCam = { ...cameraRef.current, zoom: level };
    cameraRef.current = nextCam;
    setCamera(nextCam);
  };

  const selectedAvatar = (activeAvatarsRef.current || avatars).find(a => a.id === selectedAvatarId);

  return (
    <div 
      ref={containerRef}
      className={`w-full h-full relative overflow-hidden rounded-xl border border-white/10 ${
        isDragging ? 'cursor-grabbing' : hoveredAvatar ? 'cursor-pointer' : 'cursor-grab'
      }`}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        onWheel={handleWheel}
        className="block"
      />

      {/* Quick Resident Selector Pills on top of the map */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2 max-w-[80%] pointer-events-auto">
        {avatars.map(a => {
          const isCurrent = a.id === selectedAvatarId;
          return (
            <button
              key={a.id}
              onClick={() => {
                onAvatarClick(a.id);
                centerOnAvatar(a, 2.2);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all shadow-lg ${
                isCurrent
                  ? 'bg-amber-500 text-white ring-2 ring-amber-300 scale-105'
                  : 'bg-black/60 text-white/80 hover:bg-black/80 hover:text-white border border-white/10'
              }`}
            >
              <span 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: a.spriteConfig?.palette?.clothes || '#3b82f6' }}
              />
              <span>{a.name}</span>
              {a.avatarState === 'resting' && <span>💤</span>}
              {a.avatarState === 'walking' && <span>🚶</span>}
            </button>
          );
        })}
      </div>

      {/* Floating Camera Control HUD (Right corner) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <div className="bg-black/60 backdrop-blur-md rounded-xl p-1.5 flex flex-col gap-1 border border-white/10 shadow-xl">
          <button
            onClick={zoomIn}
            title="Zoom avant"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-base transition-colors"
          >
            +
          </button>
          <button
            onClick={zoomOut}
            title="Zoom arrière"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-base transition-colors"
          >
            −
          </button>
          <div className="h-px bg-white/10 my-1" />
          <button
            onClick={() => setZoomPreset(2.4)}
            title="Vue Rapprochée (Observer les détails du personnage)"
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
              camera.zoom >= 2.2 ? 'bg-amber-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            🔍
          </button>
          <button
            onClick={centerOnMap}
            title="Vue d'ensemble de la ville"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center text-xs font-bold transition-colors"
          >
            🗺️
          </button>
        </div>

        {selectedAvatar && (
          <button
            onClick={() => {
              setFollowMode(!followMode);
              if (!followMode) centerOnAvatar(selectedAvatar, camera.zoom);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-semibold backdrop-blur-md shadow-xl flex items-center gap-2 border transition-all ${
              followMode
                ? 'bg-amber-500/90 text-white border-amber-300/40 ring-2 ring-amber-500/30'
                : 'bg-black/60 text-white/80 border-white/10 hover:bg-black/80'
            }`}
          >
            <span>🎯</span>
            <span>{followMode ? `Suivi : ${selectedAvatar.name}` : `Suivre ${selectedAvatar.name}`}</span>
          </button>
        )}
      </div>

      {/* Floating Info Pill Bottom Left */}
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md rounded-xl px-4 py-2.5 text-white/90 text-xs border border-white/10 flex items-center gap-4 shadow-xl pointer-events-none">
        <span className="font-semibold text-amber-400">
          🕒 {world.hours.toString().padStart(2, '0')}:{world.minutes.toString().padStart(2, '0')}
        </span>
        <span className="text-white/40">•</span>
        <span>Jour {world.dayNumber}</span>
        <span className="text-white/40">•</span>
        <span className="capitalize">
          {world.weather === 'sunny' ? '☀️ Ensoleillé' : world.weather === 'rainy' ? '🌧️ Pluie douce' : world.weather === 'snowy' ? '🌨️ Neige' : '☁️ Nuageux'}
        </span>
      </div>
    </div>
  );
}
