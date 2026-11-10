'use client';

import React, { useState } from 'react';
import { clearGameState } from '@/lib/store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('*******************');
  const [showKey, setShowKey] = useState(false);

  const handleReset = () => {
    if (confirm("ATTENTION : Cela va effacer TOUTE la ville, tous les personnages et tous les souvenirs. Êtes-vous sûr(e) ?")) {
      clearGameState();
      window.location.href = '/';
    }
  };

  const handleExport = () => {
    const data = localStorage.getItem('metaverse_souvenirs_state');
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `metaverse_souvenirs_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1625] text-white/90 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-amber-500 mb-8">Réglages</h1>
        
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">🧠 Intelligence Artificielle</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-1 text-white/70">Clé API Gemini (Server-side)</label>
                <div className="flex gap-2">
                  <input 
                    type={showKey ? "text" : "password"}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-white/50 cursor-not-allowed" 
                    value={apiKey} 
                    disabled
                  />
                  <Button variant="secondary" onClick={() => setShowKey(!showKey)}>
                    {showKey ? 'Cacher' : 'Voir'}
                  </Button>
                </div>
                <p className="text-xs text-white/40 mt-1">
                  La clé est stockée de manière sécurisée dans le fichier `.env.local` du serveur.
                </p>
              </div>
              
              <div>
                <label className="block text-sm mb-1 text-white/70">Fréquence d'appels IA</label>
                <select className="w-full bg-[#231e30] border border-white/10 p-2 rounded-lg text-white">
                  <option value="eco">Économique (Moins d'événements spontanés)</option>
                  <option value="normal">Normal</option>
                  <option value="rich">Riche (Plus d'interactions)</option>
                </select>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">☁️ Persistance (Firebase)</h2>
            <div className="space-y-4">
              <p className="text-sm text-white/60">
                La configuration Firebase doit être définie dans `.env.local`. Actuellement, le jeu utilise le localStorage pour le développement.
              </p>
            </div>
          </Card>

          <Card className="p-6 border-red-500/20">
            <h2 className="text-xl font-bold mb-4 text-red-400">Sauvegarde & Restauration</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button variant="secondary" onClick={handleExport} className="flex-1">
                📥 Exporter les données (JSON)
              </Button>
              <label className="flex-1">
                <span className="w-full h-full flex items-center justify-center px-4 py-2 bg-white/10 hover:bg-white/15 text-white/90 rounded-xl cursor-pointer text-sm font-medium border border-white/10 transition-colors">
                  📤 Importer une sauvegarde
                </span>
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        try {
                          const json = JSON.parse(event.target?.result as string);
                          if (json.characters && json.world) {
                            localStorage.setItem('metaverse_souvenirs_state', JSON.stringify(json));
                            alert('Sauvegarde restaurée avec succès !');
                            window.location.href = '/';
                          } else {
                            alert('Fichier de sauvegarde invalide.');
                          }
                        } catch (err) {
                          alert('Erreur lors de la lecture du fichier JSON.');
                        }
                      };
                      reader.readAsText(file);
                    }
                  }} 
                  className="hidden" 
                />
              </label>
              <Button variant="danger" onClick={handleReset} className="flex-1">
                🗑️ Réinitialiser
              </Button>
            </div>
          </Card>

          <div className="text-center text-white/30 text-xs mt-12">
            Le Metaverse des Souvenirs v2.0 • Créé avec ❤️
          </div>
        </div>
      </div>
    </div>
  );
}
