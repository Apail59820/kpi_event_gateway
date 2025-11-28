# Configuration CI/CD

Ce projet utilise GitLab CI/CD pour automatiser les tests, le build et le déploiement sur Google Cloud Run via Artifact Registry.

## Architecture

- **CI/CD**: GitLab CI/CD
- **Container Registry**: Google Cloud Artifact Registry
- **Déploiement**: Google Cloud Run

## Pipeline

Le pipeline GitLab se compose de 4 stages :

1. **lint** - Vérifie le code avec ESLint et TypeScript
2. **test** - Exécute les tests unitaires
3. **build** - Construit l'image Docker et la pousse vers Artifact Registry
4. **deploy** - Déploie sur Cloud Run (staging ou production)

## Variables d'environnement requises

Configurez les variables suivantes dans GitLab CI/CD (Settings > CI/CD > Variables) :

### Variables GCP

- `GCP_PROJECT_ID` - ID du projet Google Cloud
- `GCP_PROJECT_NUMBER` - Numéro du projet Google Cloud
- `GCP_REGION` - Région GCP (ex: `europe-west1`)
- `GCP_ARTIFACT_REPO` - Nom du dépôt Artifact Registry
- `GCP_SERVICE_NAME` - Nom du service Cloud Run
- `GCP_SERVICE_ACCOUNT_KEY` - Clé du compte de service GCP (base64 encodée)

### Variables d'application

- `CORS_ORIGIN` - Origine CORS pour la production
- `CORS_ORIGIN_STAGING` - Origine CORS pour le staging

### Secrets GCP

Créez les secrets suivants dans Google Cloud Secret Manager :

- `KAFKA_BROKER`
- `KAFKA_USERNAME`
- `KAFKA_PASSWORD`
- `KAFKA_TOPIC`

## Configuration initiale

### 1. Créer le dépôt Artifact Registry

```bash
gcloud artifacts repositories create $GCP_ARTIFACT_REPO \
  --repository-format=docker \
  --location=$GCP_REGION \
  --description="Docker repository for KPI Event Gateway"
```

### 2. Créer le compte de service

```bash
gcloud iam service-accounts create gitlab-ci \
  --display-name="GitLab CI Service Account"
```

### 3. Accorder les permissions nécessaires

```bash
PROJECT_ID=your-project-id
SA_EMAIL=gitlab-ci@${PROJECT_ID}.iam.gserviceaccount.com

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding ${PROJECT_ID} \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/secretmanager.secretAccessor"
```

### 4. Créer et télécharger la clé du compte de service

```bash
gcloud iam service-accounts keys create key.json \
  --iam-account=${SA_EMAIL}

base64 -i key.json | pbcopy  # macOS
# ou
base64 key.json | pbcopy     # Linux
```

Collez le résultat dans la variable `GCP_SERVICE_ACCOUNT_KEY` dans GitLab.

### 5. Créer les secrets dans Secret Manager

```bash
echo -n "your-kafka-broker" | gcloud secrets create KAFKA_BROKER --data-file=-
echo -n "your-kafka-username" | gcloud secrets create KAFKA_USERNAME --data-file=-
echo -n "your-kafka-password" | gcloud secrets create KAFKA_PASSWORD --data-file=-
echo -n "your-kafka-topic" | gcloud secrets create KAFKA_TOPIC --data-file=-
```

## Déploiements

- **Staging** : Déploiement automatique sur la branche `develop`
- **Production** : Déploiement automatique sur la branche `main`

## Configuration Cloud Run

- **Port** : 8080
- **Mémoire** : 512Mi (staging: 512Mi, production: 512Mi)
- **CPU** : 1 vCPU
- **Instances min** : 0 (scale-to-zero activé)
- **Instances max** : 5 (staging), 10 (production)
- **Timeout** : 300 secondes
- **Concurrence** : 80 requêtes par instance

## URLs de déploiement

Les URLs suivent le format :
- Production: `https://$GCP_SERVICE_NAME-$GCP_PROJECT_NUMBER.$GCP_REGION.run.app`
- Staging: `https://$GCP_SERVICE_NAME-staging-$GCP_PROJECT_NUMBER.$GCP_REGION.run.app`

