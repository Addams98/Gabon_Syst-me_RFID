# 🚀 Guide de Démarrage Rapide - Frontend

Ce guide vous aidera à démarrer le frontend React en quelques minutes.

## ✅ Prérequis

Avant de commencer, assurez-vous d'avoir:
- ✅ Node.js (v16+) installé: `node --version`
- ✅ npm ou yarn installé: `npm --version`
- ✅ Le backend en cours d'exécution sur http://localhost:5000

## 📦 Installation (5 minutes)

### Étape 1: Naviguer vers le dossier frontend
```powershell
cd c:\RFID\frontend
```

### Étape 2: Installer les dépendances
```powershell
npm install
```
⏱️ *Cette étape peut prendre 2-3 minutes*

### Étape 3: Démarrer le serveur de développement
```powershell
npm run dev
```

### Étape 4: Ouvrir dans le navigateur
Le serveur démarre automatiquement sur **http://localhost:3000**

Si le navigateur ne s'ouvre pas automatiquement, ouvrez manuellement l'URL.

## 🎉 C'est Tout!

Vous devriez maintenant voir la page d'accueil du système RFID SOGATRA.

## 🧪 Tester l'Application

### 1. Créer un Compte
- Cliquez sur "S'inscrire"
- Remplissez le formulaire d'inscription
- Votre compte sera en attente d'approbation

### 2. Connexion Admin (pour tester)
Si vous avez des comptes de test dans votre base de données:
```
Email: admin@sogatra.ga
Mot de passe: [votre mot de passe admin]
```

### 3. Explorer les Dashboards
- **Admin Dashboard**: Gestion complète du système
- **Bus Surveillance**: Monitoring en temps réel
- **Passenger Dashboard**: Interface passager

## 📁 Structure du Projet

```
frontend/
├── src/
│   ├── pages/              # Pages principales
│   │   ├── LandingPage.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── BusSurveillance.jsx
│   │   └── PassengerDashboard.jsx
│   ├── contexts/           # Contextes React
│   │   └── AuthContext.jsx
│   ├── components/         # Composants réutilisables
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🎨 Pages Disponibles

| Route | Description | Accès |
|-------|-------------|-------|
| `/` | Page d'accueil | Public |
| `/login` | Connexion | Public |
| `/register` | Inscription | Public |
| `/passenger-dashboard` | Dashboard Passager | Passagers |
| `/admin-dashboard` | Dashboard Admin | Admin |
| `/bus-surveillance` | Surveillance Bus | Admin + Chauffeurs |

## 🔧 Configuration

### Changer le Port
Modifiez `vite.config.js`:
```javascript
server: {
  port: 3001, // Changez le port ici
}
```

### Changer l'URL du Backend
Modifiez `vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5001', // Nouvelle URL du backend
  },
}
```

## 🐛 Résolution de Problèmes

### Erreur: Port 3000 déjà utilisé
```powershell
# Option 1: Tuer le processus sur le port 3000
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Option 2: Utiliser un autre port (voir Configuration ci-dessus)
```

### Erreur: Modules non trouvés
```powershell
# Supprimer node_modules et réinstaller
Remove-Item -Recurse -Force node_modules
npm install
```

### Erreur: API Non Accessible
1. Vérifiez que le backend est en cours d'exécution
2. Vérifiez l'URL du backend dans `vite.config.js`
3. Vérifiez la console du navigateur (F12) pour les erreurs

### Erreur: Page Blanche
1. Ouvrez la console du navigateur (F12)
2. Vérifiez les erreurs JavaScript
3. Vérifiez que toutes les dépendances sont installées

## 📊 Scripts Disponibles

```powershell
# Démarrer en mode développement
npm run dev

# Build pour la production
npm run build

# Prévisualiser le build de production
npm run preview

# Linter (vérification du code)
npm run lint
```

## 🌐 Build Production

### Étape 1: Créer le build
```powershell
npm run build
```

### Étape 2: Les fichiers sont générés dans `/dist`
Le dossier `dist/` contient tous les fichiers statiques prêts pour le déploiement.

### Étape 3: Prévisualiser le build
```powershell
npm run preview
```

## 🚀 Déploiement

### Option 1: Serveur Static (Nginx, Apache)
1. Copiez le contenu de `/dist` sur votre serveur
2. Configurez le serveur pour servir `index.html` pour toutes les routes

### Option 2: Vercel
```powershell
npm install -g vercel
vercel deploy
```

### Option 3: Netlify
```powershell
npm install -g netlify-cli
netlify deploy --prod
```

## 📖 Documentation Complète

Pour plus de détails, consultez:
- `frontend/README.md` - Documentation complète du frontend
- `PROJECT_SUMMARY.md` - Vue d'ensemble du projet
- `backend/README.md` - Documentation du backend

## 💡 Astuces

### Mode Développement
- **Hot Reload**: Les changements sont automatiquement reflétés
- **Console Navigateur**: Utilisez F12 pour déboguer
- **React DevTools**: Installez l'extension pour inspecter les composants

### Raccourcis Utiles
- `Ctrl + C` dans le terminal pour arrêter le serveur
- `Ctrl + Shift + R` dans le navigateur pour forcer le rechargement
- `F12` pour ouvrir les outils de développement

## 🎯 Prochaines Étapes

1. ✅ Frontend démarré
2. 📱 Tester sur mobile (design responsive)
3. 🧪 Créer des comptes de test
4. 🎨 Personnaliser les couleurs si nécessaire
5. 📊 Implémenter les analytics avancées

## 📞 Support

Besoin d'aide?
- 📧 Email: contact@sogatra.ga
- 📱 Téléphone: +241 XX XX XX XX
- 📚 Documentation: Voir README.md

---

**Bon développement! 🚀**
