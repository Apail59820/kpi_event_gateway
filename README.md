# KPI Event Gateway

Gateway pour la gestion des événements KPI avec intégration Kafka.

## Prérequis

- Node.js >= 18.0.0
- npm ou yarn
- Accès à un cluster Kafka

## Installation

```bash
npm install
```

## Configuration

Copiez le fichier `.env.example` vers `.env` et configurez les variables d'environnement :

```bash
cp .env.example .env
```

Variables d'environnement requises :

- `CORS_ORIGIN` : Origine autorisée pour CORS (défaut: `http://localhost:3000`)
- `KAFKA_BROKER` : Adresse(s) du broker Kafka (ex: `localhost:9092` ou `broker1:9092,broker2:9092`)
- `KAFKA_USERNAME` : Nom d'utilisateur pour l'authentification Kafka (peut être vide pour Azure Service Bus, utilisez `$ConnectionString`)
- `KAFKA_PASSWORD` : Mot de passe pour l'authentification Kafka (pour Azure Service Bus, utilisez la connection string complète)
- `KAFKA_TOPIC` : Nom du topic Kafka pour les événements
- `PORT` : Port du serveur (défaut: `3000`)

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
- `npm test` - Lance les tests unitaires
- `npm run test:coverage` - Lance les tests avec couverture de code

## API

### POST /events

Endpoint pour recevoir des événements KPI et les envoyer vers Kafka.

**Body (JSON):**

```json
{
  "app": "diag2-frontend",
  "env": "prod",
  "type": "CREATE_UNIT",
  "payload": {
    "record": "LMH Multisites",
    "accommodation": "N23",
    "property": "Bâtiment NAQUET"
  },
  "timestamp": "1764333714"
}
```

**Réponse 202 (Accepted):**

```json
{
  "message": "Event accepted",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Réponse 400 (Bad Request):** Validation échouée

```json
{
  "error": "Validation failed",
  "details": [
    {
      "path": "app",
      "message": "app is required"
    }
  ]
}
```

**Réponse 503 (Service Unavailable):** Erreur Kafka

```json
{
  "error": "Failed to send event to Kafka: ...",
  "code": "KAFKA_ERROR"
}
```

## Architecture

Le projet suit une architecture en couches :

- **config/** : Configuration (environnement, Kafka)
- **types/** : Types TypeScript
- **validators/** : Validateurs Zod pour la validation des données
- **services/** : Services métier (Kafka)
- **routes/** : Routes Express
- **middlewares/** : Middlewares (validation, gestion d'erreurs)
- **__tests__/** : Tests unitaires et d'intégration

## Sécurité

- Validation stricte des données d'entrée avec Zod
- Rate limiting (100 requêtes par 15 minutes par IP)
- CORS configuré
- Gestion d'erreurs centralisée
- Variables d'environnement pour les secrets

## Tests

Les tests utilisent Vitest et Supertest pour les tests d'intégration.

## CI/CD

Le projet utilise GitLab CI/CD pour automatiser les tests, le build et le déploiement sur Google Cloud Run via Artifact Registry.

Pour plus de détails sur la configuration CI/CD, consultez [docs/CI_CD.md](docs/CI_CD.md).

### Déploiement

- **Staging** : Déploiement automatique sur la branche `develop`
- **Production** : Déploiement automatique sur la branche `main`

### Build Docker local

Pour construire l'image Docker localement :

```bash
docker build -t kpi-event-gateway .
docker run -p 8080:8080 --env-file .env kpi-event-gateway
```
