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
    <aside className="memories-sidebar w-64 h-full bg-[#1a1625] border-r border-white/5 flex flex-col pt-8">
      <div className="memories-brand px-6 mb-10">
        <h1 className="text-xl font-bold text-amber-500 tracking-tight leading-tight">Metaverse<br/> des Souvenirs</h1>
      </div>
      
      <nav aria-label="Navigation principale" className="memories-nav flex-1 flex flex-col gap-2 px-4">
        {links.map(link => {
          const isActive = currentPath === link.href;
          return (
            <Link 
              key={link.href} 
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                  : 'text-white/60 hover:bg-white/5 hover:text-white/90'
              }`}
            >
              <span className="text-xl" aria-hidden="true">{link.icon}</span>
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>

    </aside>
  );
}
