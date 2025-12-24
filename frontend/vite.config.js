// ============================================
// Configuration Vite pour le frontend React
// Définit les paramètres de build et de développement
// ============================================

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Plugin React pour le support JSX et Fast Refresh
  plugins: [react()],
  
  // Configuration du serveur de développement
  server: {
    port: 3000, // Port sur lequel le serveur de développement s'exécute
    open: true, // Ouvre automatiquement le navigateur au démarrage
    proxy: {
      // Proxy pour rediriger les appels API vers le backend
      '/api': {
        target: 'http://localhost:5000', // URL du serveur backend
        changeOrigin: true, // Modifie l'origine de la requête
        secure: false, // Désactive la vérification SSL pour le développement
      },
    },
  },
  
  // Configuration du build de production
  build: {
    outDir: 'dist', // Dossier de sortie pour les fichiers de build
    sourcemap: true, // Génère des sourcemaps pour le débogage
    rollupOptions: {
      output: {
        // Optimise le chunking pour de meilleures performances
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'], // Sépare les dépendances principales
          charts: ['recharts'], // Sépare la bibliothèque de graphiques
        },
      },
    },
  },
  
  // Optimisation des dépendances
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'], // Pré-bundle ces dépendances
  },
})
