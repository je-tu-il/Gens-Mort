'use client';

import React, { useState } from 'react';
import { AvatarRuntime, CharacterProfile, CharacterMemory, WorldState } from '@/lib/types';
import { findNearestLocation } from '@/lib/worldConfig';

interface CharacterLiveHUDProps {
  avatar: AvatarRuntime;
  profile: CharacterProfile;
  memory: CharacterMemory;
  world: WorldState;
  onOpenChat: () => void;
  onSendGift: (giftName: string) => void;
  onClose: () => void;
}

export function CharacterLiveHUD({
  avatar,
  profile,
  memory,
  world,
  onOpenChat,
  onSendGift,
  onClose
}: CharacterLiveHUDProps) {
  const [showGiftMenu, setShowGiftMenu] = useState(false);
  const [showMemories, setShowMemories] = useState(false);

  const nearestPlace = findNearestLocation(avatar.x, avatar.y);
  const routineEntries = Object.entries(profile.routine || {}).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

  const gifts = [
    { name: 'Fleur du jardin', icon: '🌸', message: 'offert une douce fleur du jardin' },
    { name: 'Tasse de thé chaud', icon: '🍵', message: 'apporté une tasse de thé réconfortante' },
    { name: 'Pain frais de la boulangerie', icon: '🥖', message: 'partagé du pain frais' },
    { name: 'Caresse affectueuse', icon: '🐾', message: 'donné une tendre caresse' },
  ];

  return (
    <div className="bg-[#1f1a2c]/95 backdrop-blur-xl border border-amber-500/20 rounded-2xl p-4 shadow-2xl text-white max-w-xl w-full transition-all animate-fadeIn">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          {/* Avatar Color Badge */}
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold border border-white/20 shadow-md shrink-0"
            style={{ backgroundColor: avatar.spriteConfig?.palette?.clothes || '#3b82f6' }}
          >
            {avatar.spriteConfig?.isAnimal ? '🐾' : avatar.name[0]}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-lg text-amber-400">{avatar.name}</h3>
              <span className="text-xs text-white/50 bg-white/10 px-2 py-0.5 rounded-full border border-white/5">
                {profile.role || 'Habitant'}
              </span>
              <span className="text-base" title={`Humeur: ${avatar.mood}`}>
                {avatar.mood === 'happy' ? '😊' : avatar.mood === 'sad' ? '😢' : avatar.mood === 'excited' ? '😃' : avatar.mood === 'peaceful' ? '😌' : '😐'}
              </span>
            </div>
            <p className="text-xs text-white/60 flex items-center gap-1.5 mt-0.5">
              <span>📍 {nearestPlace}</span>
              <span>•</span>
              <span className="text-amber-300 font-medium">{avatar.action || 'Se promène'}</span>
            </p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors text-lg"
          title="Fermer"
        >
          ✕
        </button>
      </div>

      {/* Inner Thought Section */}
      {avatar.thought && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-3 text-sm text-amber-100 flex items-start gap-2.5">
          <span className="text-base shrink-0">💭</span>
          <p className="italic leading-snug">
            {avatar.thought}
          </p>
        </div>
      )}

      {/* Daily Routine Mini Timeline */}
      <div className="bg-black/30 rounded-xl p-2.5 mb-3 border border-white/5">
        <div className="flex justify-between items-center text-[11px] text-white/50 mb-1.5">
          <span className="font-semibold uppercase tracking-wider text-white/70">Routine de la journée</span>
          <span className="text-amber-400 font-medium">
            Actuel : {world.hours.toString().padStart(2, '0')}h{world.minutes.toString().padStart(2, '0')}
          </span>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
          {routineEntries.slice(0, 4).map(([time, desc]) => {
            const h = parseInt(time.split(':')[0], 10);
            const isNow = world.hours >= h && world.hours < h + 3;
            return (
              <div 
                key={time} 
                className={`p-1.5 rounded-lg border text-[11px] truncate transition-colors ${
                  isNow 
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-medium' 
                    : 'bg-white/5 border-white/5 text-white/60'
                }`}
                title={`${time} : ${desc}`}
              >
                <span className="font-bold text-white/80 mr-1">{time}</span>
                <span className="truncate">{desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 items-center justify-between pt-1">
        <div className="flex gap-2">
          <button
            onClick={onOpenChat}
            className="bg-amber-500 hover:bg-amber-600 text-white font-medium text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-all active:scale-95"
          >
            <span>💬</span>
            <span>Parler avec {avatar.name}</span>
          </button>

          <button
            onClick={() => setShowGiftMenu(!showGiftMenu)}
            className="bg-white/10 hover:bg-white/15 text-white/90 text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 border border-white/10 transition-colors"
          >
            <span>🎁</span>
            <span>Petite attention</span>
          </button>

          <button
            onClick={() => setShowMemories(!showMemories)}
            className="bg-white/5 hover:bg-white/10 text-white/70 text-xs px-2.5 py-2 rounded-xl transition-colors"
            title="Consulter ses souvenirs précieux"
          >
            <span>📖</span>
          </button>
        </div>

        <div className="text-[11px] text-white/40">
          🗨️ {3 - (memory.conversationsToday || 0)}/3 échanges restants
        </div>
      </div>

      {/* Gift Drawer Menu */}
      {showGiftMenu && (
        <div className="mt-3 p-3 bg-black/40 rounded-xl border border-white/10 grid grid-cols-2 gap-2 animate-fadeIn">
          {gifts.map(g => (
            <button
              key={g.name}
              onClick={() => {
                onSendGift(g.name);
                setShowGiftMenu(false);
              }}
              className="flex items-center gap-2 p-2 rounded-lg bg-white/5 hover:bg-amber-500/20 hover:border-amber-500/40 border border-white/5 text-xs text-left transition-all"
            >
              <span className="text-base">{g.icon}</span>
              <span className="font-medium text-white/90">{g.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Core Memories Drawer */}
      {showMemories && (
        <div className="mt-3 p-3 bg-black/40 rounded-xl border border-white/10 text-xs space-y-1.5 animate-fadeIn">
          <p className="font-semibold text-amber-400">Souvenirs précieux de {avatar.name} :</p>
          {memory.coreMemories && memory.coreMemories.length > 0 ? (
            <ul className="list-disc pl-4 space-y-1 text-white/80">
              {memory.coreMemories.map((m, idx) => (
                <li key={idx} className="italic leading-relaxed">{m}</li>
              ))}
            </ul>
          ) : (
            <p className="text-white/50 italic">Aucun souvenir enregistré pour le moment.</p>
          )}
        </div>
      )}
    </div>
  );
}
