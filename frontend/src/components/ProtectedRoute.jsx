// ============================================
// Composant de route protégée
// Vérifie l'authentification et les rôles avant d'afficher une page
// ============================================

// Import de React et des hooks nécessaires
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// ============================================
// Composant ProtectedRoute
// Protège les routes qui nécessitent une authentification
// ============================================
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  // Récupère l'utilisateur connecté et l'état de chargement du contexte
  const { user, loading } = useAuth()

  // Si le chargement est en cours, affiche un indicateur de chargement
  if (loading) {
    return (
      // Container centré pour l'indicateur de chargement
      <div className="min-h-screen flex items-center justify-center">
        {/* Spinner de chargement animé */}
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  // Si l'utilisateur n'est pas connecté, redirige vers la page de connexion
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Si des rôles sont spécifiés et que l'utilisateur n'a pas l'un de ces rôles
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirige vers la page d'accueil (accès non autorisé)
    return <Navigate to="/" replace />
  }

  // Si toutes les vérifications passent, affiche le contenu protégé
  return children
}

// Export du composant
export default ProtectedRoute
