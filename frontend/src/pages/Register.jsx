// ============================================
// Page d'inscription
// Permet aux nouveaux utilisateurs de créer un compte
// ============================================

// Import de React et des hooks nécessaires
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Shield, Mail, Lock, User, Phone, Calendar, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

// ============================================
// Composant Register
// ============================================
const Register = () => {
  // Hook d'authentification
  const { register } = useAuth()
  
  // État pour les données du formulaire
  const [formData, setFormData] = useState({
    firstName: '', // Prénom
    lastName: '', // Nom
    email: '', // Email
    phone: '', // Téléphone
    dateOfBirth: '', // Date de naissance
    password: '', // Mot de passe
    confirmPassword: '', // Confirmation du mot de passe
  })
  
  // État pour afficher/masquer le mot de passe
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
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
  // Fonction de validation du formulaire
  // ============================================
  const validateForm = () => {
    // Vérifie que tous les champs sont remplis
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.phone ||
      !formData.dateOfBirth ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      toast.error('Veuillez remplir tous les champs')
      return false
    }

    // Vérifie que les mots de passe correspondent
    if (formData.password !== formData.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas')
      return false
    }

    // Vérifie la longueur du mot de passe
    if (formData.password.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères')
      return false
    }

    // Vérifie le format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      toast.error('Adresse email invalide')
      return false
    }

    // Vérifie le format du téléphone (Gabon)
    const phoneRegex = /^(\+241|241)?[0-9]{8}$/
    if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
      toast.error('Numéro de téléphone invalide (format: +241XXXXXXXX)')
      return false
    }

    // Tout est valide
    return true
  }

  // ============================================
  // Fonction de soumission du formulaire
  // ============================================
  const handleSubmit = async (e) => {
    // Empêche le rechargement de la page
    e.preventDefault()

    // Valide le formulaire
    if (!validateForm()) {
      return
    }

    // Active l'état de chargement
    setLoading(true)

    try {
      // Prépare les données à envoyer (sans confirmPassword)
      const { confirmPassword, ...dataToSend } = formData

      // Appelle la fonction d'inscription du contexte
      await register(dataToSend)
    } catch (error) {
      // Gestion des erreurs
      console.error('Erreur d\'inscription:', error)
      toast.error('Une erreur est survenue lors de l\'inscription')
    } finally {
      // Désactive l'état de chargement
      setLoading(false)
    }
  }

  return (
    // Container principal centré
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      {/* Card du formulaire */}
      <div className="max-w-2xl w-full space-y-8 card animate-fade-in">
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
            Créer un Compte
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Rejoignez le système RFID SOGATRA
          </p>
        </div>

        {/* Formulaire */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Grille pour les champs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Champ Prénom */}
            <div>
              <label htmlFor="firstName" className="input-label">
                Prénom
              </label>
              <div className="relative">
                {/* Icône */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                {/* Input */}
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="Jean"
                />
              </div>
            </div>

            {/* Champ Nom */}
            <div>
              <label htmlFor="lastName" className="input-label">
                Nom
              </label>
              <div className="relative">
                {/* Icône */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                {/* Input */}
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="Dupont"
                />
              </div>
            </div>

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

            {/* Champ Téléphone */}
            <div>
              <label htmlFor="phone" className="input-label">
                Téléphone
              </label>
              <div className="relative">
                {/* Icône */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                {/* Input */}
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="+24177361586"
                />
              </div>
            </div>

            {/* Champ Date de naissance */}
            <div>
              <label htmlFor="dateOfBirth" className="input-label">
                Date de Naissance
              </label>
              <div className="relative">
                {/* Icône */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                {/* Input */}
                <input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Espace vide pour l'alignement */}
            <div></div>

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
                  autoComplete="new-password"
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
              {/* Indication de force du mot de passe */}
              <p className="mt-1 text-xs text-gray-500">
                Au moins 8 caractères
              </p>
            </div>

            {/* Champ Confirmation mot de passe */}
            <div>
              <label htmlFor="confirmPassword" className="input-label">
                Confirmer le Mot de Passe
              </label>
              <div className="relative">
                {/* Icône cadenas */}
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                {/* Input */}
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'} // Toggle type selon l'état
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field pl-10 pr-10"
                  placeholder="••••••••"
                />
                {/* Bouton toggle affichage mot de passe */}
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Acceptation des conditions */}
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="text-gray-600">
                J'accepte les{' '}
                <Link to="/terms" className="text-primary-600 hover:text-primary-500">
                  conditions d'utilisation
                </Link>{' '}
                et la{' '}
                <Link to="/privacy" className="text-primary-600 hover:text-primary-500">
                  politique de confidentialité
                </Link>
              </label>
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
                  Inscription en cours...
                </>
              ) : (
                'Créer mon Compte'
              )}
            </button>
          </div>

          {/* Information sur l'approbation */}
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
            <p className="text-sm text-primary-700">
              <strong>Note:</strong> Votre compte sera soumis à l'approbation d'un administrateur 
              avant que vous puissiez vous connecter. Vous recevrez un email une fois votre 
              compte approuvé.
            </p>
          </div>

          {/* Lien vers la connexion */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Vous avez déjà un compte?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Se connecter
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
export default Register
