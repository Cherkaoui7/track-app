Voici un **cahier de charge complet de A à Z** pour ton projet d’application web de suivi des commandes en temps réel (React + Laravel + Docker + Nginx). Tu peux l’utiliser tel quel pour un projet OFPPT / PFE / freelance.

***

## 1. Contexte, justification et objectifs du projet

### 1.1 Contexte

Dans un environnement e‑commerce ou de livraison, le client et l’équipe interne doivent connaître l’état exact d’une commande à tout moment : passée, confirmée, préparée, expédiée, en livraison, livrée ou annulée.  
Sans système centralisé, le suivi se fait par téléphone, email, messages ou fichiers, ce qui :
- augmente les erreurs,
- ralentit le traitement des demandes,
- diminue la satisfaction client.

Ce projet vise à construire une **application web modulaire** de suivi des commandes en temps réel, avec :
- une interface web moderne (React),
- une API REST performante (Laravel 11),
- un système de mise à jour en temps réel (WebSockets),
- et un déploiement conteneurisé (Docker + Nginx).

### 1.2 Justification du projet

- Centraliser toutes les commandes dans un seul outil.  
- Réduire les supports téléphoniques et emails de suivi.  
- Améliorer la transparence vis‑à‑vis du client.  
- Donner aux équipes (logistique, support) une vue claire et structurée (dashboard, filtres, historique).  
- Proposer une base technologique évolutible (intégration transporteurs, modules supplémentaires, microservices futurs).

### 1.3 Objectifs du projet

#### Objectif principal
- Fournir une application web permettant de **suivre une commande de bout en bout** (de la création jusqu’à la livraison) avec **mise à jour en temps réel** des états.

#### Objectifs secondaires
- Réduire le nombre de demandes de suivi auprès du service client d’au moins 40% (en production).  
- Améliorer la qualité du service client grâce à des informations de suivi immédiatement disponibles.  
- Fournir des KPI (commandes, livraisons, retards, retours) pour le pilotage commercial et logistique.  
- Mettre en place une architecture moderne (React + Laravel + Docker + Nginx), prête à être étendue ou industrialisée.

***

## 2. Cibles utilisateurs et rôles

### 2.1 Cibles utilisateurs

- **Clients** :  
  - Particuliers ou professionnels passant une commande en ligne.  
  - Veulent une page de suivi simple et lisible, sans connexion.  

- **Logistique** :  
  - Équipe chargée de la préparation, expédition et coordination des livraisons.  
  - Gère les états des commandes (passer en préparation, expédiée, en livraison, etc.).  

- **Support client** :  
  - Gestion des réclamations, retours et retards.  
  - Lit l’historique complet des commandes et ajoute des notes internes.  

- **Administrateurs** :  
  - Gèrent les utilisateurs, les rôles, les permissions, les paramètres généraux.  
  - Génèrent des rapports et exportent les données.  

### 2.2 Rôles et permissions (RBAC)

| Rôle        | Lecture des commandes | Mise à jour états | Suppression | Gestion des utilisateurs |
|------------|------------------------|-------------------|-------------|--------------------------|
| `CLIENT`   | Uniquement la sienne    | ❌                | ❌          | ❌                       |
| `LOGISTICS`| Oui (son secteur)      | ✅                | ❌          | ❌                       |
| `SUPPORT`  | Oui (toutes)           | ✅                | ❌          | ✅ (lecture)             |
| `ADMIN`    | Oui (toutes)           | ✅                | ✅          | ✅                       |

Les permissions sont implémentées via **Laravel Gates / Policies** (RBAC complet).  
Les clienteux accèdent à la page de suivi via une URL publique `/track/{trackingCode}` sans authentification.

***

## 3. Spécifications fonctionnelles (très détaillées)

### 3.1 Gestion des commandes (back‑office)

- **Création de commande**  
  - Formulaire dans le dashboard (admin/logistique) avec :  
    - Référence,
    - Client,
    - Articles, quantités, prix,
    - Adresse de livraison,
    - Transporteur,
    - Mode de livraison (standard, express),  
    - Date de livraison estimée.  
  - Possibilité d’import CSV/JSON pour les commandes en masse.  
  - Génération automatique d’un `tracking_code` unique si non fourni.

