'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { addCharacterToState, loadGameState, saveGameState } from '@/lib/store';
import { CharacterProfile, CharacterMemory, SpriteConfig } from '@/lib/types';
import { generateDefaultMap, HOUSES, HousePosition } from '@/lib/worldConfig';
import { getRandomWalkableNearby } from '@/lib/world/tileMap';
import { CharacterPreviewCanvas } from '@/components/character/CharacterPreviewCanvas';

interface Preset {
  title: string;
  icon: string;
  name: string;
  role: string;
  category: 'memorial' | 'fictional' | 'animal';
  conversation: string;
  formality: string;
  verbosity: string;
  humor: string;
  sprite: SpriteConfig;
}

const PRESETS: Preset[] = [
  {
    title: 'Grand-père',
    icon: '👴',
    name: 'Papi Henri',
    role: 'Grand-père',
    category: 'memorial',
    conversation: `[Henri] 09:15 : Bah alors, tu as pensé à arroser les tomates ? Il va faire chaud aujourd'hui.\n[Moi] 09:16 : Pas encore Papi, je le ferai ce soir.\n[Henri] 09:18 : Exactement, jamais en plein soleil sinon ça brûle les feuilles. Prends ton temps, la vie est belle.`,
    formality: 'tu',
    verbosity: 'bref',
    humor: 'pince-sans-rire',
    sprite: {
      source: 'procedural',
      texturePath: '',
      palette: { hair: '#e2e8f0', skin: '#e2b58b', clothes: '#47634f', pants: '#2d3b32' },
      hairStyle: 'bald',
      accessory: 'glasses'
    }
  },
  {
    title: 'Grand-mère',
    icon: '👵',
    name: 'Mamie Colette',
    role: 'Grand-mère',
    category: 'memorial',
    conversation: `[Colette] 15:30 : Tu as bien mangé ce midi mon petit ?\n[Moi] 15:32 : Oui Mamie, très bien !\n[Colette] 15:33 : Je prépare une bonne tarte aux pommes pour ton goûter, couvre-toi bien en sortant.`,
    formality: 'tu',
    verbosity: 'normal',
    humor: 'aucun',
    sprite: {
      source: 'procedural',
      texturePath: '',
      palette: { hair: '#cbd5e1', skin: '#f7d0b5', clothes: '#86198f', pants: '#4a044e' },
      hairStyle: 'bun',
      accessory: 'none'
    }
  },
  {
    title: 'Ami(e)',
    icon: '🧑',
    name: 'Lucas',
    role: 'Ami d\'enfance',
    category: 'fictional',
    conversation: `[Lucas] 18:20 : Yo ! On se fait une session au parc ce soir ?\n[Moi] 18:22 : Chaud ! Vers 19h ?\n[Lucas] 18:23 : Parfait mon pote, j'amène de quoi grignoter. Allez à tout de suite !`,
    formality: 'tu',
    verbosity: 'normal',
    humor: 'blagueur',
    sprite: {
      source: 'procedural',
      texturePath: '',
      palette: { hair: '#78350f', skin: '#fcd34d', clothes: '#2563eb', pants: '#1e293b' },
      hairStyle: 'short',
      accessory: 'none'
    }
  },
  {
    title: 'Petit Animal',
    icon: '🐾',
    name: 'Milo',
    role: 'Chat adoré',
    category: 'animal',
    conversation: `[Milo] 08:00 : Miaou ! *se frotte la tête contre votre jambe*\n[Moi] 08:01 : Tu as faim mon gros ?\n[Milo] 08:02 : Prrr... Miaou ! *saute sur le rebord de la fenêtre au soleil*`,
    formality: 'tu',
    verbosity: 'bref',
    humor: 'aucun',
    sprite: {
      source: 'procedural',
      texturePath: '',
      palette: { hair: '#ea580c', skin: '#ea580c', clothes: '#f97316', pants: '#c2410c' },
      isAnimal: true,
      animalType: 'cat',
      accessory: 'collar'
    }
  }
];

