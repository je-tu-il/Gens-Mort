'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Sidebar() {
  const currentPath = usePathname();

  const links = [
    { href: '/', icon: '🏘️', label: 'La Ville' },
    { href: '/characters', icon: '👥', label: 'Habitants' },
    { href: '/create', icon: '➕', label: 'Nouveau' },
    { href: '/journal', icon: '📖', label: 'Journal' },
    { href: '/settings', icon: '⚙️', label: 'Réglages' },
  ];

  return (
    <div className="w-64 h-full bg-[#1a1625] border-r border-white/5 flex flex-col pt-8">
      <div className="px-6 mb-10">
        <h1 className="text-xl font-bold text-amber-500 tracking-tight leading-tight">Metaverse<br/>des Souvenirs</h1>
      </div>
      
      <nav className="flex-1 flex flex-col gap-2 px-4">
        {links.map(link => {
          const isActive = currentPath === link.href;
          return (
            <Link 
              key={link.href} 
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                  : 'text-white/60 hover:bg-white/5 hover:text-white/90'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 mt-auto text-xs text-white/30 text-center">
        Un outil de deuil doux.<br/>© 2026
      </div>
    </div>
  );
}
