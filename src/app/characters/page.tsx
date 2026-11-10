'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadGameState, saveGameState } from '@/lib/store';
import { CharacterProfile, GameState } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function CharactersPage() {
  const router = useRouter();
  const [state, setState] = useState<GameState | null>(null);

  useEffect(() => {
    setState(loadGameState());
  }, []);

  const handleDelete = (id: string, name: string) => {
    if (!state) return;
    if (confirm(`Voulez-vous vraiment retirer ${name} de la ville ? Ses souvenirs seront effacés.`)) {
      const newState = { ...state };
      newState.characters = newState.characters.filter(c => c.id !== id);
      delete newState.memories[id];
      saveGameState(newState);
      setState(newState);
    }
  };

  const handleToggleIsolation = (id: string) => {
    if (!state) return;
    const newState = { ...state };
    const char = newState.characters.find(c => c.id === id);
    if (char) {
      char.allowSocialInteractions = !char.allowSocialInteractions;
      saveGameState(newState);
      setState(newState);
    }
  };

  if (!state) return <div className="p-8 text-white">Chargement des habitants...</div>;

  return (
    <div className="min-h-screen bg-[#14111d] text-white/90 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amber-500 tracking-tight">Les Habitants du Village</h1>
            <p className="text-white/50 text-sm mt-1">
              Tous les êtres chers et compagnons qui vivent paisiblement dans la ville.
            </p>
          </div>
          <Button onClick={() => router.push('/create')} className="shadow-lg shadow-amber-500/20">
            + Accueillir un habitant
          </Button>
        </div>

        {state.characters.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10 max-w-lg mx-auto p-8">
            <span className="text-4xl block mb-4">🕊️</span>
            <p className="text-lg font-medium mb-2">La ville attend ses premiers souvenirs.</p>
            <p className="text-sm text-white/50 mb-6">Ajoutez un proche disparu ou un compagnon de vie pour commencer.</p>
            <Button onClick={() => router.push('/create')}>Ajouter le premier habitant</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.characters.map((char: CharacterProfile) => {
              const mem = state.memories[char.id];
              const isAnimal = char.category === 'animal' || char.spriteConfig?.isAnimal;

              return (
                <Card key={char.id} className="p-5 flex flex-col gap-4 bg-[#1f1a2c]/90 border-white/10 hover:border-amber-500/30 transition-all shadow-xl">
                  {/* Top card banner */}
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold border border-white/20 shadow-md shrink-0"
                        style={{ backgroundColor: char.spriteConfig.palette.clothes || '#3b82f6' }}
                      >
                        {isAnimal ? '🐾' : char.name[0]}
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-white leading-snug">{char.name}</h2>
                        <p className="text-xs text-white/50">{char.role}</p>
                      </div>
                    </div>
                    <Badge text={char.category} variant={char.category as any} />
                  </div>

                  {/* Personality traits */}
                  {char.personality && char.personality.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {char.personality.map((p, idx) => (
                        <span key={idx} className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-white/70">
                          {p}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Catchphrase quote */}
                  {char.catchphrases && char.catchphrases.length > 0 && (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl text-xs text-amber-200 italic leading-relaxed">
                      « {char.catchphrases[0]} »
                    </div>
                  )}

                  {/* Status indicators */}
                  <div className="text-xs space-y-1.5 bg-black/30 p-3 rounded-xl border border-white/5">
                    <div className="flex justify-between">
                      <span className="text-white/50">Humeur intérieure :</span>
                      <span className="font-medium text-white/80 capitalize">
                        {mem?.emotionalState === 'happy' ? '😊 Heureux' : mem?.emotionalState === 'sad' ? '😢 Mélancolique' : mem?.emotionalState === 'excited' ? '😃 Enthousiaste' : '😌 Paisible'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Échanges aujourd'hui :</span>
                      <span className="font-medium text-amber-300">
                        {mem?.conversationsToday || 0}/3 conversations
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/50">Rencontres village :</span>
                      <span className="font-medium text-white/80">
                        {char.allowSocialInteractions ? "🟢 Sociable" : "🟡 Isolé"}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="mt-auto flex justify-between gap-2 pt-3 border-t border-white/5">
                    <Button 
                      variant="primary" 
                      size="sm" 
                      onClick={() => router.push('/')}
                      className="flex-1"
                    >
                      🎯 Observer en ville
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleToggleIsolation(char.id)}
                      title={char.allowSocialInteractions ? "Empêcher de parler aux autres habitants" : "Permettre de saluer les autres"}
                    >
                      {char.allowSocialInteractions ? "Isoler" : "Saluer"}
                    </Button>
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => handleDelete(char.id, char.name)}
                      title="Supprimer ce personnage"
                    >
                      🗑️
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
