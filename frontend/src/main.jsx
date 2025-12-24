// ============================================
// Point d'entrée principal de l'application React
// Monte l'application dans le DOM et configure les providers
// ============================================

// Import de React et ReactDOM pour le rendu
import React from 'react'
import ReactDOM from 'react-dom/client'

// Import du composant principal de l'application
import App from './App.jsx'

// Import des styles globaux (Tailwind CSS)
import './index.css'

// Création de la racine React et montage de l'application
// StrictMode active des vérifications supplémentaires en mode développement
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Composant principal de l'application */}
    <App />
  </React.StrictMode>,
)
