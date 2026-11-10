# 🕊️ Le Metaverse des Souvenirs (Gens Mort)

> **Sanctuaire commémoratif et ville virtuelle en Pixel Art**, où des avatars de personnes disparues ou d'animaux de compagnie mènent une vie autonome, animés par l'IA Gemini et un moteur de simulation 2D PixiJS.

---

## 🎯 Concept & Philosophie du Projet

Le Metaverse des Souvenirs est un outil de recueillement et de deuil sain, pensé comme un havre de paix interactif plutôt qu'un chatbot conversationnel addictif :
- **Ville autonome en Pixel Art (30x24 cases)** : Les défunts et animaux se déplacent, dorment, se promènent dans le parc, vont au café ou lisent selon les cycles jour/nuit et la météo.
- **Dialogue Éthique et Encadré** :
  - Limite stricte à **3 échanges par personnage par jour virtuel**.
  - Réponses courtes et évocatrices (souvenirs fragmentés, pas d'illusion d'immortalité).
  - Possibilité pour le personnage de refuser la discussion ("Je suis occupé, parlons plus tard").
- **Génération & Personnalisation d'Avatars** :
  - Générateur procédural de sprites pixel art (coiffures, lunettes, vêtements, animaux comme chats/chiens).
  - Analyse de fichiers de conversations textuelles (`.txt`) par l'IA Gemini pour reconstituer le profil, les expressions fétiches et les traits de caractère.
- **Journal de bord & Mémoires** : Enregistrement des moments marquants de la vie du village.

---

## 🏗️ Architecture du Projet

```
Gens Mort/
├── data/
│   └── avatars/               # Cache et exports d'avatars
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API Routes (Next.js server-side)
│   │   │   ├── ai/simulate/   # Déclenchement de la simulation d'actions par IA
│   │   │   ├── characters/    # Analyse de conversations et création de fiches
│   │   │   ├── chat/          # Endpoint conversationnel encadré avec Gemini
│   │   │   └── engine/tick/   # Moteur de tick serveur (ou simulation fallback)
│   │   ├── characters/        # Gestionnaire et liste des résidents
│   │   ├── create/            # Formulaire d'ajout / import de conversation .txt
│   │   ├── journal/           # Journal des événements de la ville
│   │   ├── settings/          # Paramètres de simulation et clés API
│   │   ├── layout.tsx         # Layout racine Next.js
│   │   └── page.tsx           # Vue principale : toile PixiJS de la ville
│   ├── components/            # Composants React (TownCanvas, DialogueModal, etc.)
│   └── lib/                   # Logique métier
│       ├── ai/                # Prompts et connecteurs Gemini API
│       ├── audio/             # Sons d'ambiance et musiques lo-fi
│       ├── simulation/        # Moteur d'états et routines des habitants
│       ├── world/             # Rendu Pixi.js de la carte, des tuiles et des sprites
│       ├── store.ts           # Couche de persistance LocalStorage
│       ├── types.ts           # Interfaces TypeScript (Character, WorldState, Tile...)
│       └── worldConfig.ts     # Définition des zones, bâtiments et coordonnées
├── futureupdate.txt           # Roadmap d'extension Chrome d'export multiplateforme
├── implementation_plan.md     # Spécifications v2 détaillées
├── next.config.ts             # Configuration Next.js (Turbopack)
└── package.json               # Dépendances (Next 16, Pixi 8, React 19, Gemini)
```

---

## 🛠️ Stack Technique

- **Framework** : Next.js 16.2 (Turbopack) + React 19
- **Moteur Graphique 2D** : Pixi.js 8 + `@pixi/react`
- **Moteur IA** : Google Gemini API (`@google/generative-ai`, modèle `gemini-2.0-flash-lite`)
- **Styling** : Tailwind CSS v4 + `@tailwindcss/postcss`
- **Persistance actuelle** : `localStorage` côté client (conçu pour supporter Vercel sans serveur d'état lourd)

---

## 🚀 Installation & Démarrage

### Prérequis
- **Node.js** v20+ (testé avec Node v24.16.0)
- Une clé API Google Gemini configurée dans `.env.local` :
  ```env
  GEMINI_API_KEY=votre_cle_ici
  ```

### Commandes
```bash
# Installation des paquets
npm install

# Lancement en développement (Turbopack)
npm run dev
# L'application est disponible sur http://localhost:3000

# Compilation de production
npm run build

# Démarrage du build de production
npm run start
```

---

## 🔍 Validation & Tests Effectués

| Test | Résultat | Remarques |
|---|---|---|
| `npm run build` | ✅ Validé | Compilation réussie en 3.4s avec Turbopack |
| Typage TypeScript | ✅ Validé | 0 erreur de typage |
| Routes générées | ✅ Validé | 14 routes compilées (API dynamiques + pages statiques) |

---

## ⚠️ Limitations & Bugs Potentiels

1. **Persistance locale exclusive** : Les personnages et l'état du monde sont enregistrés dans le `localStorage` du navigateur. Vider les données de navigation supprime la ville. Une sauvegarde/export JSON ou une synchronisation Cloud (Firestore / Supabase) est recommandée.
2. **SDK Google GenAI** : Le code utilise l'ancienne bibliothèque `@google/generative-ai`. Il est conseillé de migrer vers le nouveau SDK officiel `@google/genai`.
3. **Poids de PixiJS** : PixiJS v8 est un moteur complet avec WebGL ; sur les appareils mobiles d'entrée de gamme, s'assurer que le framerate reste stable.

---

## 🤖 Guide de Reprise pour une IA

Si vous êtes une IA chargée de continuer ce projet :
1. **Extension Chrome d'Export (voir `futureupdate.txt`)** :
   - Développer l'extension Manifest V3 permettant d'exporter les historiques de conversations depuis WhatsApp Web, Discord ou Instagram au format standard `[NOM] HH:MM : message` pour les importer en 1 clic dans `/create`.
2. **Synchronisation Cloud (Firebase Firestore)** :
   - Selon le plan dans `implementation_plan.md`, remplacer ou coupler le `store.ts` avec Firestore pour synchroniser le sanctuaire entre mobile et ordinateur.
3. **Enrichissement de la Ville (`src/lib/worldConfig.ts`)** :
   - Ajouter de nouveaux points d'intérêt sur la grille 30x24 (cimetière avec stèles commémoratives, observatoire, jetée au bord du lac).
   - Associer des routines d'animation spécifiques à chaque nouveau bâtiment.
