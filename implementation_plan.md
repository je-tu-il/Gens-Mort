# Le Metaverse des Souvenirs — Plan v2

## Vision

Une ville pixelisée vivante où les personnes disparues continuent de vivre. L'utilisateur **observe** principalement, avec des interactions **limitées et encadrées** — un outil de deuil sain, pas un chatbot addictif.

---

## Regard Critique — Ce que je changerais par rapport à v1

> [!CAUTION]
> **Problème majeur v1 : Architecture incompatible avec Vercel.**
> Vercel = serverless. Pas de processus persistant. Le `state.ts` actuel (mémoire in-process) est **perdu à chaque cold start** (toutes les ~5 min d'inactivité). L'auto-tick côté serveur est **impossible**. Le `fs.readFileSync` ne fonctionne **pas en écriture** sur Vercel (filesystem read-only sauf `/tmp`).
>
> **Solution** : Firebase Firestore pour toute la persistance + simulation pilotée côté **client** (le navigateur gère le timer des ticks, les API routes ne font que les appels IA et la lecture/écriture Firebase).

> [!IMPORTANT]
> **Critique : La conversation directe doit être volontairement bridée.**
> Tu as raison sur ce point. Un chat illimité avec un "fantôme IA" crée de la dépendance, pas du deuil sain. Je propose des contraintes fermes :
> - **3 échanges maximum par personnage par jour** (jour virtuel = ~40 ticks)
> - **Cooldown de 2h virtuelles** entre chaque conversation avec le même personnage
> - **Messages courts** : max 2-3 phrases par réponse
> - **Le personnage peut refuser** : "Je suis occupé là, on se parle plus tard" (basé sur son état)
> - **Pas de conversation profonde** : le perso reste en surface, comme un souvenir fragmenté
> - **Indicateur visuel** : jauge de conversations restantes visible

> [!WARNING]
> **Critique : PixiJS est lourd pour ce projet.**
> PixiJS (200KB+ gzipped) est un moteur 2D complet avec WebGL — overkill pour une grille de sprites 32x32. MAIS c'est déjà installé et ça fonctionne. On le garde, mais on l'utilise mieux (sprite batching, pas de re-render inutile). Si les perfs deviennent un problème, on migrera vers un Canvas 2D natif.

> [!NOTE]
> **Critique : Le modèle Gemini.**
> Ta clé gère aussi des petits modèles. On utilise `gemini-2.0-flash-lite` (le plus petit et le moins cher). Les prompts doivent être **ultra-précis et courts** pour compenser la capacité réduite du modèle. Pas de contexte inutile, pas de consignes ambiguës. Chaque prompt spécifie le format exact attendu avec un exemple.

---

## Décisions Techniques Actées

| Décision | Choix | Raison |
|----------|-------|--------|
| **Persistance** | Firebase Firestore | Gratuit (50K reads/jour), compatible Vercel, temps réel |
| **Import conversations** | Fichiers `.txt` uniquement | Simple, universel, future extension Chrome |
| **Modèle IA** | `gemini-2.0-flash-lite` | Le moins cher, suffisant avec bons prompts |
| **Grille ville** | 30×24 (960×768px @ 32px/tile) | Place pour 20+ habitants + lieux |
| **Simulation** | Client-side (timer navigateur) | Vercel serverless = pas de long-running |
| **Conversations** | Limitées (3/jour/perso) | Choix éthique — deuil sain |
| **Sprites** | Procédural (code) + option IA | Coûts limités par défaut |
| **Hébergement** | Vercel | Next.js natif |

---

## Proposed Changes

### Phase 1 — Firebase + Types + Fondation (Priorité critique)

Sans ça, rien ne tient sur Vercel.

#### [NEW] Dépendance `firebase` dans [package.json](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/package.json)

```bash
npm install firebase
```

#### [NEW] [src/lib/firebase.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/firebase.ts)

Initialisation Firebase côté client :
```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  // ...
});

export const db = getFirestore(app);
```

Structure Firestore :
```
/characters/{slug}/
  profile: CharacterProfile
  memory: CharacterMemory
  conversations: [{timestamp, messages}]

/world/
  state: WorldState
  map: TileData[][]
  events: WorldEvent[]

/journal/
  {entryId}: JournalEntry
```

#### [MODIFY] [types.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/types.ts)

Types enrichis (version allégée vs v1, focus sur l'essentiel) :

```typescript
// === PERSONNAGE ===
interface CharacterProfile {
  id: string;
  slug: string;
  name: string;
  nickname?: string;
  role: string;
  category: 'memorial' | 'fictional' | 'animal';
  
  personality: string[];
  speechStyle: SpeechStyle;
  catchphrases: string[];
  
  routine: Record<string, string>;  // "08:00" → "action"
  home: { x: number; y: number };
  speed: number;
  
  spriteConfig: SpriteConfig;
  relationships: { targetId: string; type: string; sentiment: number }[];
  
  createdAt: string;
}

interface SpeechStyle {
  formality: 'tu' | 'vous' | 'mixte';
  verbosity: 'bref' | 'normal' | 'bavard';
  humor: 'pince-sans-rire' | 'blagueur' | 'sarcastique' | 'aucun';
  typicalExpressions: string[];   // Max 5
  languageTicks: string[];        // Max 3
}

interface SpriteConfig {
  source: 'procedural' | 'generated' | 'custom';
  texturePath: string;
  palette: { hair: string; skin: string; clothes: string };
}

// === MÉMOIRE ===
interface CharacterMemory {
  coreMemories: string[];          // Immuables, max 10
  recentMemories: string[];        // FIFO, max 15
  emotionalState: 'happy' | 'neutral' | 'sad' | 'peaceful' | 'excited';
  energy: number;                  // 0-1
  conversationsToday: number;      // Reset chaque jour virtuel
}

// === MONDE ===
interface WorldState {
  hours: number;
  minutes: number;
  dayPhase: 'dawn' | 'morning' | 'noon' | 'afternoon' | 'evening' | 'night';
  weather: 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'foggy';
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  dayNumber: number;
  tickCount: number;
}

// === AVATAR RUNTIME (client-side) ===
interface AvatarRuntime {
  id: string;
  slug: string;
  name: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  path: { x: number; y: number }[]; // Chemin A*
  dialogue: string;
  action: string;
  thought: string;
  mood: string;
  state: 'idle' | 'walking' | 'talking' | 'resting';
  direction: 'up' | 'down' | 'left' | 'right';
  spriteConfig: SpriteConfig;
  conversationsLeft: number;       // Pour l'UI
}
```

#### [NEW] [src/lib/worldConfig.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/worldConfig.ts)

Carte par défaut 30×24 avec lieux nommés :

```
Légende de la carte :
🏠 = Maisons (20 emplacements numérotés, assignés aux personnages)
🌳 = Parc central avec le Grand Chêne + bancs
⛲ = Fontaine
🏪 = Boulangerie, épicerie
📮 = Boîte aux lettres (point de passage du facteur)
⛪ = Petite chapelle
🌸 = Jardins/potagers
🛤️ = Chemins pavés
🌊 = Petit ruisseau avec pont
💡 = Lampadaires (éclairent la nuit)
```

Chaque lieu a un `label` pour le contexte IA ("Albert est près de la fontaine du parc").

---

### Phase 2 — Moteur Hybride IA/Local (Réduction coûts ×10)

#### [MODIFY] [engine.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/simulation/engine.ts)

**Refonte majeure** — Le moteur devient un orchestrateur léger :

```
Chaque tick côté CLIENT :
│
├── tickLocal() — TOUJOURS (0 API)
│   ├── Avancer chaque perso sur son path A*
│   ├── Suivre la routine (heure → action prédéfinie)
│   ├── Rejouer une catchphrase aléatoire si idle
│   ├── Vérifier les proximités entre personnages
│   └── Mettre à jour météo/lumière/saison
│
├── tickAI() — CONDITIONNEL (~1 appel tous les 5-8 ticks)
│   ├── SI 2+ personnages à < 3 cases → conversation IA batchée
│   ├── SI événement spécial → réaction IA
│   ├── SI aléatoire (15% de chance par tick) → pensée/action spontanée
│   └── Format : 1 seul appel API pour TOUS les personnages concernés
│
└── tickPersist() — Toutes les 10 ticks
    └── Sauvegarder l'état dans Firestore
```

#### [NEW] [src/lib/simulation/behaviorEngine.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/simulation/behaviorEngine.ts)

Le cœur du comportement **sans API** :

```typescript
function computeLocalBehavior(
  avatar: AvatarRuntime, 
  profile: CharacterProfile, 
  world: WorldState,
  others: AvatarRuntime[]
): AvatarUpdate {
  
  // 1. Routine : quelle action pour cette heure ?
  const scheduledAction = findScheduledAction(profile.routine, world.hours, world.minutes);
  
  // 2. Où aller ? (lieu associé à l'action)
  const targetSpot = resolveActionLocation(scheduledAction, profile, world);
  
  // 3. Dialogue local (pas d'IA)
  const dialogue = pickLocalDialogue(avatar, profile, scheduledAction, world);
  //    → Pioche dans : catchphrases, expressions typiques, réactions météo prédéfinies
  //    → Ex: "Bah dis donc, il fait pas chaud aujourd'hui" (si météo = cloudy)
  
  // 4. Interaction sociale basique
  const nearbyAvatar = findNearest(avatar, others, maxDistance: 3);
  if (nearbyAvatar) {
    // Salutation prédéfinie, pas d'IA
    dialogue = pickGreeting(profile, nearbyAvatar);
  }
  
  return { targetX, targetY, dialogue, action: scheduledAction, ... };
}
```

Banque de phrases prédéfinies par contexte (météo, heure, action, rencontre) — générée une seule fois par personnage à la création.

#### [NEW] [src/lib/simulation/conversationEngine.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/simulation/conversationEngine.ts)

Conversations entre personnages (appel IA batché) :

Prompt ultra-précis pour `gemini-2.0-flash-lite` :
```
Tu génères un échange entre 2 personnages.
PERSO A: Albert (calme, nostalgique, expressions: "bah dis donc", "c'est comme ça")  
PERSO B: Mme Dupont (bavarde, curieuse, expressions: "vous savez quoi", "figurez-vous")
LIEU: banc du parc, HEURE: 15h, MÉTÉO: ensoleillé
CONTEXTE: Ils se croisent au parc.

RÈGLES:
- Max 2 répliques chacun (4 lignes total)
- Chaque réplique = 1 phrase max
- Utilise leurs expressions
- Sujet banal (météo, jardin, voisinage)
- PAS de mention d'IA, de mort, ou de technologie

FORMAT JSON EXACT:
{"exchanges":[{"speaker":"Albert","text":"..."},{"speaker":"Mme Dupont","text":"..."},{"speaker":"Albert","text":"..."},{"speaker":"Mme Dupont","text":"..."}],"summary":"Résumé en 10 mots pour la mémoire"}
```

#### [NEW] [src/lib/simulation/eventGenerator.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/simulation/eventGenerator.ts)

Événements automatiques (pas d'IA) :
- Météo : change aléatoirement toutes les 6h virtuelles (pondéré par saison)
- Saison : change tous les 30 jours virtuels
- Facteur passe à 9h et 14h
- Marché le dimanche matin au parc
- Chat qui dort à un endroit aléatoire
- Lampadaires qui s'allument à 19h

#### [MODIFY] [state.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/simulation/state.ts)

- Suppression du state in-memory (incompatible Vercel)
- Remplacement par lecture/écriture Firestore
- Cache client-side dans un `useState` / `useRef` React
- Fonctions : `loadWorldState()`, `saveWorldState()`, `loadCharacters()`, `saveCharacterMemory()`

#### [MODIFY] [promptBuilder.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/ai/promptBuilder.ts)

Prompts optimisés pour `gemini-2.0-flash-lite` :
- **Courts** : max 300 tokens d'input
- **Précis** : format JSON exact avec exemple
- **Contraints** : "max 1 phrase", "choisis parmi ces options"
- Templates par situation : `buildConversationPrompt`, `buildReactionPrompt`, `buildChatPrompt`

#### [MODIFY] [llmClient.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/ai/llmClient.ts)

```typescript
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.0-flash-lite",  // Le plus petit et le moins cher
  generationConfig: {
    responseMimeType: "application/json",
    maxOutputTokens: 200,           // Limite dure
    temperature: 0.8,               // Un peu de créativité
  }
});
```

- Ajout queue avec max 5 appels/minute (rate limiting)
- Cache LRU : si prompt similaire récent, réutiliser (Map en mémoire, reset au cold start = OK)
- Compteur de tokens pour monitoring

---

### Phase 3 — Ville Pixelisée (Impact visuel)

#### [NEW] [src/lib/world/tileMap.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/world/tileMap.ts)

Système de tilemap 30×24 :
- Chargement de la carte depuis `data/world/map.json` (ou Firestore)
- Types de tiles : `grass`, `path`, `road`, `water`, `bridge`, `house_wall`, `house_door`, `shop`, `tree`, `bench`, `fountain`, `mailbox`, `lamp`, `garden`, `flowers`, `fence`
- Propriétés : `walkable`, `label` (pour le contexte IA)
- 2 couches : sol (herbe, chemin, eau) + objets (arbres, bâtiments, meubles)

#### [NEW] [src/lib/world/pathfinding.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/lib/world/pathfinding.ts)

A* simplifié :
- Grille 30×24 = 720 nodes max → performant même en JS
- Évite les tiles non-walkable
- Cache des chemins fréquents (maison → parc = toujours le même)
- Retourne un array de `{x, y}` que l'avatar suit tile par tile

#### [NEW] [src/components/simulation/TileMapRenderer.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/simulation/TileMapRenderer.tsx)

Rendu PixiJS de la carte :
- 1 spritesheet = 1 image PNG avec toutes les tuiles (tileset)
- Batch rendering (1 draw call pour toute la carte)
- Couche sol + couche objets + couche personnages + couche UI

#### [NEW] [src/components/simulation/WeatherOverlay.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/simulation/WeatherOverlay.tsx)

- Pluie : 50 particules tombantes (sprites simples)
- Nuit : overlay noir semi-transparent + cercles de lumière aux lampadaires
- Neige, brouillard : overlays simples

#### [MODIFY] [GameCanvas.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/simulation/GameCanvas.tsx)

Refonte :
- Intègre TileMapRenderer + WeatherOverlay
- Caméra : zoom (molette), pan (drag)
- Clic sur personnage → ouvre ChatPanel (slide-in)
- Tooltip sur hover des bâtiments
- Contrôles : vitesse, pause, tick manuel
- Mini-carte en overlay
- Barre d'info : heure virtuelle, météo, jour

#### [MODIFY] [AvatarSprite.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/simulation/AvatarSprite.tsx)

- Animation de marche (4 directions × 3 frames)
- Direction du sprite basée sur le mouvement
- Idle animation (léger flottement)
- Bulle de dialogue pixel-art (apparaît/disparaît)
- Indicateur de mood (petit emoji)
- Highlight au hover
- Ombre au sol

#### [NEW] [src/components/simulation/SpeechBubble.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/simulation/SpeechBubble.tsx)

Bulle de dialogue style RPG (NineSlice PixiJS) :
- Apparition avec effet typewriter
- Durée : proportionnelle à la longueur du texte (2-6s)
- Disparition avec fade-out
- Max 40 caractères affichés (troncature avec "...")

#### [NEW] [public/assets/sprites/tileset.png](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/public/assets/sprites/tileset.png)

Tileset pixel art 16 tiles × 16 tiles (512×512px). Sera généré via `generate_image`.

#### [NEW] [data/world/map.json](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/data/world/map.json)

Matrice 30×24 de la ville. Sera aussi pushé dans Firestore à l'initialisation.

---

### Phase 4 — Onboarding & Création de Personnage

#### [NEW] [src/app/create/page.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/create/page.tsx)

Wizard en **3 étapes** (pas 4, simplifié) :

**Étape 1 — "Qui est cette personne ?"**
- Nom, surnom (optionnel), rôle (dropdown pré-rempli)
- Catégorie : 🕊️ Mémorial / 🎭 Imaginaire / 🐾 Animal
- Upload photo optionnel → génération sprite procédural (couleur cheveux/peau/vêtement sélectionnées)

**Étape 2 — "Comment parlait-il/elle ?"**
- **Zone d'import** : glisser-déposer un fichier `.txt` de conversation
- OU zone de texte libre : "Décris comment cette personne parlait, ses expressions, son caractère"
- Champs rapides : tutoiement/vouvoiement, bavard/bref, blagueur/sérieux (toggles)
- Section souvenirs importants (ajouter des bullet points)
- Section routine : 3 champs simples (matin / après-midi / soir)

**Étape 3 — "Aperçu"**
- Preview du sprite dans un mini-décor
- L'IA génère 3 exemples de phrases typiques → l'utilisateur valide ou ajuste
- Résumé du profil
- Bouton "Ajouter à la ville" → le personnage apparaît devant sa maison

#### [NEW] [src/app/api/characters/analyze/route.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/api/characters/analyze/route.ts)

**Unique appel API** de la création. Prompt optimisé :

```
Analyse cette conversation et extrait le style de parole de [NOM].

CONVERSATION:
---
{contenu du .txt}
---

EXTRAIS EN JSON EXACT:
{
  "personality": ["trait1", "trait2", "trait3"],
  "speechStyle": {
    "formality": "tu|vous|mixte",
    "verbosity": "bref|normal|bavard",
    "humor": "pince-sans-rire|blagueur|sarcastique|aucun",
    "typicalExpressions": ["expr1", "expr2", "expr3"],
    "languageTicks": ["tic1"]
  },
  "catchphrases": ["phrase1", "phrase2", "phrase3"],
  "suggestedRoutine": {
    "08:00": "...", "12:00": "...", "15:00": "...", "19:00": "..."
  },
  "sampleDialogues": ["exemple1", "exemple2", "exemple3"]
}

RÈGLES: Max 3 items par liste. Expressions courtes. Pas d'invention excessive.
```

→ ~400 tokens input + conversation, ~300 tokens output. Coût : < $0.001.

#### [NEW] [src/app/characters/page.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/characters/page.tsx)

Galerie : grille de cartes avec sprite, nom, rôle, humeur actuelle, dernière action.
Boutons : Voir dans la ville / Éditer / Archiver.

---

### Phase 5 — Conversation Limitée (Cœur émotionnel, bridé)

#### [NEW] [src/app/api/chat/route.ts](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/api/chat/route.ts)

```typescript
export async function POST(request: Request) {
  const { characterId, userMessage, recentHistory } = await request.json();
  
  // GARDE-FOU : vérifier conversationsToday < 3
  const memory = await loadCharacterMemory(characterId);
  if (memory.conversationsToday >= 3) {
    return Response.json({ 
      refused: true,
      response: "Je suis fatigué(e) aujourd'hui, on se parle demain ?" 
    });
  }
  
  // Prompt court et cadré
  const prompt = buildChatPrompt(profile, memory, userMessage, recentHistory);
  const response = await askGemini(prompt);
  
  // Sauvegarder + incrémenter compteur
  memory.conversationsToday++;
  memory.recentMemories.push(`A parlé avec un visiteur : "${userMessage}"`);
  await saveCharacterMemory(characterId, memory);
  
  return Response.json(response);
}
```

Prompt de chat :
```
Tu es [NOM]. On te parle.
Style: [speechStyle résumé en 1 ligne]
Expressions: [catchphrases]
Humeur actuelle: [mood]
Tu fais: [action en cours]

MESSAGE: "[userMessage]"

RÈGLES:
- Réponds en 1-2 phrases MAX
- Utilise tes expressions typiques
- Reste en surface, ne fais pas de thérapie
- Tu es un SOUVENIR, pas un conseiller
- Si le sujet est trop lourd, change de sujet naturellement

RÉPONSE JSON: {"text": "ta réponse", "mood": "ton humeur après"}
```

#### [NEW] [src/components/chat/ChatPanel.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/chat/ChatPanel.tsx)

Panneau slide-in depuis la droite (pas une page séparée) :
- En-tête : sprite + nom + "est en train de [action]" + 🗨️ X/3 conversations restantes
- Bulles de messagerie (user à droite, perso à gauche)
- Input limité à 100 caractères
- Quand 0 conversations restantes : input désactivé avec message doux
- Bouton 🕊️ "Garder ce moment" → sauvegarde l'échange dans le journal
- Historique court (dernier échange seulement, pas un historique infini)

---

### Phase 6 — Interface Premium

#### [MODIFY] [layout.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/layout.tsx)

Navigation :
- Sidebar gauche (icônes + labels) :
  - 🏘️ La Ville
  - 👥 Habitants
  - ➕ Nouvel Habitant
  - 📖 Journal
  - ⚙️ Réglages

- Font : `Outfit` (Google Fonts) pour le texte, `Press Start 2P` pour les titres pixel
- Palette chaleureuse et douce :
  - Fond : `#1a1625` (nuit profonde) / `#faf8f5` (jour crème)
  - Accents : ambre `#f59e0b`, lavande `#a78bfa`, rose ancien `#e4a0a0`
  - Texte : `#e8e0d6` (nuit) / `#3d3636` (jour)

#### [MODIFY] [page.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/page.tsx)

Layout principal :
```
┌──────┬────────────────────────────────┬──────────────┐
│      │                                │  Activité    │
│  🏘️  │                                │  ──────────  │
│  👥  │    🗺️ VILLE PIXELISÉE          │  🌤️ 14h30   │
│  ➕  │    (PixiJS Canvas 960×768)     │              │
│  📖  │                                │  Albert      │
│  ⚙️  │    Tilemap + Personnages       │  jardine...  │
│      │    + Météo + Jour/Nuit         │              │
│      │                                │  Mme Dupont  │
│      │                                │  thé balcon  │
│      │                                │              │
│      │                                │  ⏩×1 ⏸️     │
│      │                                │  Jour 14     │
└──────┴────────────────────────────────┴──────────────┘
```

- Panneau d'activité : flux en temps réel des actions/dialogues
- Contrôles de vitesse : ×1 / ×2 / ×5 / Pause
- Tick manuel toujours disponible

#### [MODIFY] [globals.css](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/globals.css)

Design system CSS complet :
- Variables pour la palette
- Animations : `fadeIn`, `slideUp`, `pulse`, `typewriter`
- Classes utilitaires pour les cartes, boutons, inputs
- Responsive : le panneau latéral se replie en drawer sur mobile

#### [NEW] [src/app/journal/page.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/journal/page.tsx)

Timeline verticale :
- Entrées chronologiques : "14h30 — Albert et Mme Dupont ont discuté au parc"
- Conversations sauvegardées mises en avant (🕊️)
- Filtre par personnage
- Filtre par jour virtuel

#### [NEW] [src/app/settings/page.tsx](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/app/settings/page.tsx)

- Clé API Gemini (masquée)
- Config Firebase (project ID)
- Vitesse de simulation par défaut
- Fréquence IA : Économique (1 appel/10 ticks) / Normal (1/5) / Riche (1/3)
- Thème clair/sombre
- Export toutes les données (JSON)

#### [NEW] [src/components/ui/](file:///e:/Reste/Faut_trier/PROJET_PERSO/Gens%20Mort/src/components/ui/)

Composants : `Card`, `Button`, `Badge`, `Modal`, `Sidebar`, `ActivityFeed`, `Toast`

---

### Phase 7 — Polish

#### Auto-tick client-side

Le navigateur gère le timer :
```typescript
useEffect(() => {
  const interval = setInterval(() => {
    if (!paused) processTick();
  }, tickInterval); // 3s en ×1, 1.5s en ×2, 0.6s en ×5
  return () => clearInterval(interval);
}, [paused, speed]);
```

- Pas de WebSocket/SSE (impossible sur Vercel free)
- Le client fetch l'état depuis Firestore en temps réel via `onSnapshot` (gratuit avec Firebase)

#### Notifications douces

- "Albert a dit quelque chose de touchant" → notification non-intrusive
- "Mme Dupont et le Facteur discutent" → badge dans le panneau activité
- Son pixel-art optionnel (bip doux au dialogue)

---

## Arbre des Fichiers Final

```
src/
├── app/
│   ├── page.tsx                    [MODIFY] Vue ville principale
│   ├── layout.tsx                  [MODIFY] Navigation + thème
│   ├── globals.css                 [MODIFY] Design system complet
│   ├── create/
│   │   └── page.tsx                [NEW] Wizard 3 étapes
│   ├── characters/
│   │   └── page.tsx                [NEW] Galerie habitants
│   ├── journal/
│   │   └── page.tsx                [NEW] Timeline événements
│   ├── settings/
│   │   └── page.tsx                [NEW] Configuration
│   └── api/
│       ├── avatars/route.ts        [MODIFY] → Firestore
│       ├── engine/tick/route.ts    [MODIFY] → IA only
│       ├── messages/route.ts       [MODIFY] → Firestore
│       ├── characters/
│       │   └── analyze/route.ts    [NEW] Analyse style (IA)
│       └── chat/route.ts           [NEW] Conversation limitée
├── components/
│   ├── simulation/
│   │   ├── GameCanvas.tsx          [MODIFY] Refonte complète
│   │   ├── AvatarSprite.tsx        [MODIFY] Animations
│   │   ├── TileMapRenderer.tsx     [NEW] Rendu carte
│   │   ├── WeatherOverlay.tsx      [NEW] Effets météo
│   │   └── SpeechBubble.tsx        [NEW] Bulles dialogue
│   ├── chat/
│   │   └── ChatPanel.tsx           [NEW] Conversation bridée
│   └── ui/
│       ├── Card.tsx                [NEW]
│       ├── Button.tsx              [NEW]
│       ├── Badge.tsx               [NEW]
│       ├── Modal.tsx               [NEW]
│       ├── Toast.tsx               [NEW]
│       ├── Sidebar.tsx             [NEW]
│       └── ActivityFeed.tsx        [NEW]
├── lib/
│   ├── types.ts                    [MODIFY] Types enrichis
│   ├── firebase.ts                 [NEW] Init Firebase
│   ├── worldConfig.ts              [NEW] Carte + lieux
│   ├── ai/
│   │   ├── llmClient.ts            [MODIFY] flash-lite + cache
│   │   └── promptBuilder.ts        [MODIFY] Prompts précis
│   ├── simulation/
│   │   ├── engine.ts               [MODIFY] Orchestrateur hybride
│   │   ├── state.ts                [MODIFY] → Firestore
│   │   ├── behaviorEngine.ts       [NEW] Comportements locaux
│   │   ├── conversationEngine.ts   [NEW] Conversations IA
│   │   └── eventGenerator.ts       [NEW] Événements auto
│   └── world/
│       ├── tileMap.ts              [NEW] Gestion carte
│       └── pathfinding.ts          [NEW] A*
```

---

## Estimation Coûts API (gemini-2.0-flash-lite)

| Action | Fréquence | Tokens | Coût |
|--------|-----------|--------|------|
| Création personnage | 1× | ~800 | ~$0.0001 |
| Tick IA (batch, 1/5 ticks) | ~24/h sim | ~400 | ~$0.002/h |
| Conversation directe | 3/jour/perso max | ~300 | ~$0.0001 |
| **Total session 1h** | | | **~$0.003** |

**~0.3 centimes par heure.** Quasi gratuit.

---

## Ordre d'Exécution

| # | Phase | Durée estimée | Bloque |
|---|-------|--------------|--------|
| 1 | Firebase + Types | ★ | Tout |
| 2 | Moteur hybride | ★★ | Phase 3-5 |
| 3 | Ville pixelisée | ★★★ | Phase 6 |
| 4 | Création personnage | ★★ | — |
| 5 | Conversation limitée | ★ | — |
| 6 | Interface premium | ★★ | — |
| 7 | Polish | ★ | — |

---

## Verification Plan

### Automated
```bash
npm run build          # Compilation sans erreur
npm run lint           # Lint propre
```

### Manual
- [ ] Créer un personnage via le wizard (import .txt)
- [ ] Vérifier que le sprite apparaît dans la ville
- [ ] Observer 20+ ticks : les personnages suivent leur routine
- [ ] Vérifier qu'une conversation IA se déclenche quand 2 persos sont proches
- [ ] Tester le chat : 3 échanges OK, 4ème refusé
- [ ] Redémarrer → l'état est conservé (Firestore)
- [ ] Deployer sur Vercel → tout fonctionne
- [ ] Vérifier le coût API sur la console Google (< 1 cent/h)
