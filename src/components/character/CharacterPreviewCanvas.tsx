'use client';

import React, { useEffect, useRef } from 'react';
import { SpriteConfig } from '@/lib/types';

interface CharacterPreviewCanvasProps {
  spriteConfig: SpriteConfig;
  name: string;
  isAnimal?: boolean;
}

export function CharacterPreviewCanvas({ spriteConfig, name, isAnimal }: CharacterPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const time = Date.now();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      // Center and scale up (3.5x scale for preview)
      ctx.translate(canvas.width / 2, canvas.height / 2 + 10);
      ctx.scale(3.5, 3.5);

      const rx = -16;
      const ry = -16;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 12, isAnimal ? 10 : 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const stepBob = Math.sin(time / 150) * 1.5;
      const legPhase = Math.sin(time / 150);

      const palette = spriteConfig.palette || {
        hair: '#4b5563',
        skin: '#fcd34d',
        clothes: '#3b82f6',
        pants: '#1e293b'
      };
      const hairStyle = spriteConfig.hairStyle || 'short';
      const accessory = spriteConfig.accessory || 'none';
      const furColor = palette.clothes || '#f97316';

      if (isAnimal || spriteConfig.isAnimal) {
        // Render Animal
        const tailSway = Math.sin(time / 200) * 3;
        // Body
        ctx.fillStyle = furColor;
        ctx.beginPath();
        ctx.ellipse(0, 4 + stepBob, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.strokeStyle = furColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(8, 6 + stepBob);
        ctx.quadraticCurveTo(14, -4 + tailSway, 18, -8 + tailSway);
        ctx.stroke();

        // Head
        ctx.fillStyle = furColor;
        ctx.beginPath();
        ctx.arc(-2, -2 + stepBob, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        ctx.beginPath();
        ctx.moveTo(-7, -5 + stepBob); ctx.lineTo(-6, -11 + stepBob); ctx.lineTo(-3, -7 + stepBob);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-1, -7 + stepBob); ctx.lineTo(2, -11 + stepBob); ctx.lineTo(3, -5 + stepBob);
        ctx.fill();
        // Pink ear inside
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(-6, -9 + stepBob, 2, 2);
        ctx.fillRect(0, -9 + stepBob, 2, 2);

        // Eyes
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-5, -3 + stepBob, 2, 2);
        ctx.fillRect(-1, -3 + stepBob, 2, 2);
        // Nose
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(-3, 0 + stepBob, 2, 1);

        // Paws
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-6, 9 + legPhase, 4, 3);
        ctx.fillRect(2, 9 - legPhase, 4, 3);
      } else {
        // Render Human
        const skinColor = palette.skin || '#fcd34d';
        const clothesColor = palette.clothes || '#3b82f6';
        const pantsColor = palette.pants || '#1e293b';
        const hairColor = palette.hair || '#4b5563';

        // Legs
        ctx.fillStyle = pantsColor;
        ctx.fillRect(-6, 6 + legPhase * 2, 4, 6);
        ctx.fillRect(2, 6 - legPhase * 2, 4, 6);
        // Shoes
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-7, 10 + legPhase * 2, 5, 2.5);
        ctx.fillRect(2, 10 - legPhase * 2, 5, 2.5);

        // Torso
        ctx.fillStyle = clothesColor;
        ctx.fillRect(-8, -3 + stepBob, 16, 10);
        // Collar
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(-1, -3 + stepBob, 2, 6);

        // Arms & Hands
        ctx.fillStyle = clothesColor;
        ctx.fillRect(-11, -2 + stepBob, 3, 6);
        ctx.fillRect(8, -2 + stepBob, 3, 6);
        ctx.fillStyle = skinColor;
        ctx.fillRect(-11, 4 + stepBob, 3, 2.5);
        ctx.fillRect(8, 4 + stepBob, 3, 2.5);

        // Head
        ctx.fillStyle = skinColor;
        ctx.fillRect(-7, -12 + stepBob, 14, 10);

        // Eyes (Blinking animation)
        const isBlinking = (time % 3500) < 180;
        if (isBlinking) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(-5, -7 + stepBob, 3, 1);
          ctx.fillRect(2, -7 + stepBob, 3, 1);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-5, -8 + stepBob, 3, 3.5);
          ctx.fillRect(2, -8 + stepBob, 3, 3.5);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-4, -7 + stepBob, 2, 2.5);
          ctx.fillRect(3, -7 + stepBob, 2, 2.5);
        }

        // Rosy cheeks
        ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.fillRect(-7, -5 + stepBob, 2, 2);
        ctx.fillRect(5, -5 + stepBob, 2, 2);

        // Accessories
        if (accessory === 'mustache') {
          ctx.fillStyle = hairColor;
          ctx.fillRect(-3, -4 + stepBob, 6, 2);
        }
        if (accessory === 'glasses') {
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1;
          ctx.strokeRect(-6, -8 + stepBob, 5, 4);
          ctx.strokeRect(1, -8 + stepBob, 5, 4);
          ctx.beginPath();
          ctx.moveTo(-1, -6 + stepBob); ctx.lineTo(1, -6 + stepBob);
          ctx.stroke();
        }

        // Hair Styles
        ctx.fillStyle = hairColor;
        switch (hairStyle) {
          case 'bald':
            ctx.fillRect(-8, -9 + stepBob, 2, 7);
            ctx.fillRect(6, -9 + stepBob, 2, 7);
            ctx.fillRect(-7, -13 + stepBob, 14, 2);
            break;
          case 'bun':
            ctx.fillRect(-8, -14 + stepBob, 16, 5);
            ctx.fillRect(-9, -12 + stepBob, 3, 6);
            ctx.fillRect(6, -12 + stepBob, 3, 6);
            ctx.beginPath();
            ctx.arc(0, -15 + stepBob, 4, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'long':
            ctx.fillRect(-8, -14 + stepBob, 16, 5);
            ctx.fillRect(-9, -12 + stepBob, 3, 13);
            ctx.fillRect(6, -12 + stepBob, 3, 13);
            break;
          case 'curly':
            ctx.fillRect(-9, -15 + stepBob, 18, 6);
            ctx.fillRect(-10, -12 + stepBob, 4, 8);
            ctx.fillRect(6, -12 + stepBob, 4, 8);
            break;
          case 'hat':
            ctx.fillStyle = '#1e3a8a';
            ctx.fillRect(-10, -15 + stepBob, 20, 5);
            ctx.fillStyle = '#1d4ed8';
            ctx.fillRect(-8, -18 + stepBob, 16, 4);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-1, -17 + stepBob, 2, 2);
            break;
          default: // short
            ctx.fillRect(-8, -14 + stepBob, 16, 5);
            ctx.fillRect(-9, -12 + stepBob, 3, 5);
            ctx.fillRect(6, -12 + stepBob, 3, 5);
            break;
        }
      }

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [spriteConfig, isAnimal]);

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-black/40 rounded-2xl border border-white/10 shadow-inner">
      <canvas 
        ref={canvasRef} 
        width={140} 
        height={140} 
        className="block"
      />
      <span className="text-xs text-white/60 font-medium mt-1">
        Aperçu : {name || 'Habitant'}
      </span>
    </div>
  );
}
