'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CharacterProfile, CharacterMemory, ChatMessage, AIChatResult } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface ChatPanelProps {
  character: CharacterProfile;
  memory: CharacterMemory;
  currentAction: string;
  onClose: () => void;
  onSendMessage: (msg: string) => Promise<AIChatResult | null>;
  chatHistory: ChatMessage[];
  onSaveMoment: (msg: ChatMessage) => void;
}

export function ChatPanel({ 
  character, 
  memory, 
  currentAction, 
  onClose, 
  onSendMessage, 
  chatHistory, 
  onSaveMoment 
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const maxConversations = 3;
  const conversationsLeft = Math.max(0, maxConversations - (memory.conversationsToday || 0));

  const suggestions = [
    `Bonjour ${character.name}, comment vas-tu ?`,
    `Que fais-tu de beau aujourd'hui ?`,
    `Ça me fait tellement plaisir d'avoir de tes nouvelles.`,
  ];

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || conversationsLeft <= 0 || isLoading) return;

    setIsLoading(true);
    setInput('');
    await onSendMessage(text);
    setIsLoading(false);
  };

  return (
    <div className="fixed top-0 right-0 h-full w-96 bg-[#171322] border-l border-white/10 shadow-2xl flex flex-col z-50 animate-slideRight">
      
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg border border-white/10 shadow-inner" 
            style={{ backgroundColor: character.spriteConfig.palette.clothes }}
          >
            {character.spriteConfig?.isAnimal ? '🐾' : character.name[0]}
          </div>
          <div>
            <h3 className="font-bold text-white leading-tight">{character.name}</h3>
            <p className="text-xs text-white/50">{currentAction}</p>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="text-white/40 hover:text-white text-xl p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          ✕
        </button>
      </div>
      
      {/* Daily Limits Header */}
      <div className="px-4 py-2 bg-black/40 text-[11px] flex justify-between items-center text-white/60 border-b border-white/5">
        <Badge text={character.category} variant={character.category as any} />
        <span className={`font-medium ${conversationsLeft > 0 ? 'text-amber-400' : 'text-rose-400'}`}>
          🗨️ {conversationsLeft}/{maxConversations} échanges restants
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {chatHistory.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <span className="text-3xl block">🕊️</span>
            <p className="text-sm text-white/70 font-medium">
              Entamez un échange doux avec {character.name}.
            </p>
            <p className="text-xs text-white/40 leading-relaxed">
              Une présence réconfortante, respectueuse de vos souvenirs.
            </p>

            {/* Starter Suggestion Pills */}
            <div className="pt-4 space-y-2">
              <span className="text-[11px] uppercase tracking-wider text-white/30 font-semibold block">
                Idées de messages :
              </span>
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(sug)}
                  className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 text-xs text-white/80 transition-all active:scale-98"
                >
                  « {sug} »
                </button>
              ))}
            </div>
          </div>
        ) : (
          chatHistory.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            return (
              <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                  isUser 
                    ? 'bg-amber-500 text-white rounded-br-none' 
                    : 'bg-white/10 text-white/95 rounded-bl-none border border-white/5'
                }`}>
                  {msg.text}
                </div>
                {!isUser && (
                  <button 
                    onClick={() => onSaveMoment(msg)}
                    className="text-[10px] text-white/40 hover:text-amber-400 flex items-center gap-1 transition-colors pl-1"
                    title="Sauvegarder ce mot précieux dans le journal"
                  >
                    <span>⭐</span>
                    <span>Garder en souvenir</span>
                  </button>
                )}
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-white/50 text-xs italic p-2 bg-white/5 rounded-xl w-fit">
            <span className="animate-pulse">● ● ●</span>
            <span>{character.name} vous répond...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10 bg-white/5 space-y-2">
        {conversationsLeft > 0 ? (
          <div className="flex gap-2">
            <input 
              className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 placeholder:text-white/30"
              placeholder={`Écrire à ${character.name}...`}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              maxLength={120}
              disabled={isLoading}
            />
            <Button 
              onClick={() => handleSend()} 
              disabled={!input.trim() || isLoading} 
              size="sm"
              className="shadow-md shadow-amber-500/20"
            >
              Envoyer
            </Button>
          </div>
        ) : (
          <div className="text-center p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-white/60 space-y-1">
            <p className="font-semibold text-amber-400">À demain pour de nouveaux échanges.</p>
            <p className="text-[11px] text-white/40 leading-snug">
              Ce repos quotidien honore la mémoire de {character.name} en toute quiétude.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
