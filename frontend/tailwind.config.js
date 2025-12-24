// ============================================
// Configuration Tailwind CSS
// Définit les couleurs, polices et thème personnalisés
// ============================================

/** @type {import('tailwindcss').Config} */
export default {
  // Fichiers à analyser pour les classes Tailwind utilisées
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Palette de couleurs personnalisée pour le système RFID Gabon
      colors: {
        // Couleur primaire (bleu violet) - utilisée pour les éléments principaux
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6', // Couleur principale
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        // Couleur secondaire (vert) - pour les succès et validations
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e', // Couleur principale
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        // Couleur d'avertissement (orange) - pour les alertes
        warning: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Couleur principale
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        // Couleur d'erreur (rouge) - pour les erreurs et blocages
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444', // Couleur principale
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      
      // Police personnalisée
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'], // Police principale
      },
      
      // Ombres personnalisées pour les cartes et éléments
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      
      // Animations personnalisées
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out', // Animation d'apparition
        'slide-up': 'slideUp 0.3s ease-out', // Animation de glissement vers le haut
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite', // Pulsation lente
      },
      
      // Définition des keyframes pour les animations
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' }, // Début: invisible
          '100%': { opacity: '1' }, // Fin: visible
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' }, // Début: décalé vers le bas
          '100%': { transform: 'translateY(0)', opacity: '1' }, // Fin: position normale
        },
      },
    },
  },
  // Plugins Tailwind supplémentaires (aucun pour l'instant)
  plugins: [],
}
