// ============================================
// Contexte d'authentification
// Gère l'état d'authentification global de l'application
// ============================================

// Import de React et des hooks nécessaires
import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

// Création du contexte d'authentification
const AuthContext = createContext(null)

// ============================================
// Provider d'authentification
// Enveloppe l'application et fournit l'état d'authentification
// ============================================
export const AuthProvider = ({ children }) => {
  // État de l'utilisateur connecté (null si non connecté)
  const [user, setUser] = useState(null)
  
  // État de chargement pendant la vérification de l'authentification
  const [loading, setLoading] = useState(true)
  
  // Hook de navigation pour rediriger l'utilisateur
  const navigate = useNavigate()

  // ============================================
  // Effet pour vérifier l'authentification au chargement
  // ============================================
  useEffect(() => {
    // Fonction pour vérifier le token stocké
    const checkAuth = async () => {
      // Récupère le token du localStorage
      const token = localStorage.getItem('token')
      
      // Si aucun token n'est trouvé
      if (!token) {
        setLoading(false) // Arrête le chargement
        return // Sort de la fonction
      }

      try {
        // Configure le header Authorization pour les requêtes axios
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        
        // Vérifie la validité du token en récupérant le profil utilisateur
        const response = await axios.get('/api/users/profile')
        
        // Si le token est valide, définit l'utilisateur connecté
        setUser(response.data.user)
      } catch (error) {
        // En cas d'erreur (token invalide ou expiré)
        console.error('Erreur de vérification d\'authentification:', error)
        
        // Supprime le token invalide
        localStorage.removeItem('token')
        
        // Supprime le header Authorization
        delete axios.defaults.headers.common['Authorization']
      } finally {
        // Dans tous les cas, arrête le chargement
        setLoading(false)
      }
    }

    // Appelle la fonction de vérification
    checkAuth()
  }, []) // Exécute une seule fois au montage du composant

  // ============================================
  // Fonction de connexion
  // ============================================
  const login = async (email, password) => {
    try {
      // Envoie la requête de connexion au backend
      const response = await axios.post('/api/auth/login', {
        email, // Email de l'utilisateur
        password, // Mot de passe de l'utilisateur
      })

      // Récupère le token et les données utilisateur de la réponse
      const { token, user: userData } = response.data

      // Stocke le token dans le localStorage
      localStorage.setItem('token', token)
      
      // Configure le header Authorization pour les futures requêtes
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Met à jour l'état de l'utilisateur
      setUser(userData)

      // Affiche un message de succès
      toast.success('Connexion réussie!')

      // Redirige vers le dashboard approprié selon le rôle
      if (userData.role === 'admin') {
        navigate('/admin-dashboard') // Admin vers le dashboard admin
      } else if (userData.role === 'driver') {
        navigate('/bus-surveillance') // Chauffeur vers la surveillance
      } else {
        navigate('/passenger-dashboard') // Passager vers le dashboard passager
      }

      // Retourne true pour indiquer le succès
      return true
    } catch (error) {
      // En cas d'erreur de connexion
      console.error('Erreur de connexion:', error)
      
      // Affiche un message d'erreur approprié
      const message = error.response?.data?.message || 'Erreur de connexion'
      toast.error(message)
      
      // Retourne false pour indiquer l'échec
      return false
    }
  }

  // ============================================
  // Fonction d'inscription
  // ============================================
  const register = async (userData) => {
    try {
      // Envoie la requête d'inscription au backend
      const response = await axios.post('/api/auth/register', userData)

      // Affiche un message de succès
      toast.success('Inscription réussie! Veuillez attendre l\'approbation de l\'administrateur.')
      
      // Redirige vers la page de connexion
      navigate('/login')
      
      // Retourne true pour indiquer le succès
      return true
    } catch (error) {
      // En cas d'erreur d'inscription
      console.error('Erreur d\'inscription:', error)
      
      // Affiche un message d'erreur approprié
      const message = error.response?.data?.message || 'Erreur d\'inscription'
      toast.error(message)
      
      // Retourne false pour indiquer l'échec
      return false
    }
  }

  // ============================================
  // Fonction de déconnexion
  // ============================================
  const logout = () => {
    // Supprime le token du localStorage
    localStorage.removeItem('token')
    
    // Supprime le header Authorization
    delete axios.defaults.headers.common['Authorization']
    
    // Réinitialise l'état de l'utilisateur
    setUser(null)
    
    // Affiche un message de confirmation
    toast.success('Déconnexion réussie')
    
    // Redirige vers la page d'accueil
    navigate('/')
  }

  // ============================================
  // Fonction pour vérifier si l'utilisateur a un rôle spécifique
  // ============================================
  const hasRole = (role) => {
    // Vérifie si l'utilisateur est connecté et a le rôle demandé
    return user && user.role === role
  }

  // ============================================
  // Fonction pour vérifier si l'utilisateur a l'un des rôles spécifiés
  // ============================================
  const hasAnyRole = (roles) => {
    // Vérifie si l'utilisateur est connecté et a l'un des rôles demandés
    return user && roles.includes(user.role)
  }

  // Valeur du contexte fournie à tous les composants enfants
  const value = {
    user, // Données de l'utilisateur connecté
    loading, // État de chargement
    login, // Fonction de connexion
    register, // Fonction d'inscription
    logout, // Fonction de déconnexion
    hasRole, // Fonction de vérification de rôle
    hasAnyRole, // Fonction de vérification de rôles multiples
  }

  // Retourne le provider avec la valeur du contexte
  return (
    <AuthContext.Provider value={value}>
      {/* Affiche les enfants seulement si le chargement est terminé */}
      {!loading && children}
    </AuthContext.Provider>
  )
}

// ============================================
// Hook personnalisé pour utiliser le contexte d'authentification
// ============================================
export const useAuth = () => {
  // Récupère le contexte
  const context = useContext(AuthContext)
  
  // Vérifie que le hook est utilisé à l'intérieur du provider
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur de AuthProvider')
  }
  
  // Retourne le contexte
  return context
}
