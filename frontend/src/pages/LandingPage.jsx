// ============================================
// Page d'accueil (Landing Page)
// Page principale du système RFID SOGATRA
// ============================================

// Import de React et des hooks nécessaires
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { 
  Shield, 
  CreditCard, 
  TrendingUp, 
  Lock, 
  Smartphone, 
  CheckCircle 
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

// ============================================
// Composant LandingPage
// ============================================
const LandingPage = () => {
  // Hook de navigation pour rediriger l'utilisateur
  const navigate = useNavigate()
  
  // État pour le formulaire de connexion rapide
  const [loginData, setLoginData] = useState({
    email: '', // Email de connexion
    password: '', // Mot de passe
  })
  
  // État pour le chargement du formulaire
  const [loading, setLoading] = useState(false)

  // ============================================
  // Fonction de gestion de la connexion
  // ============================================
  const handleLogin = async (e) => {
    // Empêche le rechargement de la page
    e.preventDefault()
    
    // Active l'état de chargement
    setLoading(true)

    try {
      // Envoie la requête de connexion au backend
      const response = await axios.post('/api/auth/login', loginData)
      
      // Récupère le token et les données utilisateur
      const { token, user } = response.data
      
      // Stocke le token dans le localStorage
      localStorage.setItem('token', token)
      
      // Configure le header Authorization pour les futures requêtes
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Affiche un message de succès
      toast.success('Connexion réussie!')
      
      // Redirige selon le rôle de l'utilisateur
      if (user.role === 'admin') {
        navigate('/admin-dashboard') // Admin
      } else if (user.role === 'driver') {
        navigate('/bus-surveillance') // Chauffeur
      } else {
        navigate('/passenger-dashboard') // Passager
      }
    } catch (error) {
      // Gestion des erreurs
      console.error('Erreur de connexion:', error)
      const message = error.response?.data?.message || 'Erreur de connexion'
      toast.error(message)
    } finally {
      // Désactive l'état de chargement
      setLoading(false)
    }
  }

  // ============================================
  // Fonction de gestion des changements de formulaire
  // ============================================
  const handleChange = (e) => {
    // Met à jour l'état avec la nouvelle valeur
    setLoginData({
      ...loginData, // Conserve les autres valeurs
      [e.target.name]: e.target.value, // Met à jour le champ modifié
    })
  }

  return (
    // Container principal de la page
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      {/* ============================================
          Header de navigation
          ============================================ */}
      <header className="bg-white shadow-sm">
        {/* Container avec largeur maximale et centrage */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Flexbox pour aligner le logo et les liens */}
          <div className="flex justify-between items-center h-16">
            {/* Logo et nom du système */}
            <div className="flex items-center space-x-3">
              {/* Icône du logo */}
              <div className="bg-primary-500 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              {/* Nom du système */}
              <span className="text-xl font-bold text-gray-900">SOGATRA</span>
            </div>
            
            {/* Liens de navigation */}
            <div className="flex items-center space-x-4">
              {/* Lien vers la page de connexion */}
              <Link
                to="/login"
                className="text-gray-700 hover:text-primary-500 transition-colors"
              >
                Se connecter
              </Link>
              {/* Bouton vers la page d'inscription */}
              <Link
                to="/register"
                className="btn-primary"
              >
                S'inscrire
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================
          Section Hero (Bannière principale)
          ============================================ */}
      <section className="py-20">
        {/* Container avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Grille avec 2 colonnes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Colonne gauche - Texte et description */}
            <div className="space-y-6 animate-fade-in">
              {/* Badge "Transport Nouvelle Génération" */}
              <div className="inline-block">
                <span className="badge-info text-sm">
                  Transport Nouvelle Génération
                </span>
              </div>
              
              {/* Titre principal */}
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                Système RFID<br />
                <span className="text-primary-500">pour le Gabon</span>
              </h1>
              
              {/* Description */}
              <p className="text-lg text-gray-600">
                Découvrez l'avenir du transport public avec notre système de 
                paiement RFID sécurisé, efficace et connecté. Gérez vos 
                déplacements en temps réel et les capacités de gestion complètes.
              </p>
              
              {/* Boutons d'action */}
              <div className="flex flex-wrap gap-4">
                {/* Bouton principal */}
                <Link to="/register" className="btn-primary">
                  Commencer maintenant
                </Link>
                {/* Bouton secondaire */}
                <a href="#features" className="btn-secondary">
                  En savoir plus
                </a>
              </div>
            </div>

            {/* Colonne droite - Formulaire de connexion */}
            <div className="animate-slide-up">
              {/* Carte du formulaire */}
              <div className="card bg-white p-8">
                {/* En-tête du formulaire */}
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Bon Retour</h2>
                  <p className="text-gray-600 mt-2">
                    Connectez-vous pour accéder à votre compte RFID et gérer vos transports
                  </p>
                </div>
                
                {/* Formulaire de connexion */}
                <form onSubmit={handleLogin} className="space-y-6">
                  {/* Champ Email */}
                  <div>
                    <label htmlFor="email" className="input-label">
                      Adresse Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={loginData.email}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Entrez votre email"
                      required
                    />
                  </div>
                  
                  {/* Champ Mot de passe */}
                  <div>
                    <label htmlFor="password" className="input-label">
                      Mot de Passe
                    </label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={loginData.password}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Entrez votre mot de passe"
                      required
                    />
                  </div>
                  
                  {/* Lien "Mot de passe oublié" */}
                  <div className="flex items-center justify-between">
                    <Link
                      to="/forgot-password"
                      className="text-sm text-primary-500 hover:text-primary-600"
                    >
                      Mot de passe oublié?
                    </Link>
                  </div>
                  
                  {/* Bouton de soumission */}
                  <button
                    type="submit"
                    className="btn-primary w-full"
                    disabled={loading}
                  >
                    {loading ? 'Connexion...' : 'Se Connecter'}
                  </button>
                  
                  {/* Lien vers l'inscription */}
                  <div className="text-center text-sm text-gray-600">
                    Vous n'avez pas de compte?{' '}
                    <Link
                      to="/register"
                      className="text-primary-500 hover:text-primary-600 font-medium"
                    >
                      Créer un compte
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          Section des fonctionnalités
          ============================================ */}
      <section id="features" className="py-20 bg-white">
        {/* Container avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* En-tête de la section */}
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Fonctionnalités
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Notre système offre une gamme complète de fonctionnalités pour 
              moderniser le transport public au Gabon
            </p>
          </div>
          
          {/* Grille des fonctionnalités */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Fonctionnalité 1 - Gestion Intelligente */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                <Shield className="h-8 w-8 text-primary-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Gestion Intelligente
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Comptabilité complète des comptes passagers avec approbation 
                des admins, détection de fraude et capacités de reporting
              </p>
            </div>

            {/* Fonctionnalité 2 - Cartes RFID Uniques */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 rounded-full mb-4">
                <CreditCard className="h-8 w-8 text-success-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Cartes RFID Uniques
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Chaque carte est unique et liée au compte du passager pour 
                garantir sécurité et traçabilité
              </p>
            </div>

            {/* Fonctionnalité 3 - Analyses Avancées */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-warning-100 rounded-full mb-4">
                <TrendingUp className="h-8 w-8 text-warning-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Analyses Avancées
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Analyses avancées pour vous aider à gérer et analyser les 
                données de revenus et d'utilisation
              </p>
            </div>

            {/* Fonctionnalité 4 - Sécurité Militaire */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-danger-100 rounded-full mb-4">
                <Lock className="h-8 w-8 text-danger-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Sécurité Militaire
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Installation des cartes perdues, détection de fraude et 
                blocage instantané des cartes suspectes
              </p>
            </div>

            {/* Fonctionnalité 5 - Application Mobile */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-4">
                <Smartphone className="h-8 w-8 text-primary-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Application Mobile Disponible
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Surveillance sur votre mobile pour gérer vos trajets et 
                transactions où que vous soyez
              </p>
            </div>

            {/* Fonctionnalité 6 - Support 24/7 */}
            <div className="card text-center hover:shadow-lg transition-shadow">
              {/* Icône */}
              <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 rounded-full mb-4">
                <CheckCircle className="h-8 w-8 text-success-500" />
              </div>
              {/* Titre */}
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Support 24/7
              </h3>
              {/* Description */}
              <p className="text-gray-600">
                Notre équipe est disponible 24h/24 et 7j/7 pour vous assister 
                en cas de problème
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          Footer
          ============================================ */}
      <footer className="bg-gray-900 text-white py-12">
        {/* Container avec largeur maximale */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Grille du footer */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Colonne 1 - À propos */}
            <div>
              <h3 className="text-lg font-semibold mb-4">SOGATRA</h3>
              <p className="text-gray-400">
                Révolutionner le transport public en Afrique avec une 
                technologie RFID sécurisée et efficace
              </p>
            </div>
            
            {/* Colonne 2 - Liens rapides */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Liens Rapides</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/login" className="text-gray-400 hover:text-white transition-colors">
                    Connexion
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-gray-400 hover:text-white transition-colors">
                    Inscription
                  </Link>
                </li>
                <li>
                  <a href="#features" className="text-gray-400 hover:text-white transition-colors">
                    Fonctionnalités
                  </a>
                </li>
              </ul>
            </div>
            
            {/* Colonne 3 - Contact */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>+241 XX XX XX XX</li>
                <li>contact@sogatra.ga</li>
                <li>Libreville, Gabon</li>
              </ul>
            </div>
          </div>
          
          {/* Ligne de séparation */}
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 SOGATRA - Système Gabonais de Transport. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Export du composant
export default LandingPage
