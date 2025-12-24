# Frontend React - Système RFID Gabon

Application web frontend pour le système de billetterie RFID du transport public gabonais.

## 🚀 Démarrage Rapide

### Prérequis
- Node.js (v16 ou supérieur)
- npm ou yarn
- Le backend doit être en cours d'exécution sur http://localhost:5000

### Installation

1. Installer les dépendances:
```powershell
cd c:\RFID\frontend
npm install
```

2. Démarrer le serveur de développement:
```powershell
npm run dev
```

3. Ouvrir le navigateur à l'adresse: http://localhost:3000

## 📁 Structure du Projet

```
frontend/
├── src/
│   ├── components/          # Composants réutilisables
│   │   └── ProtectedRoute.jsx
│   ├── contexts/            # Contextes React (AuthContext)
│   │   └── AuthContext.jsx
│   ├── pages/               # Pages principales
│   │   ├── LandingPage.jsx  # Page d'accueil
│   │   ├── Login.jsx        # Page de connexion
│   │   ├── Register.jsx     # Page d'inscription
│   │   ├── AdminDashboard.jsx        # Dashboard administrateur
│   │   ├── BusSurveillance.jsx       # Surveillance des bus
│   │   └── PassengerDashboard.jsx    # Dashboard passager
│   ├── App.jsx              # Composant principal
│   ├── main.jsx             # Point d'entrée
│   └── index.css            # Styles globaux
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🎨 Pages et Fonctionnalités

### 1. Landing Page (/)
- Page d'accueil avec présentation du système
- Formulaire de connexion rapide
- Section des fonctionnalités
- Footer avec informations de contact

### 2. Login (/login)
- Connexion avec email et mot de passe
- Affichage/masquage du mot de passe
- Option "Se souvenir de moi"
- Lien vers mot de passe oublié
- Redirection automatique selon le rôle

### 3. Register (/register)
- Formulaire d'inscription complet
- Validation des champs (email, téléphone, mot de passe)
- Confirmation du mot de passe
- Note sur l'approbation administrateur

### 4. Admin Dashboard (/admin-dashboard)
Accès: Administrateurs uniquement

**Onglets:**
- **Overview**: Statistiques globales, utilisateurs en attente, demandes de carte
- **User Management**: Gestion et approbation des utilisateurs
- **Card Management**: Gestion des cartes RFID, blocage/déblocage
- **Card Requests**: Approbation des demandes de carte
- **Analytics**: Analyses et rapports (à venir)

**Fonctionnalités:**
- Statistiques en temps réel
- Approbation/rejet des demandes
- Gestion des utilisateurs et cartes
- Navigation vers Bus Monitor

### 5. Bus Surveillance (/bus-surveillance)
Accès: Administrateurs et chauffeurs

**Onglets:**
- **Live Monitoring**: Surveillance en temps réel des bus actifs
- **Route Analytics**: Statistiques par route
- **Event History**: Historique complet des événements
- **Fleet Management**: Gestion de la flotte (à venir)

**Fonctionnalités:**
- Connexion Socket.IO pour les mises à jour en temps réel
- Affichage des bus actifs avec localisation
- Alertes de fraude en temps réel
- Statistiques de passagers et revenus

### 6. Passenger Dashboard (/passenger-dashboard)
Accès: Passagers

**Onglets:**
- **Aperçu**: Vue d'ensemble avec carte et transactions récentes
- **Ma Carte**: Détails complets de la carte RFID
- **Transactions**: Historique complet des transactions
- **Statistiques**: Analyses personnelles (hebdomadaire, mensuel)

**Fonctionnalités:**
- Affichage de la carte RFID avec solde
- Recharge de carte (Airtel Money, Mobile Money, Banque)
- Signalement de carte perdue
- Demande de nouvelle carte
- Historique des transactions avec filtres

## 🎨 Thème et Design

### Palette de Couleurs
- **Primaire**: Violet (#8b5cf6) - Éléments principaux
- **Succès**: Vert (#22c55e) - Validations, cartes actives
- **Avertissement**: Orange (#f97316) - Alertes
- **Danger**: Rouge (#ef4444) - Erreurs, blocages
- **Gris**: Différentes teintes pour les éléments neutres

### Composants Réutilisables
- `.card`: Cartes avec ombre et coins arrondis
- `.btn-primary`: Bouton principal violet
- `.btn-secondary`: Bouton secondaire gris
- `.badge-*`: Badges de statut colorés
- `.input-field`: Champs de formulaire stylisés

## 🔐 Authentification et Autorisations

### Rôles Utilisateurs
1. **passenger**: Utilisateur standard (dashboard passager)
2. **driver**: Chauffeur de bus (surveillance)
3. **admin**: Administrateur (tous les accès)

### Routes Protégées
Toutes les routes (sauf Landing, Login, Register) nécessitent une authentification.
Le composant `ProtectedRoute` vérifie:
- L'authentification de l'utilisateur
- Le rôle approprié pour accéder à la page
- Redirige vers /login si non authentifié
- Redirige vers / si rôle insuffisant

### Gestion du Token
- Token JWT stocké dans localStorage
- Header Authorization automatique sur toutes les requêtes API
- Vérification automatique au chargement de l'application
- Déconnexion automatique si token expiré

## 🌐 API et Backend

### Configuration
Le frontend communique avec le backend via axios.
URL du backend configurée dans `vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true,
  },
}
```

### Endpoints Utilisés
- `POST /api/auth/login` - Connexion
- `POST /api/auth/register` - Inscription
- `GET /api/users/profile` - Profil utilisateur
- `GET /api/admin/dashboard-stats` - Statistiques admin
- `GET /api/admin/users` - Liste des utilisateurs
- `GET /api/admin/cards` - Liste des cartes
- `POST /api/admin/approve-request/:id` - Approuver une demande
- `POST /api/admin/reject-request/:id` - Rejeter une demande
- `GET /api/cards/my-cards` - Cartes de l'utilisateur
- `POST /api/cards/recharge/:id` - Recharger une carte
- `POST /api/cards/report-lost/:id` - Signaler carte perdue
- `GET /api/transactions/my-transactions` - Transactions de l'utilisateur
- `GET /api/transactions/weekly-summary` - Résumé hebdomadaire
- `GET /api/transactions/monthly-summary` - Résumé mensuel

### Socket.IO (Temps Réel)
Le système utilise Socket.IO pour les mises à jour en temps réel:
- Connexion automatique lors de l'accès à Bus Surveillance
- Événements écoutés:
  - `passenger_boarded`: Passager monté
  - `fraud_detected`: Fraude détectée
  - `trip_started`: Trajet commencé
  - `trip_ended`: Trajet terminé

## 🛠️ Scripts Disponibles

```powershell
# Démarrer le serveur de développement
npm run dev

