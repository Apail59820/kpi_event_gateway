# KPI Event Gateway

Gateway pour la gestion des événements KPI.

## Prérequis

- Node.js >= 18.0.0
- npm ou yarn

## Installation

```bash
npm install
```

## Développement

```bash
npm run dev
```

Le serveur démarre sur le port 3000 par défaut (configurable via la variable d'environnement `PORT`).

## Build

```bash
npm run build
```

## Démarrage

```bash
npm start
```

## Scripts disponibles

- `npm run dev` - Démarre le serveur en mode développement avec hot-reload
- `npm run build` - Compile le TypeScript vers JavaScript
- `npm start` - Démarre le serveur en production
- `npm run lint` - Vérifie le code avec ESLint
- `npm run lint:fix` - Corrige automatiquement les erreurs de linting
- `npm run format` - Formate le code avec Prettier
- `npm run type-check` - Vérifie les types TypeScript sans compiler

## API

### POST /events

Endpoint pour recevoir des événements KPI.

**Réponse:** `Hello World`

