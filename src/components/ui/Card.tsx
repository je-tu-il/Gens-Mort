'use client';
import React from 'react';

export function Card({ children, className = '', onClick, interactive = false }: { children: React.ReactNode, className?: string, onClick?: () => void, interactive?: boolean }) {
  const base = "bg-[#231e30] border border-white/5 rounded-2xl shadow-lg";
  const hover = interactive ? "hover:scale-[1.01] hover:border-white/20 transition-all cursor-pointer" : "";
  return (
    <div className={`${base} ${hover} ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}