- **Workflow des états (states)**  
  Chaque commande suit un workflow prédéfini :  
  - `PLACED` (commande passée, non confirmée)  
  - `CONFIRMED` (confirmée)  
  - `PROCESSING` (en préparation)  
  - `SHIPPED` (expédiée)  
  - `IN_TRANSIT` (en livraison)  
  - `DELIVERED` (livrée)  
  - `CANCELLED` (annulée)  
  - `RETURNED` (retour client)  
  - `FAILED` (erreur non récupérable)

- **Historique des états**  
  Une table `order_status_history` enregistre chaque changement :  
  - Commande liée,  
  - État précédent,  
  - État suivant,  
  - Utilisateur ayant opéré le changement (ou système),  
  - Notation interne,  
  - Timestamp précis (date + heure).

- **Recherche et filtres**  
  - Filtres combinables :  
    - État, date de création, date de livraison estimée, transporteur, ville, code postal.  
  - Recherche full‑text :  
    - Référence, nom du client, adresse, tracking code.

***

### 3.2 Suivi des commandes en temps réel

- **Page de suivi publique**  
  - URL : `/track/{trackingCode}` (ex : `https://track.domain.com/track/ORD-12345`).  
  - Contenu affiché :  
    - Resume de la commande (articles, total, date de commande).  
    - Timeline (barre ou liste) des états, avec :
      - icône par état,
      - horodatage,
      - état actuel mis en avant.  
  - Vue cartographique optionnelle (Google Maps / Mapbox) pour la livraison (si données du transporteur disponibles).

- **Communication temps réel (WebSocket)**  
  - Technologie :  
    - Laravel Reverb (WebSocket intégré Laravel 11) ou Pusher (alternative cloud).  
  - Canal : `order.{id}` (public pour la page de suivi, privé pour les équipes internes).  
  - Côté Laravel : événement `OrderStatusUpdated` dispatché à chaque changement d’état.  
  - Côté React : écoute via Laravel Echo (ou Pusher JS) pour mettre automatiquement à jour l’interface sans rechargement.

***

### 3.3 Notifications et alertes

- **Notifications internes (équipes)**  
  - Alertes dans le dashboard (pop‑up / notification) en cas de retard, anomalie, retour.  
  - Gestion des “notifications non lues” (compteur dans le menu).  
  - Gestion des priorités (retard > 24h marqué en rouge).

- **Notifications client (email, SMS, notifications web)**  
  - Déclenchement automatique pour :
    - Commande confirmée,
    - Commande expédiée,
    - Livraison en cours,
    - Livraison réussie ou échouée.  
  - Templates configurables (email HTML, SMS texte, notifications web push).  
  - Gestion des préférences utilisateur (activer/désactiver certains canaux).

***

### 3.4 Dashboard et rapports (KPI avancés)

- **Vue administrateur**  
  - KPI affichés :  
    - Nombre de commandes par jour/semaine/mois.  
    - Taux de livraison réussie vs échec/retour.  
    - Nombre de retards (par rapport à une date de livraison estimée configurable).  
  - Filtres de période (jour, semaine, mois, date personnalisée).  
  - Graphiques :  
    - Barres : répartition des états.  
    - Courbes : évolution dans le temps.  
    - Camemberts : livré / retard / retour.

- **Génération de rapports**  
  - Boutons d’export :  
    - CSV : toutes les colonnes utiles (id, référence, client, état, date, transporteur, etc.).  
    - PDF : rapport structuré (rapport mensuel, rapport par transporteur).  
  - Rapport automatique (optionnel) :  
    - Généré quotidiennement ou hebdomadairement (via Laravel Scheduler).  
    - Envoyé par email à une liste d’administrateurs.

***

### 3.5 Intégration transporteur (API)

- **API d’un transporteur (DHL, FedEx, Chronopost, transporteur local)**  
  - Récupération des statuts de livraison (en cours, livrée, en attente, retour, etc.).  
  - Mappage des états transporteur vers les états internes de l’application.

- **Mécanisme de synchronisation**  
  - Possibilité de :
    - Webhooks : le transporteur pousse les événements vers l’API Laravel.  
    - Ou cron jobs (polling) :  
      - Récupération des statuts toutes les X minutes (configurable).  
  - Gestion des erreurs :  
    - Réessais avec backoff exponentiel.  
    - Journalisation des tentatives échouées.

***

## 4. Spécifications non fonctionnelles (contraintes)

### 4.1 Disponibilité et robustesse

- Objectif de disponibilité : ≥ 99% (temps de fonctionnement).  
- Sauvegardes :
  - Sauvegarde quotidienne de la base de données (dump SQL / pg_dump).  
  - Option de sauvegarde incrémentielle (via outils dédiés).  