# Build pour la production
npm run build

# Prévisualiser le build de production
npm run preview

# Linter (vérification du code)
npm run lint
```

## 📦 Dépendances Principales

### Production
- **react** & **react-dom**: Framework UI
- **react-router-dom**: Routing
- **axios**: Requêtes HTTP
- **socket.io-client**: Communication temps réel
- **lucide-react**: Icônes modernes
- **react-hot-toast**: Notifications toast
- **date-fns**: Manipulation de dates
- **recharts**: Graphiques (prévu pour analytics)

### Développement
- **vite**: Build tool rapide
- **tailwindcss**: Framework CSS utility-first
- **postcss** & **autoprefixer**: Traitement CSS
- **eslint**: Linting du code

## 🎯 Prochaines Étapes

### Fonctionnalités à Implémenter
1. **Analytics Dashboard**: Graphiques et statistiques avancées
2. **Fleet Management**: Interface complète de gestion de flotte
3. **Notifications Push**: Système de notifications en temps réel
4. **Mot de Passe Oublié**: Flow complet de réinitialisation
5. **Paramètres Utilisateur**: Page de configuration du profil
6. **Upload de Documents**: Pour l'inscription et renouvellement
7. **Historique Détaillé**: Filtres avancés et export CSV
8. **Mode Sombre**: Support du thème sombre

### Améliorations Prévues
- Pagination pour les grandes listes
- Recherche et filtres avancés
- Cache des données avec React Query
- Tests unitaires et d'intégration
- Progressive Web App (PWA)
- Optimisation des performances
- Accessibilité (WCAG 2.1)

## 🐛 Dépannage

### Le serveur ne démarre pas
1. Vérifier que Node.js est installé: `node --version`
2. Supprimer node_modules et réinstaller: `rm -rf node_modules && npm install`
3. Vérifier que le port 3000 est libre

### Erreurs de connexion API
1. Vérifier que le backend est en cours d'exécution
2. Vérifier l'URL du backend dans vite.config.js
3. Vérifier les CORS du backend
4. Consulter la console du navigateur pour les erreurs détaillées

### Socket.IO ne se connecte pas
1. Vérifier que le backend supporte Socket.IO
2. Vérifier l'URL de connexion Socket.IO
3. Vérifier que le token est valide
4. Consulter la console pour les erreurs de connexion

## 📝 Conventions de Code

### Commentaires
Tous les fichiers contiennent des commentaires en français expliquant:
- Le but du fichier/composant
- La fonction de chaque partie du code
- Les paramètres et valeurs de retour
- Les états et effets React

### Nommage
- Composants: PascalCase (ex: `AdminDashboard`)
- Fonctions: camelCase (ex: `handleSubmit`)
- Constantes: UPPER_SNAKE_CASE (ex: `API_URL`)
- Fichiers: Match le nom du composant principal

### Structure des Composants
1. Imports
2. Définition du composant
3. États et hooks
4. Effets (useEffect)
5. Fonctions handlers
6. Rendu JSX
7. Export

## 📄 Licence

Ce projet fait partie du système RFID SOGATRA pour le Gabon.
Tous droits réservés © 2025 SOGATRA.

## 👥 Support

Pour toute question ou problème:
- Email: contact@sogatra.ga
- Téléphone: +241 XX XX XX XX
- Documentation: Voir PROJECT_SUMMARY.md et QUICK_START.md dans le dossier racine
