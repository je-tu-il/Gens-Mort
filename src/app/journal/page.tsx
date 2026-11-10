'use client';

import React, { useEffect, useState } from 'react';
import { loadGameState, saveGameState } from '@/lib/store';
import { GameState, JournalEntry } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function JournalPage() {
  const [state, setState] = useState<GameState | null>(null);
  const [selectedCharacterFilter, setSelectedCharacterFilter] = useState<string>('all');
  const [onlySaved, setOnlySaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    setState(loadGameState());
  }, []);

  if (!state) return <div className="p-8 text-white">Chargement du journal...</div>;

  const handleToggleSave = (id: string) => {
    const updatedJournal = state.journal.map(e => {
      if (e.id === id) {
        return { ...e, saved: !e.saved };
      }
      return e;
    });
    const newState = { ...state, journal: updatedJournal };
    saveGameState(newState);
    setState(newState);
  };

  const handleExportJournal = () => {
    const content = state.journal
      .map(e => `[Jour ${e.dayNumber} - ${e.virtualTime}] (${e.characters.join(', ')}) : ${e.text}`)
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `journal_des_souvenirs_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter entries
  const filtered = [...state.journal]
    .reverse()
    .filter(entry => {
      if (onlySaved && !entry.saved) return false;
      if (selectedCharacterFilter !== 'all' && !entry.characters.includes(selectedCharacterFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return entry.text.toLowerCase().includes(q) || entry.characters.some(c => c.toLowerCase().includes(q));
      }
      return true;
    });

  return (
    <div className="min-h-screen bg-[#14111d] text-white/90 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amber-500 tracking-tight">Le Journal des Souvenirs</h1>
            <p className="text-white/50 text-sm mt-1">
              Les moments partagés, dialogues entendus et pensées de chaque journée.
            </p>
          </div>

          <Button variant="secondary" size="sm" onClick={handleExportJournal} disabled={state.journal.length === 0}>
            📥 Exporter le journal (.txt)
          </Button>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#1f1a2c]/80 border border-white/10 rounded-2xl p-4 mb-8 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
            {/* Search */}
            <div className="w-full sm:w-72">
              <input
                type="text"
                placeholder="Rechercher dans les souvenirs..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs focus:border-amber-500 outline-none text-white"
              />
            </div>

            {/* Saved toggle */}
            <button
              onClick={() => setOnlySaved(!onlySaved)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                onlySaved 
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' 
                  : 'bg-black/30 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              <span>⭐</span>
              <span>Souvenirs précieux uniquement</span>
            </button>
          </div>

          {/* Character Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] text-white/40 uppercase tracking-wider font-semibold mr-1">Habitants :</span>
            <button
              onClick={() => setSelectedCharacterFilter('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                selectedCharacterFilter === 'all'
                  ? 'bg-amber-500 text-white'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              Tous
            </button>
            {state.characters.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedCharacterFilter(c.name)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedCharacterFilter === c.name
                    ? 'bg-amber-500 text-white'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Entries Timeline */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
            <span className="text-4xl block mb-3">📖</span>
            <p className="text-lg text-white/80 font-medium">Aucun souvenir trouvé.</p>
            <p className="text-xs text-white/40 mt-1">
              Les habitants créent des souvenirs en se croisant dans le village ou lorsque vous leur parlez.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((entry: JournalEntry) => (
              <Card 
                key={entry.id} 
                className={`p-4 bg-[#1f1a2c]/90 border-white/10 transition-all ${
                  entry.saved ? 'border-amber-500/40 bg-amber-500/5' : 'hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">
                      {entry.type === 'conversation' ? '💬' : entry.type === 'chat' ? '🕊️' : '✨'}
                    </span>
                    <span className="font-bold text-amber-400 text-sm">
                      {entry.characters.join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-white/40 bg-black/40 px-2.5 py-1 rounded-lg border border-white/5">
                      Jour {entry.dayNumber} • {entry.virtualTime}
                    </span>
                    <button
                      onClick={() => handleToggleSave(entry.id)}
                      title={entry.saved ? "Retirer des souvenirs précieux" : "Garder comme souvenir précieux"}
                      className={`text-sm p-1 rounded-lg transition-transform active:scale-125 ${
                        entry.saved ? 'text-amber-400' : 'text-white/30 hover:text-white/70'
                      }`}
                    >
                      {entry.saved ? '⭐' : '☆'}
                    </button>
                  </div>
                </div>

                <p className="text-white/85 text-sm leading-relaxed italic pl-6">
                  {entry.text}
                </p>
              </Card>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
