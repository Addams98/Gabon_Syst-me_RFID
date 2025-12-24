# 🚌 Système RFID SOGATRA - Transport Public Gabon

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-12%2B-blue.svg)

Système complet de billetterie RFID pour les transports publics au Gabon, avec backend Node.js, frontend React, et base de données PostgreSQL.

## 🌟 Fonctionnalités

### Pour les Passagers 👥
- ✅ Inscription et gestion de profil
- ✅ Demande et gestion de cartes RFID
- ✅ Recharge de carte (Airtel Money, Mobile Money, Banque)
- ✅ Consultation du solde en temps réel
- ✅ Historique des transactions
- ✅ Statistiques de dépenses (hebdomadaire, mensuel)
- ✅ Signalement de carte perdue
- ✅ Demande de renouvellement de carte

### Pour les Administrateurs 👨‍💼
- ✅ Dashboard avec statistiques globales
- ✅ Gestion et approbation des utilisateurs
- ✅ Gestion des cartes RFID (blocage/déblocage)
- ✅ Approbation des demandes de carte
- ✅ Surveillance en temps réel des bus
- ✅ Détection automatique de fraude
- ✅ Rapports et analytics détaillés
- ✅ Gestion de la flotte de bus

### Pour les Chauffeurs 🚌
- ✅ Interface de surveillance des bus
- ✅ Scan de cartes RFID
- ✅ Gestion des trajets
- ✅ Comptage automatique des passagers
- ✅ Alertes de fraude en temps réel

## 🏗️ Architecture

```
RFID/
├── backend/           # API Node.js + Express
│   ├── controllers/   # Logique métier
│   ├── routes/        # Définition des routes
│   ├── middleware/    # Auth, validation, upload
│   ├── database/      # Schéma PostgreSQL
│   └── config/        # Configuration
│
├── frontend/          # Application React
│   ├── src/
│   │   ├── pages/     # Pages principales
│   │   ├── contexts/  # Contextes React
│   │   └── components/ # Composants réutilisables
│   └── public/
│
└── docs/              # Documentation
```

## 🚀 Démarrage Rapide

### Prérequis

- Node.js (v16+)
- PostgreSQL (v12+)
- npm ou yarn
- Git

### Installation

#### 1. Cloner le dépôt

```bash
git clone https://github.com/votre-username/rfid-gabon-bus.git
cd rfid-gabon-bus
```

#### 2. Configurer la base de données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données
CREATE DATABASE gabon_bus_rfid;
\q

# Importer le schéma
psql -U postgres -d gabon_bus_rfid -f backend/database/schema.sql
```

#### 3. Configurer le Backend

```bash
cd backend

# Installer les dépendances
npm install

# Copier et configurer les variables d'environnement
copy .env.example .env
# Éditer .env avec vos paramètres

# Démarrer le serveur
npm start
```

Le backend démarre sur **http://localhost:5000**

#### 4. Configurer le Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

Le frontend démarre sur **http://localhost:3000**

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - Guide de démarrage backend
- **[FRONTEND_QUICKSTART.md](FRONTEND_QUICKSTART.md)** - Guide de démarrage frontend
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Vue d'ensemble complète
- **[FINAL_SUMMARY.md](FINAL_SUMMARY.md)** - Résumé technique détaillé
- **[backend/README.md](backend/README.md)** - Documentation API
- **[frontend/README.md](frontend/README.md)** - Documentation Frontend

## 🔧 Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **PostgreSQL** - Base de données
- **JWT** - Authentification
- **Socket.IO** - Communication temps réel
- **Bcrypt** - Hashing de mots de passe
- **Joi** - Validation des données
- **Multer** - Upload de fichiers

### Frontend
- **React 18** - Bibliothèque UI
- **React Router v6** - Routing
- **Tailwind CSS** - Framework CSS
- **Axios** - Requêtes HTTP
- **Socket.IO Client** - Temps réel
- **Lucide React** - Icônes
- **React Hot Toast** - Notifications
- **Vite** - Build tool

### Base de Données
- **PostgreSQL 12+** - SGBD relationnel
- 7 tables principales
- Contraintes d'intégrité
- Index optimisés
- Triggers et vues

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/forgot-password` - Réinitialisation

### Utilisateurs
- `GET /api/users/profile` - Profil utilisateur
- `PUT /api/users/profile` - Mise à jour profil
- `POST /api/users/change-password` - Changer mot de passe

### Cartes RFID
- `POST /api/cards/request` - Demander une carte
- `GET /api/cards/my-cards` - Mes cartes
- `POST /api/cards/recharge/:id` - Recharger
- `POST /api/cards/report-lost/:id` - Signaler perdue
- `PUT /api/cards/block/:id` - Bloquer carte

### Transactions
- `GET /api/transactions/my-transactions` - Historique
- `GET /api/transactions/weekly-summary` - Résumé hebdo
- `GET /api/transactions/monthly-summary` - Résumé mensuel

### Administration
- `GET /api/admin/dashboard-stats` - Statistiques
- `GET /api/admin/users` - Gestion utilisateurs
- `POST /api/admin/approve-request/:id` - Approuver demande
- `GET /api/admin/cards` - Gestion cartes

### Surveillance
- `POST /api/surveillance/start-trip` - Démarrer trajet
- `POST /api/surveillance/scan-card` - Scanner carte
- `POST /api/surveillance/end-trip` - Terminer trajet

## 🔐 Sécurité

- ✅ Authentification JWT avec expiration
- ✅ Hashing bcrypt pour les mots de passe (10 rounds)
- ✅ Protection contre les injections SQL (requêtes préparées)
- ✅ Validation des inputs avec Joi
- ✅ CORS configuré
- ✅ Rate limiting (100 req/15min)
- ✅ Helmet.js pour les headers de sécurité
- ✅ Autorisation basée sur les rôles

## 🌐 Déploiement

### Production

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
# Servir le dossier dist/ avec nginx/apache
```

### Variables d'Environnement

```env
# Backend
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gabon_bus_rfid
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your-secret-key
NODE_ENV=production

# Frontend
VITE_API_URL=https://votre-api.com
```

## 🧪 Tests

```bash
# Backend (à venir)
cd backend
npm test

# Frontend (à venir)
cd frontend
npm test
```

## 📈 Statistiques du Projet

- **Lignes de code**: ~15,000+
- **Fichiers**: 50+
- **Endpoints API**: 50+
- **Pages frontend**: 6
- **Tables DB**: 7
- **Commentaires**: 100% (français)

## 🤝 Contribution

Les contributions sont les bienvenues! Voici comment contribuer:

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Auteurs

- **SOGATRA** - *Système Gabonais de Transport*

## 📞 Contact

- **Email**: contact@sogatra.ga
- **Téléphone**: +241 XX XX XX XX
- **Adresse**: Libreville, Gabon

## 🙏 Remerciements

- Équipe de développement SOGATRA
- Communauté open source
- Gouvernement du Gabon pour le support

---

**Développé avec ❤️ pour moderniser le transport public au Gabon**

**© 2025 SOGATRA. Tous droits réservés.**
