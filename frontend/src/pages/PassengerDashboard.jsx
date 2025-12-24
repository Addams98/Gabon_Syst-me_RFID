// ============================================
// Page Dashboard Passager
// Interface pour les passagers pour gérer leurs cartes et transactions
// ============================================

// Import de React et des hooks nécessaires
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  CreditCard,
  History,
  DollarSign,
  Plus,
  AlertCircle,
  Settings,
  LogOut,
  Calendar,
  TrendingUp,
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

// ============================================
// Composant PassengerDashboard
// ============================================
const PassengerDashboard = () => {
  // Hook d'authentification
  const { user, logout } = useAuth()
  
  // Hook de navigation
  const navigate = useNavigate()
  
  // État pour l'onglet actif
  const [activeTab, setActiveTab] = useState('overview')
  
  // État pour la carte de l'utilisateur
  const [card, setCard] = useState(null)
  
  // État pour les transactions
  const [transactions, setTransactions] = useState([])
  
  // État pour les statistiques
  const [stats, setStats] = useState({
    weeklySpending: 0,
    monthlySpending: 0,
    totalTransactions: 0,
  })
  
  // État pour le chargement
  const [loading, setLoading] = useState(true)
  
  // État pour le modal de recharge
  const [showRechargeModal, setShowRechargeModal] = useState(false)
  const [rechargeAmount, setRechargeAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('airtel_money')

  // ============================================
  // Effet pour charger les données au montage
  // ============================================
  useEffect(() => {
    loadAllData()
  }, [])

  // ============================================
  // Fonction pour charger toutes les données
  // ============================================
  const loadAllData = async () => {
    try {
      setLoading(true)
      
      // Charge la carte de l'utilisateur
      await loadUserCard()
      
      // Charge les transactions
      await loadTransactions()
      
      // Charge les statistiques
      await loadStats()
    } catch (error) {
      console.error('Erreur de chargement des données:', error)
      toast.error('Erreur de chargement des données')
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // Fonction pour charger la carte de l'utilisateur
  // ============================================
  const loadUserCard = async () => {
    try {
      // Requête API pour récupérer la carte de l'utilisateur
      const response = await axios.get('/api/cards/my-cards')
      
      // Récupère la première carte active
      const cards = response.data.cards || []
      const activeCard = cards.find(c => c.status === 'active')
      
      // Met à jour l'état
      setCard(activeCard || null)
    } catch (error) {
      console.error('Erreur de chargement de la carte:', error)
    }
  }

  // ============================================
  // Fonction pour charger les transactions
  // ============================================
  const loadTransactions = async () => {
    try {
      // Requête API pour récupérer les transactions
      const response = await axios.get('/api/transactions/my-transactions', {
        params: {
          page: 1, // Page 1
          limit: 20, // 20 dernières transactions
        },
      })
      
      // Met à jour l'état
      setTransactions(response.data.transactions || [])
    } catch (error) {
      console.error('Erreur de chargement des transactions:', error)
    }
  }

  // ============================================
  // Fonction pour charger les statistiques
  // ============================================
  const loadStats = async () => {
    try {
      // Charge les résumés hebdomadaire et mensuel
      const [weeklyRes, monthlyRes] = await Promise.all([
        axios.get('/api/transactions/weekly-summary'),
        axios.get('/api/transactions/monthly-summary'),
      ])
      
      // Met à jour l'état avec les statistiques
      setStats({
        weeklySpending: weeklyRes.data.totalAmount || 0,
        monthlySpending: monthlyRes.data.totalAmount || 0,
        totalTransactions: monthlyRes.data.totalTransactions || 0,
      })
    } catch (error) {
      console.error('Erreur de chargement des statistiques:', error)
    }
  }

  // ============================================
  // Fonction pour recharger la carte
  // ============================================
  const handleRecharge = async (e) => {
    e.preventDefault()
    
    // Validation du montant
    if (!rechargeAmount || parseFloat(rechargeAmount) < 100) {
      toast.error('Le montant minimum est de 100 XAF')
      return
    }
    
    if (!card) {
      toast.error('Aucune carte active trouvée')
      return
    }

    try {
      // Requête API pour recharger la carte
      await axios.post(`/api/cards/recharge/${card.id}`, {
        amount: parseFloat(rechargeAmount),
        paymentMethod: paymentMethod,
      })
      
      // Affiche un message de succès
      toast.success('Carte rechargée avec succès!')
      
      // Ferme le modal
      setShowRechargeModal(false)
      
      // Réinitialise le montant
      setRechargeAmount('')
      
      // Recharge les données
      loadAllData()
    } catch (error) {
      console.error('Erreur de recharge:', error)
      toast.error(error.response?.data?.message || 'Erreur de recharge')
    }
  }

  // ============================================
  // Fonction pour signaler une carte perdue
  // ============================================
  const handleReportLost = async () => {
    if (!card) return
    
    // Demande confirmation
    if (!window.confirm('Êtes-vous sûr de vouloir signaler cette carte comme perdue?')) {
      return
    }

    try {
      // Requête API pour signaler la carte perdue
      await axios.post(`/api/cards/report-lost/${card.id}`, {
        reason: 'Carte perdue ou volée',
      })
      
      // Affiche un message de succès
      toast.success('Carte signalée comme perdue et bloquée')
      
      // Recharge les données
      loadAllData()
    } catch (error) {
      console.error('Erreur de signalement:', error)
      toast.error('Erreur de signalement de la carte')
    }
  }

  // ============================================
  // Fonction pour demander une nouvelle carte
  // ============================================
  const handleRequestNewCard = async () => {
    try {
      // Requête API pour demander une nouvelle carte
      await axios.post('/api/cards/request')
      
      // Affiche un message de succès
      toast.success('Demande de carte envoyée! En attente d\'approbation.')
    } catch (error) {
      console.error('Erreur de demande de carte:', error)
      toast.error(error.response?.data?.message || 'Erreur de demande de carte')
    }
  }

  // ============================================
  // Affichage du chargement
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    // Container principal
    <div className="min-h-screen bg-gray-50">
      {/* ============================================
          Header
          ============================================ */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo et titre */}
            <div className="flex items-center space-x-4">
              <div className="bg-primary-500 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Mon Dashboard</h1>
                <p className="text-sm text-gray-500">
                  Bienvenue, {user?.firstName} {user?.lastName}
                </p>
              </div>
            </div>
            
            {/* Boutons d'action */}
            <div className="flex items-center space-x-4">
              {/* Badge de rôle */}
              <span className="badge-info">Passager</span>
              
              {/* Bouton Settings */}
              <button
                onClick={() => toast.info('Fonctionnalité à venir')}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-500 transition-colors"
              >
                <Settings className="h-5 w-5" />
                <span>Paramètres</span>
              </button>
              
              {/* Bouton Logout */}
              <button
                onClick={logout}
                className="flex items-center space-x-2 text-gray-700 hover:text-danger-500 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================
          Navigation par onglets
          ============================================ */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {/* Onglet Aperçu */}
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Aperçu
            </button>
            
            {/* Onglet Ma Carte */}
            <button
              onClick={() => setActiveTab('card')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'card'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Ma Carte
            </button>
            
            {/* Onglet Transactions */}
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'transactions'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Transactions
            </button>
            
            {/* Onglet Statistiques */}
            <button
              onClick={() => setActiveTab('stats')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'stats'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Statistiques
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================
          Contenu principal
          ============================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ============================================
            Onglet Aperçu
            ============================================ */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Section Ma Carte */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Carte RFID */}
              <div className="lg:col-span-2">
                {card ? (
                  // Si l'utilisateur a une carte
                  <div className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <p className="text-sm opacity-80 mb-2">Carte RFID SOGATRA</p>
                        <p className="text-3xl font-mono font-bold tracking-wider">
                          {card.cardNumber}
                        </p>
                      </div>
                      <CreditCard className="h-12 w-12 opacity-50" />
                    </div>
                    
                    <div className="mt-8">
                      <p className="text-sm opacity-80 mb-1">Solde Disponible</p>
                      <p className="text-4xl font-bold">
                        {card.balance.toLocaleString()} XAF
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/20">
                      <div>
                        <p className="text-xs opacity-70">Titulaire</p>
                        <p className="font-medium">
                          {user?.firstName} {user?.lastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs opacity-70">Émise le</p>
                        <p className="font-medium">
                          {new Date(card.issueDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <span className="badge-success">
                        {card.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ) : (
                  // Si l'utilisateur n'a pas de carte
                  <div className="card text-center py-12">
                    <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Aucune Carte Active
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Demandez une carte RFID pour commencer à utiliser le système
                    </p>
                    <button
                      onClick={handleRequestNewCard}
                      className="btn-primary"
                    >
                      <Plus className="h-5 w-5 mr-2 inline" />
                      Demander une Carte
                    </button>
                  </div>
                )}
              </div>

              {/* Actions rapides */}
              <div className="space-y-4">
                {card && (
                  <>
                    {/* Bouton Recharger */}
                    <button
                      onClick={() => setShowRechargeModal(true)}
                      className="btn-primary w-full flex items-center justify-center space-x-2"
                    >
                      <Plus className="h-5 w-5" />
                      <span>Recharger la Carte</span>
                    </button>
                    
                    {/* Bouton Signaler Perdue */}
                    <button
                      onClick={handleReportLost}
                      className="btn-secondary w-full flex items-center justify-center space-x-2 text-danger-600 hover:bg-danger-50"
                    >
                      <AlertCircle className="h-5 w-5" />
                      <span>Signaler Perdue</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Statistiques rapides */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Dépenses hebdomadaires */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-primary-500" />
                      Cette Semaine
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {stats.weeklySpending.toLocaleString()} XAF
                    </p>
                  </div>
                </div>
              </div>

              {/* Dépenses mensuelles */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-2 text-success-500" />
                      Ce Mois
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {stats.monthlySpending.toLocaleString()} XAF
                    </p>
                  </div>
                </div>
              </div>

              {/* Nombre de transactions */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <History className="h-4 w-4 mr-2 text-warning-500" />
                      Transactions
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">
                      {stats.totalTransactions}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions récentes */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Transactions Récentes
              </h3>
              {transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-primary-100 p-2 rounded-lg">
                          <DollarSign className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {transaction.transactionType === 'debit' ? 'Débit' : 'Crédit'}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(transaction.transactionDate).toLocaleDateString('fr-FR')} à{' '}
                            {new Date(transaction.transactionDate).toLocaleTimeString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-bold ${
                            transaction.transactionType === 'debit'
                              ? 'text-danger-600'
                              : 'text-success-600'
                          }`}
                        >
                          {transaction.transactionType === 'debit' ? '-' : '+'}
                          {transaction.amount.toLocaleString()} XAF
                        </p>
                        <p className="text-xs text-gray-500">
                          Solde: {transaction.balanceAfter?.toLocaleString() || 0} XAF
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  Aucune transaction récente
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Ma Carte
            ============================================ */}
        {activeTab === 'card' && (
          <div className="space-y-6 animate-fade-in">
            {card ? (
              <>
                <div className="card">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                    Détails de la Carte
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Numéro de Carte</p>
                      <p className="font-mono text-lg font-semibold text-gray-900">
                        {card.cardNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Statut</p>
                      <span className="badge-success">{card.status.toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Solde Actuel</p>
                      <p className="text-2xl font-bold text-primary-600">
                        {card.balance.toLocaleString()} XAF
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Date d'Émission</p>
                      <p className="font-medium text-gray-900">
                        {new Date(card.issueDate).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Date d'Expiration</p>
                      <p className="font-medium text-gray-900">
                        {new Date(card.expiryDate).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Type de Carte</p>
                      <p className="font-medium text-gray-900">{card.cardType}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button
                    onClick={() => setShowRechargeModal(true)}
                    className="btn-primary"
                  >
                    <Plus className="h-5 w-5 mr-2 inline" />
                    Recharger la Carte
                  </button>
                  <button
                    onClick={handleReportLost}
                    className="btn-secondary text-danger-600 hover:bg-danger-50"
                  >
                    <AlertCircle className="h-5 w-5 mr-2 inline" />
                    Signaler Carte Perdue
                  </button>
                </div>
              </>
            ) : (
              <div className="card text-center py-12">
                <CreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucune Carte Active
                </h3>
                <p className="text-gray-600 mb-6">
                  Demandez une carte RFID pour commencer
                </p>
                <button onClick={handleRequestNewCard} className="btn-primary">
                  <Plus className="h-5 w-5 mr-2 inline" />
                  Demander une Carte
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================
            Onglet Transactions
            ============================================ */}
        {activeTab === 'transactions' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Historique des Transactions
              </h2>
              {transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div
                          className={`p-3 rounded-lg ${
                            transaction.transactionType === 'debit'
                              ? 'bg-danger-100'
                              : 'bg-success-100'
                          }`}
                        >
                          <DollarSign
                            className={`h-5 w-5 ${
                              transaction.transactionType === 'debit'
                                ? 'text-danger-600'
                                : 'text-success-600'
                            }`}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {transaction.transactionType === 'debit'
                              ? 'Paiement Transport'
                              : 'Recharge Carte'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {transaction.description || 'Transaction'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(transaction.transactionDate).toLocaleString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-lg font-bold ${
                            transaction.transactionType === 'debit'
                              ? 'text-danger-600'
                              : 'text-success-600'
                          }`}
                        >
                          {transaction.transactionType === 'debit' ? '-' : '+'}
                          {transaction.amount.toLocaleString()} XAF
                        </p>
                        <p className="text-xs text-gray-500">
                          Solde: {transaction.balanceAfter?.toLocaleString() || 0} XAF
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  Aucune transaction trouvée
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Statistiques
            ============================================ */}
        {activeTab === 'stats' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card">
                <h3 className="text-sm font-medium text-gray-600 mb-2">
                  Dépenses Hebdomadaires
                </h3>
                <p className="text-3xl font-bold text-primary-600">
                  {stats.weeklySpending.toLocaleString()} XAF
                </p>
              </div>
              <div className="card">
                <h3 className="text-sm font-medium text-gray-600 mb-2">
                  Dépenses Mensuelles
                </h3>
                <p className="text-3xl font-bold text-success-600">
                  {stats.monthlySpending.toLocaleString()} XAF
                </p>
              </div>
              <div className="card">
                <h3 className="text-sm font-medium text-gray-600 mb-2">
                  Total Transactions
                </h3>
                <p className="text-3xl font-bold text-warning-600">
                  {stats.totalTransactions}
                </p>
              </div>
            </div>
            
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Statistiques Détaillées
              </h2>
              <p className="text-center text-gray-500 py-12">
                Graphiques et analyses - À venir
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ============================================
          Modal de Recharge
          ============================================ */}
      {showRechargeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="card max-w-md w-full mx-4 animate-slide-up">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Recharger la Carte
            </h3>
            
            <form onSubmit={handleRecharge} className="space-y-4">
              <div>
                <label htmlFor="amount" className="input-label">
                  Montant (XAF)
                </label>
                <input
                  id="amount"
                  type="number"
                  min="100"
                  step="100"
                  required
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  className="input-field"
                  placeholder="Montant minimum: 100 XAF"
                />
              </div>
              
              <div>
                <label htmlFor="paymentMethod" className="input-label">
                  Méthode de Paiement
                </label>
                <select
                  id="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-field"
                >
                  <option value="airtel_money">Airtel Money</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="bank_account">Compte Bancaire</option>
                </select>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRechargeModal(false)}
                  className="btn-secondary flex-1"
                >
                  Annuler
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// Export du composant
export default PassengerDashboard