- Gestion des erreurs critiques :
  - Logs détaillés (Laravel + nginx).  
  - Alertes (email, Slack, etc.) en cas de crash répété.

***

### 4.2 Sécurité

- **Réseau & communication**  
  - HTTPS obligatoire (SSL/TLS) via Nginx (certificat Let’s Encrypt recommandé).  
  - Redirection HTTP → HTTPS (port 80 → 443).

- **Application**  
  - Authentification JWT pour les rôles connectés (Laravel Sanctum / Passport).  
  - RBAC (Gates / Policies) pour les permissions fines.  
  - Validation des entrées (Laravel validation rules).  
  - Protection contre :
    - SQL injection,  
    - XSS (sanitisation / balisage CSP),  
    - CSRF (via middleware Laravel),  
    - Brute‑force (limitation de tentatives).  
  - Mots de passe hachés (bcrypt).

***

### 4.3 Performance et scalabilité

- Latence cible :  
  - Temps de réponse < 2 s pour les opérations principales (liste des commandes, détails, changement d’état).  
- Optimisations :
  - Indexes SQL sur `status_id`, `tracking_code`, `created_at`, `estimated_delivery_at`.  
  - Utilisation du cache (Redis) pour les statistiques et les vues de suivi.  
  - Gestion des files de tâches (Laravel Queues) pour les notifications et les appels API transporteur.  
- Architecture pensée pour pouvoir évoluer vers des microservices (future découpe : commande, livraison, notification, reporting).

***

### 4.4 Accessibilité et ergonomie (UX)

- Conformité WCAG (au minimum) :  
  - Contraste suffisant.  
  - Navigation clavier complète.  
  - Balises et attributs ARIA pour les éléments dynamiques.  
- Interface responsive (mobile, tablette, desktop).  
- Timeline claire, couleurs cohérentes et icônes explicites pour les états.

***

## 5. Architecture et système de design

### 5.1 Architecture globale

- **Clients** → navigateur (React SPA) ou appli mobile (futur).  
- **Nginx** (unique point d’entrée sur le port 80/443) :  
  - Route `/api/*` → Laravel (`backend`).  
  - Route `/broadcasting` → WebSocket (Laravel broadcasting).  
  - Tout le reste → `frontend` (React SPA).  
- **backend** (Laravel 11) :  
  - API REST, gestion des commandes, états, historique, notifications, RBAC.  
- **pg** (PostgreSQL) :  
  - Base de données (commandes, utilisateurs, notifications, etc.).  

Schéma de flux simplifié :

```
Client
  ↓
Nginx (80/443)
  ↓
  ├── /api/*         → backend:9000
  ├── /broadcasting  → WebSocket (Reverb / Pusher)
  └── /              → frontend (React build)
```

***

### 5.2 Schéma de base de données (détaillé)

#### Table `users`

- `id` (PK)  
- `name`  
- `email` (unique)  
- `password` (hachée)  
- `role` (FK vers `roles` ou texte énuméré)  
- `created_at`, `updated_at`  

#### Table `roles`

- `id`  
- `name`  
- `guard_name`  

#### Table `orders`

- `id` (PK)  
- `reference` (unique, format personnalisable)  
- `tracking_code` (unique, public)  
- `customer_id` (FK vers `users` ou `customers`)  
- `shipping_address`, `billing_address`  
- `total_amount`, `currency`  
- `status_id` (FK vers `order_statuses`)  
- `express` (booléan)  
- `estimated_delivery_at` (datetime)  
- `created_at`, `updated_at`  

#### Table `order_statuses`

- `id`  
- `name` (ex : `PLACED`, `SHIPPED`)  
- `color`  
- `description`  

#### Table `order_status_history`

- `id`  
- `order_id` (FK)  
- `from_status_id` (FK)  
- `to_status_id` (FK)  
- `user_id` (FK vers `users` ou NULL pour “automated”)  
- `notes` (text)  
- `created_at`  

#### Table `notifications`

- `id`  
- `order_id` (FK)  
- `recipient_id` (FK vers `users` / `customers`)  
- `type` (email, sms, web_push)  
- `channel` (smtp, twilio, push, etc.)  
- `message` (text)  
- `is_sent` (booléan)  
- `sent_at` (datetime)  
- `created_at`  

***

## 6. Stack technique et commandes à installer

### 6.1 Backend (Laravel 11)