export default function CreateCharacterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Step 1: Identity & Style
  const [name, setName] = useState('');
  const [role, setRole] = useState('Ami(e)');
  const [category, setCategory] = useState<'memorial' | 'fictional' | 'animal'>('memorial');
  
  // Sprite configuration
  const [spriteConfig, setSpriteConfig] = useState<SpriteConfig>({
    source: 'procedural',
    texturePath: '',
    palette: { hair: '#4b5563', skin: '#fcd34d', clothes: '#3b82f6', pants: '#1e293b' },
    hairStyle: 'short',
    accessory: 'none',
    isAnimal: false,
    animalType: 'cat'
  });

  // Step 2: Dialogue & Personality
  const [conversationText, setConversationText] = useState('');
  const [formality, setFormality] = useState('tu');
  const [verbosity, setVerbosity] = useState('normal');
  const [humor, setHumor] = useState('aucun');
  
  // Step 3: Analysis Result & Confirmation
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [testUserMsg, setTestUserMsg] = useState('');
  const [testResponse, setTestResponse] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const applyPreset = (preset: Preset) => {
    setName(preset.name);
    setRole(preset.role);
    setCategory(preset.category);
    setConversationText(preset.conversation);
    setFormality(preset.formality);
    setVerbosity(preset.verbosity);
    setHumor(preset.humor);
    setSpriteConfig(preset.sprite);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setConversationText(text);
      };
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/characters/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, conversationText, formality, verbosity, humor })
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisResult(data);
        setStep(3);
      } else {
        alert("Erreur lors de l'analyse");
      }
    } catch (e) {
      console.error(e);
      alert("Erreur de connexion");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTestDialogue = async () => {
    if (!testUserMsg.trim()) return;
    setIsTesting(true);
    try {
      const mockProfile: CharacterProfile = {
        id: 'test',
        slug: 'test',
        name,
        role,
        category,
        personality: analysisResult?.personality || ['bienveillant'],
        speechStyle: analysisResult?.speechStyle || { formality: 'tu', verbosity: 'normal', humor: 'aucun', typicalExpressions: [], languageTicks: [] },
        catchphrases: analysisResult?.catchphrases || [],
        routine: {},
        home: { x: 3, y: 3 },
        speed: 1,
        spriteConfig,
        relationships: [],
        createdAt: new Date().toISOString()
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: 'test',
          userMessage: testUserMsg,
          profile: mockProfile,
          memory: { coreMemories: [], recentMemories: [], emotionalState: 'peaceful', energy: 1, conversationsToday: 0 },
          currentAction: "Vous écoute avec attention",
          location: "La ville"
        })
      });

      if (res.ok) {
        const d = await res.json();
        setTestResponse(d.text);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTesting(false);
    }
  };

  const handleFinish = () => {
    const profile: CharacterProfile = {
      id: `char_${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name,
      role,
      category,
      personality: analysisResult?.personality || ['chaleureux', 'calme'],
      speechStyle: analysisResult?.speechStyle || { formality: (formality as any), verbosity: (verbosity as any), humor: (humor as any), typicalExpressions: [], languageTicks: [] },
      catchphrases: analysisResult?.catchphrases || [
        "C'est un plaisir de te voir.",
        "Prends bien soin de toi.",
        "Le temps passe si vite."
      ],
      routine: analysisResult?.suggestedRoutine || {
        "08:00": "Se réveille et observe la place du village",
        "11:00": "Fait une agréable promenade vers le parc",
        "13:00": "Déjeune paisiblement",
        "15:30": "Lit un livre sur un banc près de la fontaine",
        "18:30": "Profite de la douceur du crépuscule",
        "21:00": "Rentre se reposer à la maison"
      },
      home: { x: 3, y: 3 },
      speed: category === 'animal' ? 1.8 : 1.0,
      spriteConfig,
      relationships: [],
      allowSocialInteractions: true,
      createdAt: new Date().toISOString()
    };

    // Find free house or random pleasant spot
    const map = generateDefaultMap();
    const freeHouse = HOUSES.find(h => !h.occupied);
    if (freeHouse) {
      profile.home = { x: freeHouse.doorX, y: freeHouse.doorY };
    } else {
      profile.home = getRandomWalkableNearby(map, 14, 10, 6);
    }

    const memory: CharacterMemory = {
      coreMemories: analysisResult?.sampleDialogues || [
        "Aime la paix et la tranquillité du village.",
        "Garde toujours une pensée tendre pour ceux qui restent."
      ],
      recentMemories: [],
      emotionalState: 'peaceful',
      energy: 1,
      conversationsToday: 0
    };

    const state = loadGameState();
    const newState = addCharacterToState(state, profile, memory);
    saveGameState(newState);

    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#14111d] text-white/90 p-6 md:p-10 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amber-500 tracking-tight">Accueillir un Habitant</h1>
            <p className="text-white/50 text-sm mt-1">
              Faites revivre les souvenirs de quelqu'un de cher ou créez un nouveau compagnon de vie.
            </p>
          </div>

          <Button variant="ghost" onClick={() => router.push('/')}>
            ← Retour à la ville
          </Button>
        </div>

        {/* Step Progress Bar */}
        <div className="flex items-center gap-3 mb-8">
          {[
            { num: 1, label: 'Identité & Apparence' },
            { num: 2, label: 'Façon de parler' },
            { num: 3, label: 'Aperçu & Installation' }
          ].map(s => (
            <div key={s.num} className="flex-1 flex flex-col gap-1.5">
              <div className={`h-2 rounded-full transition-all ${s.num <= step ? 'bg-amber-500 shadow-md shadow-amber-500/20' : 'bg-white/10'}`} />
              <span className={`text-[11px] font-medium ${s.num === step ? 'text-amber-400' : 'text-white/40'}`}>
                Étape {s.num} : {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Quick Presets Selection (Available in Step 1) */}
        {step === 1 && (
          <div className="mb-6">
            <h3 className="text-xs uppercase tracking-wider text-white/50 mb-3 font-semibold">
              Modèles rapides (1 clic pour pré-remplir)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PRESETS.map(p => (
                <button
                  key={p.title}
                  onClick={() => applyPreset(p)}
                  className="bg-white/5 hover:bg-amber-500/10 border border-white/10 hover:border-amber-500/40 p-3 rounded-xl flex items-center gap-3 text-left transition-all group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{p.icon}</span>
                  <div>
                    <span className="font-bold text-sm text-white/90 group-hover:text-amber-400 block">{p.title}</span>
                    <span className="text-[11px] text-white/40">{p.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 1: IDENTITY & APPEARANCE */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Column */}
            <Card className="lg:col-span-2 p-6 space-y-5 bg-[#1f1a2c]/90 border-white/10">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>👤</span>
                <span>Identité du personnage</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Nom ou Surnom</label>
                  <input 
                    className="w-full bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none transition-colors"
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    placeholder="ex: Papi Albert, Mamie Sophie..." 
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/70 mb-1.5">Rôle / Lien</label>
                  <input 
                    className="w-full bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none transition-colors"
                    value={role} 
                    onChange={e => setRole(e.target.value)}
                    placeholder="ex: Grand-père, Voisine, Ami..." 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">Catégorie</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'memorial', label: '🕊️ Mémorial', desc: 'Personne disparue' },
                    { id: 'fictional', label: '🎭 Imaginaire', desc: 'Habitant du village' },
                    { id: 'animal', label: '🐾 Animal', desc: 'Compagnon à 4 pattes' },
                  ].map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setCategory(c.id as any);
                        setSpriteConfig(prev => ({ ...prev, isAnimal: c.id === 'animal' }));
                      }}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        category === c.id
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <span className="font-bold text-xs block">{c.label}</span>
                      <span className="text-[10px] text-white/40 block mt-0.5">{c.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Appearance Studio */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <h3 className="text-xs uppercase tracking-wider text-white/50 font-semibold">
                  Studio d'apparence pixel art
                </h3>

                {!spriteConfig.isAnimal ? (
                  <>
                    {/* Hair Style */}
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">Coupe de cheveux</label>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {[
                          { id: 'short', label: 'Courts' },
                          { id: 'long', label: 'Longs' },
                          { id: 'bald', label: 'Calvitie' },
                          { id: 'bun', label: 'Chignon' },
                          { id: 'curly', label: 'Bouclés' },
                          { id: 'hat', label: 'Casquette' },
                        ].map(h => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => setSpriteConfig(prev => ({ ...prev, hairStyle: h.id as any }))}
                            className={`p-2 text-xs rounded-lg border text-center transition-all ${
                              spriteConfig.hairStyle === h.id
                                ? 'bg-amber-500 text-white border-amber-400 font-semibold'
                                : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                            }`}
                          >
                            {h.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Accessories */}
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">Accessoire</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'none', label: 'Aucun' },
                          { id: 'glasses', label: '👓 Lunettes' },
                          { id: 'mustache', label: '🧔 Moustache' },
                        ].map(a => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setSpriteConfig(prev => ({ ...prev, accessory: a.id as any }))}
                            className={`p-2 text-xs rounded-lg border text-center transition-all ${
                              spriteConfig.accessory === a.id
                                ? 'bg-amber-500 text-white border-amber-400 font-semibold'
                                : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Colors Palettes */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] text-white/60 mb-1">Vêtements</label>
                        <input 
                          type="color" 
                          value={spriteConfig.palette.clothes}
                          onChange={e => setSpriteConfig(prev => ({
                            ...prev, 
                            palette: { ...prev.palette, clothes: e.target.value }
                          }))}
                          className="w-full h-8 rounded-lg cursor-pointer bg-transparent border border-white/10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-white/60 mb-1">Cheveux</label>
                        <input 
                          type="color" 
                          value={spriteConfig.palette.hair}
                          onChange={e => setSpriteConfig(prev => ({
                            ...prev, 
                            palette: { ...prev.palette, hair: e.target.value }
                          }))}
                          className="w-full h-8 rounded-lg cursor-pointer bg-transparent border border-white/10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-white/60 mb-1">Teint de peau</label>
                        <input 
                          type="color" 
                          value={spriteConfig.palette.skin}
                          onChange={e => setSpriteConfig(prev => ({
                            ...prev, 
                            palette: { ...prev.palette, skin: e.target.value }
                          }))}
                          className="w-full h-8 rounded-lg cursor-pointer bg-transparent border border-white/10"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-white/60 mb-1">Pantalon</label>
                        <input 
                          type="color" 
                          value={spriteConfig.palette.pants || '#1e293b'}
                          onChange={e => setSpriteConfig(prev => ({
                            ...prev, 
                            palette: { ...prev.palette, pants: e.target.value }
                          }))}
                          className="w-full h-8 rounded-lg cursor-pointer bg-transparent border border-white/10"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs text-white/60 mb-1.5">Couleur du pelage</label>
                    <input 
                      type="color" 
                      value={spriteConfig.palette.clothes}
                      onChange={e => setSpriteConfig(prev => ({
                        ...prev, 
                        palette: { hair: e.target.value, skin: e.target.value, clothes: e.target.value, pants: e.target.value }
                      }))}
                      className="w-full h-10 rounded-xl cursor-pointer bg-transparent border border-white/10"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={() => setStep(2)} disabled={!name.trim()}>
                  Suivant : Façon de parler →
                </Button>
              </div>
            </Card>

            {/* Live Preview Column */}
            <div className="flex flex-col items-center justify-start gap-4">
              <CharacterPreviewCanvas 
                spriteConfig={spriteConfig} 
                name={name || 'Votre personnage'} 
                isAnimal={category === 'animal'}
              />

              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-xs text-white/60 leading-relaxed text-center">
                💡 Le personnage s'animera automatiquement dans la ville selon sa routine et les saisons.
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: DIALOGUE & SPEECH STYLE */}
        {step === 2 && (
          <Card className="p-6 space-y-6 bg-[#1f1a2c]/90 border-white/10">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>💬</span>
              <span>Sa façon de parler et ses expressions</span>
            </h2>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-white/70">
                  Exemples de messages ou phrases fétiches
                </label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer text-xs text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1">
                    <span>📁 Importer un fichier .txt</span>
                    <input 
                      type="file" 
                      accept=".txt" 
                      onChange={handleFileUpload}
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              <textarea 
                className="w-full h-40 bg-black/30 border border-white/10 rounded-xl p-3.5 text-sm focus:border-amber-500 focus:outline-none transition-colors font-mono leading-relaxed"
                value={conversationText}
                onChange={e => setConversationText(e.target.value)}
                placeholder="Collez ici des extraits de SMS, de WhatsApp ou ses expressions favorites...&#10;Ex: « Prends ton temps, les tomates s'arrosent le soir ! »"
              />
              <p className="text-[11px] text-white/40 mt-1.5">
                Notre IA va analyser ces phrases pour recréer fidèlement son vocabulaire, son rythme et sa chaleur humaine.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">Forme d'adresse</label>
                <select 
                  className="w-full bg-[#171320] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                  value={formality} 
                  onChange={e => setFormality(e.target.value)}
                >
                  <option value="tu">Tutoiement (Chaleureux & Proche)</option>
                  <option value="vous">Vouvoiement (Poli & Respectueux)</option>
                  <option value="mixte">Mixte</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">Verbosité</label>
                <select 
                  className="w-full bg-[#171320] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                  value={verbosity} 
                  onChange={e => setVerbosity(e.target.value)}
                >
                  <option value="bref">Bref (Phrases concises)</option>
                  <option value="normal">Normal (Équilibré)</option>
                  <option value="bavard">Bavard (Aime raconter)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">Humour</label>
                <select 
                  className="w-full bg-[#171320] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-amber-500 outline-none"
                  value={humor} 
                  onChange={e => setHumor(e.target.value)}
                >
                  <option value="aucun">Sérieux / Tendre</option>
                  <option value="pince-sans-rire">Pince-sans-rire</option>
                  <option value="blagueur">Blagueur & Taquin</option>
                  <option value="sarcastique">Sarcastique léger</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-white/10">
              <Button variant="ghost" onClick={() => setStep(1)}>
                ← Retour
              </Button>
              <Button onClick={handleAnalyze} disabled={isAnalyzing || !conversationText.trim()}>
                {isAnalyzing ? "🧠 Analyse de la personnalité en cours..." : "Analyser & Voir le résultat →"}
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 3: PREVIEW & FINAL INSTALLATION */}
        {step === 3 && analysisResult && (
          <div className="space-y-6">
            <Card className="p-6 bg-[#1f1a2c]/90 border-white/10 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-amber-400">Portrait de {name}</h2>
                  <p className="text-xs text-white/50">{role} • {category}</p>
                </div>
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg"
                  style={{ backgroundColor: spriteConfig.palette.clothes }}
                >
                  {category === 'animal' ? '🐾' : name[0]}
                </div>
              </div>

              {/* Personality traits */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">Traits de personnalité</h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.personality?.map((p: string, i: number) => (
                    <span key={i} className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs px-3 py-1 rounded-full font-medium">
                      ✨ {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Catchphrases */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">Expressions typiques retenues</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {analysisResult.catchphrases?.map((c: string, i: number) => (
                    <div key={i} className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-xs text-white/90 italic">
                      « {c} »
                    </div>
                  ))}
                </div>
              </div>

              {/* Routine Preview */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">Routine suggérée dans le village</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(analysisResult.suggestedRoutine || {}).slice(0, 6).map(([time, act]: any) => (
                    <div key={time} className="bg-white/5 p-2 rounded-lg border border-white/5 text-xs">
                      <span className="font-bold text-amber-400 mr-1.5">{time}</span>
                      <span className="text-white/70">{act}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Interactive Dialogue Test */}
              <div className="p-4 bg-black/40 rounded-2xl border border-amber-500/20 space-y-3">
                <h3 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <span>🎙️</span>
                  <span>Tester une réplique en direct avec {name}</span>
                </h3>
                
                <div className="flex gap-2">
                  <input 
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:border-amber-500 outline-none"
                    placeholder="Écrivez un petit mot (ex: « Salut, comment vas-tu ? »)"
                    value={testUserMsg}
                    onChange={e => setTestUserMsg(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleTestDialogue()}
                    disabled={isTesting}
                  />
                  <Button size="sm" onClick={handleTestDialogue} disabled={isTesting || !testUserMsg.trim()}>
                    {isTesting ? "..." : "Tester"}
                  </Button>
                </div>

                {testResponse && (
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl text-xs text-amber-100 italic animate-fadeIn">
                    <strong>{name} :</strong> « {testResponse} »
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4 border-t border-white/10">
                <Button variant="ghost" onClick={() => setStep(2)}>
                  ← Modifier
                </Button>
                <Button variant="primary" onClick={handleFinish} className="shadow-lg shadow-amber-500/20">
                  🏡 Installer {name} dans la ville !
                </Button>
              </div>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}
