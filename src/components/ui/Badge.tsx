'use client';
import React from 'react';

export function Badge({ text, variant = 'custom', className = '' }: { text: string, variant?: 'memorial' | 'fictional' | 'animal' | 'mood' | 'custom', className?: string }) {
  const styles = {
    memorial: "bg-purple-500/20 text-purple-300",
    fictional: "bg-blue-500/20 text-blue-300",
    animal: "bg-green-500/20 text-green-300",
    mood: "bg-white/10 text-white/80",
    custom: "bg-white/10 text-white/80"
  };
  
  const icons = {
    memorial: "🕊️ ",
    fictional: "🎭 ",
    animal: "🐾 ",
    mood: "",
    custom: ""
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[variant]} ${className}`}>
      {icons[variant]}{text}
    </span>
  );
}