```bash
cd backend
composer create-project laravel/laravel .
composer install
cp .env.example .env
php artisan key:generate
php artisan install:broadcasting      # Reverb (Laravel 11)

# Migration + seed
php artisan migrate --seed
```

`.env` (PostgreSQL) :

```env
DB_CONNECTION=pgsql
DB_HOST=pg
DB_PORT=5432
DB_DATABASE=track_orders_db
DB_USERNAME=track_user
DB_PASSWORD=secret
BROADCAST_DRIVER=reverb
QUEUE_CONNECTION=database
```



### 6.2 Frontend (React)

```bash
cd ../frontend
npx create-react-app .
npm install --save axios react-router-dom laravel-echo pusher-js
npm run build
```

`.env.local` :

```env
REACT_APP_API_BASE_URL=http://localhost/api
REACT_APP_WEBSOCKET_HOST=localhost
REACT_APP_WEBSOCKET_PORT=6001
REACT_APP_WEBSOCKET_SCHEME=ws
```



### 6.3 Dockerfile (React + Nginx)

`frontend/Dockerfile` :

```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.25-alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

`backend/Dockerfile` :

```dockerfile
FROM php:8.3-fpm
WORKDIR /var/www/backend
RUN apt-get update && apt-get install -y \
    git curl libpng-dev libonig-dev libxml2-dev zip unzip vim \
 && docker-php-ext-install pdo pdo_pgsql
COPY . ./
RUN composer install --optimize-autoloader --no-dev --no-scripts
RUN cp .env.example .env && php artisan key:generate
RUN chmod -R 777 storage
EXPOSE 9000
CMD ["php-fpm"]
```



***

### Voici la suite et la **finalisation complète** de ton cahier de charge (partie infrastructure, déploiement, tests et livrables).

***

## 6.7 Nginx (reverse proxy)

`nginx/nginx.conf` :

```nginx
events {
    worker_connections 1024;
}

