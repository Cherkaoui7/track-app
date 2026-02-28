# 📦 TrackOrder — Application de Suivi de Commandes en Temps Réel

Application web modulaire de suivi des commandes, construite avec **React**, **Laravel 11**, **PostgreSQL**, **Docker** et **Nginx**.

## 🚀 Stack Technique

| Composant | Technologie |
|-----------|------------|
| Frontend  | React 18 + Vite + Recharts + Lucide Icons |
| Backend   | Laravel 11 (API REST + Sanctum) |
| Base de données | PostgreSQL 15 |
| Cache     | Redis 7 |
| Reverse Proxy | Nginx 1.25 |
| Conteneurisation | Docker + Docker Compose |

## 📂 Structure du Projet

```
track/
├── backend/              # Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/Api/   # Controllers API
│   │   ├── Models/                  # Eloquent Models
│   │   └── Http/Middleware/         # CheckRole RBAC
│   ├── database/
│   │   ├── migrations/              # 7 migrations
│   │   └── seeders/                 # Données de démo
│   ├── routes/api.php               # Routes API
│   ├── Dockerfile
│   └── composer.json
├── frontend/             # React SPA
│   ├── src/
│   │   ├── components/              # DashboardLayout
│   │   ├── context/                 # AuthContext
│   │   ├── pages/                   # 7 pages
│   │   ├── services/                # API service (Axios)
│   │   ├── App.jsx                  # Router
│   │   └── index.css                # Design system
│   ├── Dockerfile
│   └── package.json
├── nginx/                # Configuration Nginx
│   ├── nginx.conf
│   └── default.conf
├── docker-compose.yml
└── README.md
```

## ⚡ Démarrage Rapide

### Prérequis
- Docker & Docker Compose installés

### 1. Cloner et lancer

```bash
git clone <repo-url> track
cd track

# Construire et lancer les conteneurs
docker-compose up -d --build
```

### 2. Initialiser le backend

```bash
# Installer les dépendances PHP
docker-compose exec backend composer install

# Générer la clé d'application
docker-compose exec backend php artisan key:generate

# Lancer les migrations + données de démo
docker-compose exec backend php artisan migrate --seed
```

### 3. Installer les dépendances frontend

```bash
docker-compose exec frontend npm install
```

### 4. Accéder à l'application

- **Application Web** : http://localhost
- **API** : http://localhost/api

## 🔐 Comptes de Démonstration

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | admin@trackorder.com | password |
| Logistique | logistics@trackorder.com | password |
| Support | support@trackorder.com | password |
| Client | ahmed@example.com | password |

## 📡 Endpoints API

### Publics
- `GET /api/track/{trackingCode}` — Suivi public d'une commande

### Authentification
- `POST /api/login` — Connexion
- `POST /api/register` — Inscription
- `POST /api/logout` — Déconnexion
- `GET /api/user` — Profil utilisateur

### Commandes (auth requise)
- `GET /api/orders` — Liste des commandes (filtrée par rôle)
- `GET /api/orders/{id}` — Détail d'une commande
- `POST /api/orders` — Créer une commande
- `PUT /api/orders/{id}` — Modifier une commande
- `PUT /api/orders/{id}/status` — Changer le statut
- `DELETE /api/orders/{id}` — Supprimer (admin)

### Dashboard (admin/logistics/support)
- `GET /api/dashboard/stats` — KPIs et statistiques
- `GET /api/dashboard/statuses` — Liste des statuts

### Utilisateurs (admin)
- `GET /api/users` — Liste
- `POST /api/users` — Créer
- `PUT /api/users/{id}` — Modifier
- `DELETE /api/users/{id}` — Supprimer

## 🔄 Workflow des Statuts

```
PLACED → CONFIRMED → PROCESSING → SHIPPED → IN_TRANSIT → DELIVERED
    ↘       ↘           ↘           ↘                      ↘
   CANCELLED CANCELLED  CANCELLED  CANCELLED             RETURNED
                                                ↘
                                               FAILED → PROCESSING
```

## 👥 Rôles et Permissions (RBAC)

| Rôle | Lecture | Mise à jour statut | Suppression | Gestion utilisateurs |
|------|---------|-------------------|-------------|---------------------|
| CLIENT | Ses commandes | ❌ | ❌ | ❌ |
| LOGISTICS | Toutes | ✅ | ❌ | ❌ |
| SUPPORT | Toutes | ✅ | ❌ | Lecture seule |
| ADMIN | Toutes | ✅ | ✅ | ✅ |

## 🛠 Développement

```bash
# Logs backend
docker-compose logs -f backend

# Shell backend (artisan, etc.)
docker-compose exec backend bash

# Relancer les migrations
docker-compose exec backend php artisan migrate:fresh --seed
```

---

Projet réalisé avec ❤️ — React + Laravel + Docker
