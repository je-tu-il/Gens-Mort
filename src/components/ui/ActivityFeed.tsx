'use client';

import React from 'react';
import { AvatarRuntime, JournalEntry } from '@/lib/types';

interface ActivityFeedProps {
  avatars: AvatarRuntime[];
  journal: JournalEntry[];
}

export function ActivityFeed({ avatars, journal }: ActivityFeedProps) {
  const recentJournal = [...journal].reverse().slice(0, 12);

  return (
    <div className="flex flex-col h-full bg-[#181424] border-l border-white/5 shadow-2xl p-4">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold text-white/90 flex items-center gap-2">
          <span>🌿</span>
          <span>Vie du Village</span>
        </h2>
        <span className="text-[11px] text-white/40 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
          {avatars.length} habitants
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-1 space-y-5">
        
        {/* Avatars live state section */}
        <div>
          <h3 className="text-[11px] uppercase tracking-wider text-white/40 mb-2.5 font-semibold">
            Actuellement au village
          </h3>
          <div className="space-y-2.5">
            {avatars.map(avatar => (
              <div 
                key={avatar.id} 
                className="bg-white/5 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full" 
                      style={{ backgroundColor: avatar.spriteConfig?.palette?.clothes || '#3b82f6' }}
                    />
                    <span className="font-bold text-sm text-white/90">{avatar.name}</span>
                  </div>
                  <span className="text-sm">
                    {avatar.mood === 'happy' ? '😊' : avatar.mood === 'sad' ? '😢' : avatar.mood === 'excited' ? '😃' : avatar.mood === 'peaceful' ? '😌' : '😐'}
                  </span>
                </div>

                <p className="text-xs text-white/70 flex items-center gap-1.5 mt-0.5">
                  <span className="text-amber-400">●</span>
                  <span>{avatar.action || "Se promène"}</span>
                </p>

                {avatar.thought && (
                  <p className="mt-2 text-[11px] text-amber-200/90 italic bg-amber-500/10 px-2.5 py-1.5 rounded-lg border border-amber-500/15 leading-relaxed">
                    {avatar.thought}
                  </p>
                )}

                {avatar.dialogue && avatar.dialogueTimer > 0 && (
                  <p className="mt-1.5 text-xs text-white bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/10 font-medium">
                    💬 « {avatar.dialogue} »
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Journal section */}
        <div>
          <h3 className="text-[11px] uppercase tracking-wider text-white/40 mb-2.5 font-semibold">
            Derniers événements & rencontres
          </h3>
          {recentJournal.length === 0 ? (
            <p className="text-xs text-white/30 italic p-3 bg-white/5 rounded-xl text-center">
              Le village se réveille doucement...
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentJournal.map(entry => (
                <div 
                  key={entry.id} 
                  className={`p-3 rounded-xl border text-xs leading-relaxed ${
                    entry.saved 
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-100' 
                      : 'bg-white/5 border-white/5 text-white/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-amber-300 flex items-center gap-1">
                      <span>{entry.type === 'conversation' ? '💬' : entry.type === 'chat' ? '🕊️' : '✨'}</span>
                      <span>{entry.characters.join(', ')}</span>
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      {entry.virtualTime}
                    </span>
                  </div>
                  <p className="text-white/75 text-[11px] italic">
                    {entry.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