http {
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log;

    upstream laravel_app {
        server backend:9000;
    }

    server {
        listen 80;

        index index.php index.html;

        # API Laravel (back‑end)
        location /api {
            proxy_pass http://laravel_app;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # WebSocket (Laravel broadcasting)
        location /broadcasting {
            proxy_pass http://laravel_app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
        }

        # Front‑end React (SPA)
        location / {
            root /usr/share/nginx/html;
            try_files $uri /index.html?$args;
        }
    }
}
```



***

## 6.8 Docker Compose (déploiement)

`docker-compose.yml` :

```yaml
version: '3.8'

services:
  pg:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: track_orders_db
      POSTGRES_USER: track_user
      POSTGRES_PASSWORD: secret
    volumes:
      - pg_data:/var/lib/postgresql/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "9000:9000"
    environment:
      DB_HOST: pg
      DB_DATABASE: track_orders_db
      DB_USERNAME: track_user
      DB_PASSWORD: secret
      BROADCAST_DRIVER: reverb
    depends_on:
      - pg

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend

  nginx:
    image: nginx:1.25-alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
      - frontend

volumes:
  pg_data:
```



### 6.8.1 Commandes Docker à utiliser

```bash
# Construire et lancer tout le projet (première fois / après modifs Dockerfile)
docker-compose up -d --build

# Arrêter les conteneurs
docker-compose down

# Voir les logs backend
docker-compose logs -f backend

# Voir les logs Nginx
docker-compose logs -f nginx

# Accéder au shell backend (pour artisan, etc.)
docker-compose exec backend bash

# Lancer des commandes Laravel
docker-compose exec backend php artisan migrate --seed
docker-compose exec backend php artisan queue:work
```

***

## 7. Fonctionnalités de test (scénarios de test)

### 7.1 Scénarios de test utilisateur

- **Client**  
  1. Créer une commande.  
  2. Lancer la page de suivi `/track/{trackingCode}`.  
  3. Vérifier la mise à jour en temps réel lors du changement d’état (via admin/logistique).  

- **Logistique**  
  1. Changer l’état d’une commande de `PROCESSING` à `SHIPPED`.  
  2. Vérifier la création d’un enregistrement dans `order_status_history`.  
  3. Vérifier la notification dans le dashboard.  

- **Support**  
  1. Rechercher une commande par référence, client ou adresse.  
  2. Ajouter une note interne.  
  3. Voir l’historique complet.  

- **Admin**  
  1. Créer un utilisateur et lui assigner un rôle.  
  2. Générer un rapport CSV/PDF.  

***

## 8. Livrables du projet

- **Documentation**  
  - Cahier de charge (ce document).  
  - Schéma de base de données (MER ou ERD).  
  - Diagramme d’architecture (Laravel + React + Docker + Nginx).  
  - README GitHub complet (structure, setup, déploiement).  

- **Code source**  
  - Dossier `backend/` (Laravel API + WebSockets).  
  - Dossier `frontend/` (React + WebSocket client).  
  - Dossier `nginx/` (nginx.conf).  
  - Fichiers `Dockerfile` + `docker-compose.yml`.  

- **Interface utilisateur**  
  - Page de suivi publique (page de suivi).  
  - Interface de back‑office (dashboard admin / logistique / support).  

- **Tests et validation**  
  - Scénarios de test utilisateur (écrits ci‑dessus).  
  - Tests fonctionnels (Laravel Tests + éventuellement tests E2E frontend si tu ajoutes Cypress/Playwright plus tard).  

***

## 9. Planning indicatif (projet de 2–3 mois)

| Semaines | Activité principale |
|---------|---------------------|
| 1–2     | Analyse de cahier de charge, spécifications techniques, maquettes (Figma / wireframes). |
| 3–5     | Développement backend (Laravel : API, commandes, gestion des états, historique, RBAC, WebSockets). |
| 6–7     | Développement frontend (React : suivi client, dashboard, routes, écoute WebSocket). |
| 8–9     | Intégration Docker + Nginx + base de données, tests de bout en bout. |
| 10      | Recette, correction des bugs, documentation finale (README, KPI, annexes). |

***

## 10. Annexes possibles (à rattacher)

- **Annexe A : Schéma de base de données (ERD)**  
  - Listes des tables, clés primaires, clés étrangères, contraintes.  

- **Annexe B : API endpoints (Laravel)**  
  - Liste des routes : `GET /api/orders`, `PUT /api/orders/{id}/status`, `GET /api/track/{trackingCode}`, etc.  

- **Annexe C : Architecture détaillée Mermaid (optionnel)**  
  - Diagramme de déploiement (Nginx, backend, frontend, base de données) en Markdown.

***
1. Architecture globale (System Design)
L’application suit une architecture multicouche avec communication temps réel :

Front‑end

React SPA (Single Page Application).

Génère un bundle build/ servie par Nginx.

API Gateway & Back‑end

Laravel 11 (API REST + broadcasting WebSockets).

Gère :

Commandes, états, historique.

Notifications (email, SMS, web push).

RBAC (rôles, permissions).

Base de données

PostgreSQL (ou MySQL).

Contient les données de users, orders, order_statuses, order_status_history, notifications, etc.

Reverse proxy

Nginx (unique point d’entrée sur le port 80/443).

Route :

/api/... → backend (Laravel).

/broadcasting → WebSocket (Laravel broadcasting).

Tout le reste → frontend (React).

Conteneurisation

Docker + Docker Compose (Laravel, React, Nginx, PostgreSQL).

Schéma de flux simplifié :

text
Client (navigateur)
     ↓
   Nginx (port 80)
     ↓
[ /api/*         → backend:9000 (Laravel)            ]
[ /broadcasting  → WebSocket Reverb/Pusher           ]
[ tout le reste  → frontend (React built /usr/share/nginx/html) ]
2. Détail des composants (system design)
2.1 Composant backend (Laravel 11)
Rôle :

Exposer l’API (commands CRUD, status update, tracking public).

Gérer les WebSockets (Laravel events + broadcasting).

Gérer les queues (notifications, appels API transporteur).

Configuration :

PHP 8.3+

Extensions : pdo_pgsql, mbstring, xml, zip, etc.

2.2 Composant frontend (React)
Rôle :

Interface utilisateur (suivi client, dashboard interne).

Ecoute WebSocket (Laravel Echo / Pusher).

Stack :

React + create-react-app ou Vite.

Gestion de state (React Context / Redux) + Routing (React Router).

2.3 Composant nginx
Rôle :

Serveur statique (React build).

Reverse proxy (API + WebSocket).

Config :

Fichier nginx.conf dans nginx/nginx.conf.

2.4 Composant pg (base de données)
Rôle :

Stockage des données (orders, users, notifications, etc.).

Type :

PostgreSQL 15 (recommandé) ou MySQL 8 (configurable).

## 📦 Structure du projet

```bash
.
├── backend/          # Laravel API (PHP)
├── frontend/         # React SPA
├── nginx/            # Nginx config
├── docker-compose.yml
├── .env              # Environnement (optionnel, copié dans .env.local)
└── README.md