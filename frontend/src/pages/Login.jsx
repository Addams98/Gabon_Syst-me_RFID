// ============================================
// Page de connexion
// Permet aux utilisateurs de se connecter au système
// ============================================

// Import de React et des hooks nécessaires
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

// ============================================
// Composant Login
// ============================================
const Login = () => {
  // Hook d'authentification
  const { login } = useAuth()
  
  // Hook de navigation
  const navigate = useNavigate()
  
  // État pour les données du formulaire
  const [formData, setFormData] = useState({
    email: '', // Email de l'utilisateur
    password: '', // Mot de passe
  })
  
  // État pour afficher/masquer le mot de passe
  const [showPassword, setShowPassword] = useState(false)
  
  // État pour le chargement
  const [loading, setLoading] = useState(false)

  // ============================================
  // Fonction de gestion des changements de formulaire
  // ============================================
  const handleChange = (e) => {
    // Met à jour l'état avec la nouvelle valeur
    setFormData({
      ...formData, // Conserve les autres valeurs
      [e.target.name]: e.target.value, // Met à jour le champ modifié
    })
  }

  // ============================================
  // Fonction de soumission du formulaire
  // ============================================
  const handleSubmit = async (e) => {
    // Empêche le rechargement de la page
    e.preventDefault()
    
    // Active l'état de chargement
    setLoading(true)

    try {
      // Appelle la fonction de connexion du contexte
      const success = await login(formData.email, formData.password)
      
      // Si la connexion réussit, la navigation est gérée par le contexte
      if (!success) {
        // Si la connexion échoue, le message d'erreur est déjà affiché par le contexte
        setLoading(false)
      }
    } catch (error) {
      // Gestion des erreurs
      console.error('Erreur de connexion:', error)
      toast.error('Une erreur est survenue lors de la connexion')
      setLoading(false)
    }
  }

  return (
    // Container principal centré
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      {/* Card du formulaire */}
      <div className="max-w-md w-full space-y-8 card animate-fade-in">
        {/* En-tête */}
        <div className="text-center">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="bg-primary-500 p-4 rounded-lg">
              <Shield className="h-12 w-12 text-white" />
            </div>
          </div>
          {/* Titre */}
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Connexion
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Accédez à votre compte SOGATRA
          </p>
        </div>

        {/* Formulaire */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Champ Email */}
          <div>
            <label htmlFor="email" className="input-label">
              Adresse Email
            </label>
            <div className="relative">
              {/* Icône */}
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              {/* Input */}
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-field pl-10"
                placeholder="votreemail@exemple.com"
              />
            </div>
          </div>

          {/* Champ Mot de passe */}
          <div>
            <label htmlFor="password" className="input-label">
              Mot de Passe
            </label>
            <div className="relative">
              {/* Icône cadenas */}
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400" />
              </div>
              {/* Input */}
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'} // Toggle type selon l'état
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input-field pl-10 pr-10"
                placeholder="••••••••"
              />
              {/* Bouton toggle affichage mot de passe */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                )}
              </button>
            </div>
          </div>

          {/* Options supplémentaires */}
          <div className="flex items-center justify-between">
            {/* Checkbox "Se souvenir de moi" */}
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Se souvenir de moi
              </label>
            </div>

            {/* Lien "Mot de passe oublié" */}
            <div className="text-sm">
              <Link
                to="/forgot-password"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Mot de passe oublié?
              </Link>
            </div>
          </div>

          {/* Bouton de soumission */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex justify-center items-center"
            >
              {loading ? (
                // Spinner de chargement
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Connexion en cours...
                </>
              ) : (
                'Se Connecter'
              )}
            </button>
          </div>

          {/* Lien vers l'inscription */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Vous n'avez pas de compte?{' '}
              <Link
                to="/register"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Créer un compte
              </Link>
            </p>
          </div>

          {/* Lien retour à l'accueil */}
          <div className="text-center pt-4 border-t border-gray-200">
            <Link
              to="/"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              ← Retour à l'accueil
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

// Export du composant
export default Login
