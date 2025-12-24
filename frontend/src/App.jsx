// ============================================
// Composant principal de l'application
// Configure le routage et les providers globaux
// ============================================

// Import de React et des hooks nécessaires
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Import du provider d'authentification
import { AuthProvider } from './contexts/AuthContext'

// Import des pages
import LandingPage from './pages/LandingPage'
import AdminDashboard from './pages/AdminDashboard'
import BusSurveillance from './pages/BusSurveillance'
import PassengerDashboard from './pages/PassengerDashboard'
import Login from './pages/Login'
import Register from './pages/Register'

// Import du composant de route protégée
import ProtectedRoute from './components/ProtectedRoute'

// ============================================
// Composant App principal
// ============================================
function App() {
  return (
    // Provider d'authentification qui enveloppe toute l'application
    <AuthProvider>
      {/* Router pour la navigation entre les pages */}
      <Router>
        {/* Container principal de l'application */}
        <div className="min-h-screen bg-gray-50">
          {/* Configuration des routes de l'application */}
          <Routes>
            {/* Route de la page d'accueil */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Route de connexion */}
            <Route path="/login" element={<Login />} />
            
            {/* Route d'inscription */}
            <Route path="/register" element={<Register />} />
            
            {/* Route protégée - Dashboard Passager */}
            <Route
              path="/passenger-dashboard"
              element={
                <ProtectedRoute allowedRoles={['passenger', 'admin']}>
                  <PassengerDashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Route protégée - Dashboard Admin */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            
            {/* Route protégée - Surveillance des Bus */}
            <Route
              path="/bus-surveillance"
              element={
                <ProtectedRoute allowedRoles={['admin', 'driver']}>
                  <BusSurveillance />
                </ProtectedRoute>
              }
            />
            
            {/* Route par défaut - redirige vers la page d'accueil */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        
        {/* Composant de notification toast (toasts de succès, erreur, etc.) */}
        <Toaster
          position="top-right" // Position en haut à droite
          toastOptions={{
            // Options par défaut pour tous les toasts
            duration: 3000, // Durée d'affichage (3 secondes)
            style: {
              background: '#fff', // Fond blanc
              color: '#363636', // Texte gris foncé
              padding: '16px', // Espacement intérieur
              borderRadius: '8px', // Coins arrondis
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)', // Ombre portée
            },
            // Style pour les toasts de succès
            success: {
              iconTheme: {
                primary: '#22c55e', // Icône verte
                secondary: '#fff', // Fond blanc de l'icône
              },
            },
            // Style pour les toasts d'erreur
            error: {
              iconTheme: {
                primary: '#ef4444', // Icône rouge
                secondary: '#fff', // Fond blanc de l'icône
              },
            },
          }}
        />
      </Router>
    </AuthProvider>
  )
}

// Export du composant App
export default App
