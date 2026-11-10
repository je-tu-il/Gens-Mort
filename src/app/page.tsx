'use client';

import React, { useEffect, useState, useRef } from 'react';
import { loadGameState, saveGameState, addChatMessage, addJournalEntry } from '@/lib/store';
import { GameState, AvatarRuntime, ChatMessage, Weather } from '@/lib/types';
import GameCanvas from '@/components/simulation/GameCanvas';
import { ActivityFeed } from '@/components/ui/ActivityFeed';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { CharacterLiveHUD } from '@/components/simulation/CharacterLiveHUD';
import { Button } from '@/components/ui/Button';
import { processLocalTick, shouldCallAI } from '@/lib/simulation/engine';
import { generateDefaultMap } from '@/lib/worldConfig';
import { sound } from '@/lib/audio/soundEngine';

export default function HomePage() {
  const [state, setState] = useState<GameState | null>(null);
  const [avatars, setAvatars] = useState<AvatarRuntime[]>([]);
  const avatarsRef = useRef<AvatarRuntime[]>([]);
  const mapRef = useRef<number[][]>(generateDefaultMap());
  
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 5>(1);
  const [selectedAvatarId, setSelectedAvatarId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Initialize
  useEffect(() => {
    const loadedState = loadGameState();
    setState(loadedState);
    
    // Create avatars
    const initialAvatars: AvatarRuntime[] = loadedState.characters.map(c => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      x: c.home.x,
      y: c.home.y,
      targetX: c.home.x,
      targetY: c.home.y,
      path: [],
      dialogue: "",
      dialogueTimer: 0,
      action: "Se réveille paisiblement",
      thought: "« Une belle journée commence au village. »",
      mood: loadedState.memories[c.id]?.emotionalState || 'peaceful',
      avatarState: 'idle',
      direction: 'down',
      spriteConfig: c.spriteConfig,
      conversationsLeft: 3 - (loadedState.memories[c.id]?.conversationsToday || 0),
      currentEmote: undefined
    }));
    
    avatarsRef.current = initialAvatars;
    setAvatars(initialAvatars);
    if (initialAvatars.length > 0) {
      setSelectedAvatarId(initialAvatars[0].id);
    }
  }, []);

  // Game Loop
  useEffect(() => {
    if (!state || paused) return;

    const tickInterval = speed === 1 ? 3000 : speed === 2 ? 1500 : 600;

    const interval = setInterval(() => {
      // 1. Process Local Tick using live continuous avatar state from avatarsRef
      const currentAvatars = avatarsRef.current.length > 0 ? avatarsRef.current : avatars;
      const { updatedAvatars, updatedWorld, journalEntries } = processLocalTick(
        currentAvatars, 
        state.characters, 
        state.memories, 
        state.world, 
        mapRef.current
      );

      avatarsRef.current = updatedAvatars;
      setAvatars(updatedAvatars);
      
      let nextState = { ...state, world: updatedWorld };
      
      // Add journal entries (encounters, conversations)
      if (journalEntries.length > 0) {
        for (const entry of journalEntries) {
          nextState = addJournalEntry(nextState, {
            virtualTime: entry.virtualTime,
            dayNumber: entry.dayNumber,
            type: entry.type,
            characters: entry.characters,
            text: entry.text,
            saved: false
          });
        }
      }

      // Update ambient sound effects
      sound.updateAmbience(updatedWorld.hours, updatedWorld.weather);

      // 2. Periodic AI Spontaneous Check
      if (shouldCallAI(updatedAvatars, updatedWorld.tickCount)) {
        // Trigger conversation logic for nearby characters
        for (let i = 0; i < updatedAvatars.length; i++) {
          for (let j = i + 1; j < updatedAvatars.length; j++) {
            const a = updatedAvatars[i];
            const b = updatedAvatars[j];
            const dist = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
            if (dist <= 3 && a.dialogueTimer <= 0 && b.dialogueTimer <= 0) {
              const charA = state.characters.find(c => c.id === a.id);
              const charB = state.characters.find(c => c.id === b.id);
              if (charA && charB) {
                fetch('/api/ai/simulate', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ type: 'conversation', charA, charB, world: updatedWorld })
                })
                .then(r => r.json())
                .then(data => {
                  if (data.exchanges && data.exchanges.length > 0) {
                    setAvatars(prev => prev.map(av => {
                      if (av.id === charA.id) return { ...av, dialogue: data.exchanges[0].text, dialogueTimer: 14 };
                      if (av.id === charB.id && data.exchanges[1]) return { ...av, dialogue: data.exchanges[1].text, dialogueTimer: 14 };
                      return av;
                    }));
                  }
                })
                .catch(e => console.error(e));
              }
              break;
            }
          }
        }
      }

      // 3. Save periodically
      if (updatedWorld.tickCount % 5 === 0) {
        saveGameState(nextState);
      }
      
      setState(nextState);
      
    }, tickInterval);

    return () => clearInterval(interval);
  }, [state, avatars, paused, speed]);

  const handleManualTick = () => {
    sound.playTickSound();
    if (!state) return;
    const currentAvatars = avatarsRef.current.length > 0 ? avatarsRef.current : avatars;
    const { updatedAvatars, updatedWorld, journalEntries } = processLocalTick(
      currentAvatars, 
      state.characters, 
      state.memories, 
      state.world, 
      mapRef.current
    );
    avatarsRef.current = updatedAvatars;
    setAvatars(updatedAvatars);
    let nextState = { ...state, world: updatedWorld };
    if (journalEntries.length > 0) {
      for (const entry of journalEntries) {
        nextState = addJournalEntry(nextState, {
          virtualTime: entry.virtualTime,
          dayNumber: entry.dayNumber,
          type: entry.type,
          characters: entry.characters,
          text: entry.text,
          saved: false
        });
      }
    }
    setState(nextState);
  };

  const handleSetTime = (hour: number) => {
    if (!state) return;
    sound.playTickSound();
    const nextState = {
      ...state,
      world: {
        ...state.world,
        hours: hour,
        minutes: 0,
      }
    };
    saveGameState(nextState);
    setState(nextState);
  };

  const handleSetWeather = (w: Weather) => {
    if (!state) return;
    sound.playTickSound();
    const nextState = {
      ...state,
      world: {
        ...state.world,
        weather: w,
      }
    };
    saveGameState(nextState);
    setState(nextState);
  };

  const handleToggleMute = () => {
    const unmuted = sound.toggleMute();
    setIsMuted(!unmuted);
    if (unmuted) {
      sound.playGentleChime();
    }
  };

  const handleSendMessage = async (msgText: string) => {
    if (!selectedAvatarId || !state) return null;
    
    const char = state.characters.find(c => c.id === selectedAvatarId);
    const mem = state.memories[selectedAvatarId];
    if (!char || !mem) return null;

    // Add User msg immediately to UI
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      characterId: char.id,
      sender: 'user',
      text: msgText,
      timestamp: new Date().toISOString()
    };
    
    const stateWithUserMsg = addChatMessage(state, userMsg);
    setState(stateWithUserMsg);

    // Fetch API
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: char.id,
          userMessage: msgText,
          profile: char,
          memory: mem,
          currentAction: avatars.find(a => a.id === char.id)?.action,
          location: "La ville",
          recentHistory: state.chatHistory[char.id]?.slice(-5).map(m => `${m.sender}: ${m.text}`) || []
        })
      });
      
      if (res.ok) {
        const data = await res.json();
        
        if (data.text) {
          const aiMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            characterId: char.id,
            sender: 'character',
            text: data.text,
            timestamp: new Date().toISOString()
          };
          
          let finalState = addChatMessage(stateWithUserMsg, aiMsg);
          finalState.memories[char.id].conversationsToday = (finalState.memories[char.id].conversationsToday || 0) + 1;
          
          saveGameState(finalState);
          setState(finalState);
          sound.playGentleChime();
          
          // Show chat bubble in town
          setAvatars(prev => {
            const next = prev.map(a => {
              if (a.id === char.id) {
                return { ...a, dialogue: data.text, dialogueTimer: 24, currentEmote: 'heart' };
              }
              return a;
            });
            avatarsRef.current = next;
            return next;
          });

          return data;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  const handleSendGift = (giftName: string) => {
    if (!selectedAvatarId || !state) return;
    const char = state.characters.find(c => c.id === selectedAvatarId);
    if (!char) return;

    sound.playGentleChime();

    const reactions: Record<string, string> = {
      'Fleur du jardin': `Oh, cette fleur sent si bon... Merci du fond du cœur.`,
      'Tasse de thé chaud': `Une bonne tasse chaude, ça réchauffe tellement le cœur.`,
      'Pain frais de la boulangerie': `Rien ne vaut l'odeur du pain croustillant ! Merci beaucoup.`,
      'Caresse affectueuse': char.category === 'animal' 
        ? `*Ronronne très fort et se blottit contre vous*` 
        : `Merci pour cette douce pensée... Ça me touche profondément.`
    };

    const reply = reactions[giftName] || `Merci beaucoup, c'est adorable !`;

    // Show dialogue & heart emote
    setAvatars(prev => {
      const next = prev.map(a => {
        if (a.id === char.id) {
          return {
            ...a,
            dialogue: reply,
            dialogueTimer: 18,
            currentEmote: 'heart',
            mood: 'happy' as const
          };
        }
        return a;
      });
      avatarsRef.current = next;
      return next;
    });

    // Add to journal
    const nextState = addJournalEntry(state, {
      virtualTime: `${state.world.hours}h${state.world.minutes.toString().padStart(2, '0')}`,
      dayNumber: state.world.dayNumber,
      type: 'event',
      characters: [char.name],
      text: `Vous avez offert « ${giftName} » à ${char.name}. ${char.name} a souri : « ${reply} »`,
      saved: true
    });
    saveGameState(nextState);
    setState(nextState);
  };

  const handleSaveMoment = (msg: ChatMessage) => {
    if (!state) return;
    sound.playGentleChime();
    const nextState = addJournalEntry(state, {
      virtualTime: `${state.world.hours}h${state.world.minutes.toString().padStart(2, '0')}`,
      dayNumber: state.world.dayNumber,
      type: 'chat',
      characters: [state.characters.find(c => c.id === msg.characterId)?.name || 'Inconnu'],
      text: msg.text,
      saved: true
    });
    saveGameState(nextState);
    setState(nextState);
    alert('Souvenir précieux sauvegardé dans le journal !');
  };

  if (!state) return <div className="p-8 text-white">Chargement du village...</div>;

  const selectedCharacter = selectedAvatarId ? state.characters.find(c => c.id === selectedAvatarId) : null;
  const selectedMemory = selectedAvatarId ? state.memories[selectedAvatarId] : null;
  const selectedAvatar = selectedAvatarId ? avatars.find(a => a.id === selectedAvatarId) : null;

  return (
    <div className="flex h-full w-full bg-[#14111d] overflow-hidden">
      
      {/* Main Column */}
      <div className="flex-1 flex flex-col h-full overflow-hidden p-4">
        
        {/* Header Controls */}
        <header className="flex flex-wrap justify-between items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-3 mb-3 shadow-lg">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-amber-500 tracking-tight flex items-center gap-2">
              <span>🏘️</span>
              <span>Le Village</span>
            </h2>

            {/* Time & Weather Indicator */}
            <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-xl border border-white/5 text-sm">
              <span className="text-lg">
                {state.world.weather === 'sunny' ? '☀️' : state.world.weather === 'rainy' ? '🌧️' : state.world.weather === 'snowy' ? '🌨️' : '☁️'}
              </span>
              <span className="font-semibold text-amber-300">
                {state.world.hours.toString().padStart(2, '0')}h{state.world.minutes.toString().padStart(2, '0')}
              </span>
              <span className="text-xs text-white/50 border-l border-white/10 pl-2">
                Jour {state.world.dayNumber}
              </span>
            </div>

            {/* Time Shortcuts */}
            <div className="hidden lg:flex items-center gap-1 bg-black/20 p-1 rounded-xl border border-white/5 text-xs text-white/70">
              <span className="px-2 text-white/40 font-medium text-[11px]">Sauter à :</span>
              <button 
                onClick={() => handleSetTime(8)}
                className={`px-2 py-1 rounded-lg hover:bg-white/10 transition-colors ${state.world.hours === 8 ? 'bg-amber-500/20 text-amber-300' : ''}`}
                title="8h00 - Matin"
              >
                🌅 Matin
              </button>
              <button 
                onClick={() => handleSetTime(12)}
                className={`px-2 py-1 rounded-lg hover:bg-white/10 transition-colors ${state.world.hours === 12 ? 'bg-amber-500/20 text-amber-300' : ''}`}
                title="12h00 - Midi"
              >
                ☀️ Midi
              </button>
              <button 
                onClick={() => handleSetTime(18)}
                className={`px-2 py-1 rounded-lg hover:bg-white/10 transition-colors ${state.world.hours === 18 ? 'bg-amber-500/20 text-amber-300' : ''}`}
                title="18h00 - Crépuscule"
              >
                🌇 Soir
              </button>
              <button 
                onClick={() => handleSetTime(22)}
                className={`px-2 py-1 rounded-lg hover:bg-white/10 transition-colors ${state.world.hours === 22 ? 'bg-amber-500/20 text-amber-300' : ''}`}
                title="22h00 - Nuit"
              >
                🌙 Nuit
              </button>
            </div>
          </div>
          
          {/* Right Header Controls (Speed, Weather, Audio, Play/Pause) */}
          <div className="flex items-center gap-2">
            {/* Weather Switcher */}
            <div className="flex items-center bg-black/30 rounded-xl p-1 border border-white/5">
              {(['sunny', 'rainy', 'snowy', 'cloudy'] as Weather[]).map(w => (
                <button
                  key={w}
                  onClick={() => handleSetWeather(w)}
                  className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition-all ${
                    state.world.weather === w ? 'bg-white/20 scale-105' : 'opacity-40 hover:opacity-80'
                  }`}
                  title={`Météo : ${w}`}
                >
                  {w === 'sunny' ? '☀️' : w === 'rainy' ? '🌧️' : w === 'snowy' ? '🌨️' : '☁️'}
                </button>
              ))}
            </div>

            {/* Sound Toggle */}
            <button
              onClick={handleToggleMute}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
                !isMuted 
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                  : 'bg-black/30 border-white/10 text-white/50 hover:text-white'
              }`}
              title={isMuted ? 'Activer le son d\'ambiance doux' : 'Couper le son'}
            >
              <span>{isMuted ? '🔇' : '🔊'}</span>
              <span className="hidden sm:inline">{isMuted ? 'Son off' : 'Ambiance'}</span>
            </button>

            {/* Simulation Speed */}
            <div className="bg-black/30 rounded-xl p-1 flex gap-1 border border-white/5">
              {[1, 2, 5].map(s => (
                <button 
                  key={s}
                  onClick={() => setSpeed(s as any)}
                  className={`px-2.5 py-1 text-xs rounded-lg transition-colors font-medium ${
                    speed === s ? 'bg-amber-500 text-white' : 'text-white/50 hover:bg-white/10'
                  }`}
                >
                  ×{s}
                </button>
              ))}
            </div>

            <Button variant={paused ? "primary" : "secondary"} size="sm" onClick={() => setPaused(!paused)}>
              {paused ? '▶ Reprendre' : '⏸ Pause'}
            </Button>
            
            <Button variant="ghost" size="sm" onClick={handleManualTick} title="Avancer d'un tick (15 min)">
              ⏭
            </Button>
          </div>
        </header>

        {/* Canvas Area with Floating Life HUD */}
        <div className="flex-1 rounded-2xl overflow-hidden relative shadow-2xl border border-white/10">
          <GameCanvas 
            avatars={avatars} 
            world={state.world} 
            speed={speed}
            liveAvatarsRef={avatarsRef}
            onAvatarClick={(id) => {
              setSelectedAvatarId(id || null);
            }}
            selectedAvatarId={selectedAvatarId}
          />

          {/* Floating Character Live Life HUD (Bottom Center) */}
          {selectedAvatar && selectedCharacter && selectedMemory && !isChatOpen && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-xl w-[92%] sm:w-auto">
              <CharacterLiveHUD 
                avatar={selectedAvatar}
                profile={selectedCharacter}
                memory={selectedMemory}
                world={state.world}
                onOpenChat={() => setIsChatOpen(true)}
                onSendGift={handleSendGift}
                onClose={() => setSelectedAvatarId(null)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Right Column (Activity Feed & Overheard Events) */}
      <div className="w-80 h-full shrink-0 relative">
        <ActivityFeed avatars={avatars} journal={state.journal} />
        
        {/* Chat Panel Slide Over */}
        {isChatOpen && selectedCharacter && selectedMemory && (
          <div className="absolute inset-y-0 right-0 z-50">
            <ChatPanel 
              character={selectedCharacter}
              memory={selectedMemory}
              currentAction={avatars.find(a => a.id === selectedCharacter.id)?.action || "Se promène"}
              onClose={() => setIsChatOpen(false)}
              onSendMessage={handleSendMessage}
              chatHistory={state.chatHistory[selectedCharacter.id] || []}
              onSaveMoment={handleSaveMoment}
            />
          </div>
        )}
      </div>

    </div>
  );
}
