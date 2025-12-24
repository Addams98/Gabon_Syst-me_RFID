// ============================================
// Page Dashboard Admin
// Interface d'administration complète du système RFID
// ============================================

// Import de React et des hooks nécessaires
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  Users,
  CreditCard,
  Clock,
  DollarSign,
  Eye,
  Settings,
  LogOut,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

// ============================================
// Composant AdminDashboard
// ============================================
const AdminDashboard = () => {
  // Hook d'authentification pour récupérer l'utilisateur connecté
  const { user, logout } = useAuth()
  
  // Hook de navigation
  const navigate = useNavigate()
  
  // État pour l'onglet actif
  const [activeTab, setActiveTab] = useState('overview')
  
  // État pour les statistiques du dashboard
  const [stats, setStats] = useState({
    totalUsers: 0, // Nombre total d'utilisateurs
    pendingApprovals: 0, // Nombre d'approbations en attente
    activeCards: 0, // Nombre de cartes actives
    blockedCards: 0, // Nombre de cartes bloquées
    pendingRequests: 0, // Nombre de demandes de carte en attente
    totalBalance: 0, // Solde total sur toutes les cartes
  })
  
  // État pour la liste des utilisateurs
  const [users, setUsers] = useState([])
  
  // État pour la liste des cartes
  const [cards, setCards] = useState([])
  
  // État pour la liste des demandes de carte
  const [cardRequests, setCardRequests] = useState([])
  
  // État pour le chargement des données
  const [loading, setLoading] = useState(true)

  // ============================================
  // Effet pour charger les données au montage du composant
  // ============================================
  useEffect(() => {
    // Fonction pour charger toutes les données
    loadAllData()
  }, []) // Exécute une seule fois au montage

  // ============================================
  // Fonction pour charger toutes les données
  // ============================================
  const loadAllData = async () => {
    try {
      // Active l'état de chargement
      setLoading(true)
      
      // Charge les statistiques du dashboard
      await loadDashboardStats()
      
      // Charge la liste des utilisateurs
      await loadUsers()
      
      // Charge la liste des cartes
      await loadCards()
      
      // Charge la liste des demandes de carte
      await loadCardRequests()
    } catch (error) {
      // Gestion des erreurs
      console.error('Erreur de chargement des données:', error)
      toast.error('Erreur de chargement des données')
    } finally {
      // Désactive l'état de chargement
      setLoading(false)
    }
  }

  // ============================================
  // Fonction pour charger les statistiques du dashboard
  // ============================================
  const loadDashboardStats = async () => {
    try {
      // Requête API pour récupérer les statistiques
      const response = await axios.get('/api/admin/dashboard-stats')
      
      // Met à jour l'état avec les statistiques reçues
      setStats(response.data)
    } catch (error) {
      console.error('Erreur de chargement des statistiques:', error)
    }
  }

  // ============================================
  // Fonction pour charger la liste des utilisateurs
  // ============================================
  const loadUsers = async () => {
    try {
      // Requête API pour récupérer tous les utilisateurs
      const response = await axios.get('/api/admin/users')
      
      // Met à jour l'état avec la liste des utilisateurs
      setUsers(response.data.users || [])
    } catch (error) {
      console.error('Erreur de chargement des utilisateurs:', error)
    }
  }

  // ============================================
  // Fonction pour charger la liste des cartes
  // ============================================
  const loadCards = async () => {
    try {
      // Requête API pour récupérer toutes les cartes
      const response = await axios.get('/api/admin/cards')
      
      // Met à jour l'état avec la liste des cartes
      setCards(response.data.cards || [])
    } catch (error) {
      console.error('Erreur de chargement des cartes:', error)
    }
  }

  // ============================================
  // Fonction pour charger la liste des demandes de carte
  // ============================================
  const loadCardRequests = async () => {
    try {
      // Requête API pour récupérer toutes les demandes de carte
      const response = await axios.get('/api/admin/approval-requests', {
        params: {
          type: 'card_creation,card_renewal', // Types de demandes
          status: 'pending', // Seulement les demandes en attente
        },
      })
      
      // Met à jour l'état avec la liste des demandes
      setCardRequests(response.data.requests || [])
    } catch (error) {
      console.error('Erreur de chargement des demandes:', error)
    }
  }

  // ============================================
  // Fonction pour approuver une demande
  // ============================================
  const handleApprove = async (requestId, type) => {
    try {
      // Requête API pour approuver la demande
      await axios.post(`/api/admin/approve-request/${requestId}`)
      
      // Affiche un message de succès
      toast.success('Demande approuvée avec succès')
      
      // Recharge les données
      loadAllData()
    } catch (error) {
      console.error('Erreur d\'approbation:', error)
      toast.error('Erreur d\'approbation de la demande')
    }
  }

  // ============================================
  // Fonction pour rejeter une demande
  // ============================================
  const handleReject = async (requestId) => {
    try {
      // Requête API pour rejeter la demande
      await axios.post(`/api/admin/reject-request/${requestId}`, {
        reason: 'Demande rejetée par l\'administrateur', // Raison du rejet
      })
      
      // Affiche un message de succès
      toast.success('Demande rejetée')
      
      // Recharge les données
      loadAllData()
    } catch (error) {
      console.error('Erreur de rejet:', error)
      toast.error('Erreur de rejet de la demande')
    }
  }

  // ============================================
  // Fonction pour bloquer/débloquer une carte
  // ============================================
  const handleToggleCardStatus = async (cardId, currentStatus) => {
    try {
      // Détermine l'action à effectuer (bloquer ou débloquer)
      const action = currentStatus === 'active' ? 'block' : 'unblock'
      
      // Requête API pour changer le statut de la carte
      await axios.put(`/api/cards/${action}/${cardId}`)
      
      // Affiche un message de succès
      toast.success(`Carte ${action === 'block' ? 'bloquée' : 'débloquée'} avec succès`)
      
      // Recharge les cartes
      loadCards()
    } catch (error) {
      console.error('Erreur de modification du statut:', error)
      toast.error('Erreur de modification du statut de la carte')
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
    // Container principal du dashboard
    <div className="min-h-screen bg-gray-50">
      {/* ============================================
          Header du dashboard
          ============================================ */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo et titre */}
            <div className="flex items-center space-x-4">
              {/* Icône du logo */}
              <div className="bg-primary-500 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              {/* Titre et sous-titre */}
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-500">
                  Welcome back, {user?.firstName || 'System Administrator'}
                </p>
              </div>
            </div>
            
            {/* Boutons d'action */}
            <div className="flex items-center space-x-4">
              {/* Badge de rôle Admin */}
              <span className="badge-info">Admin</span>
              
              {/* Bouton Bus Monitor */}
              <button
                onClick={() => navigate('/bus-surveillance')}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-500 transition-colors"
              >
                <Eye className="h-5 w-5" />
                <span>Bus Monitor</span>
              </button>
              
              {/* Bouton Admin Settings */}
              <button
                onClick={() => toast.info('Fonctionnalité à venir')}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-500 transition-colors"
              >
                <Settings className="h-5 w-5" />
                <span>Admin Settings</span>
              </button>
              
              {/* Bouton Logout */}
              <button
                onClick={logout}
                className="flex items-center space-x-2 text-gray-700 hover:text-danger-500 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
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
            {/* Onglet Overview */}
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            
            {/* Onglet User Management */}
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'users'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              User Management
            </button>
            
            {/* Onglet Card Management */}
            <button
              onClick={() => setActiveTab('cards')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'cards'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Card Management
            </button>
            
            {/* Onglet Card Requests */}
            <button
              onClick={() => setActiveTab('requests')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'requests'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Card Requests
            </button>
            
            {/* Onglet Analytics */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analytics'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================
          Contenu du dashboard selon l'onglet actif
          ============================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ============================================
            Onglet Overview
            ============================================ */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in">
            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Carte Total Users */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Users className="h-4 w-4 mr-2 text-primary-500" />
                      Total Users
                    </p>
                    <p className="text-3xl font-bold text-primary-500 mt-2">
                      {stats.totalUsers}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {stats.pendingApprovals} pending approval
                    </p>
                  </div>
                </div>
              </div>

              {/* Carte Active Cards */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <CreditCard className="h-4 w-4 mr-2 text-success-500" />
                      Active Cards
                    </p>
                    <p className="text-3xl font-bold text-success-500 mt-2">
                      {stats.activeCards}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {stats.blockedCards} blocked
                    </p>
                  </div>
                </div>
              </div>

              {/* Carte Pending Requests */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-warning-500" />
                      Pending Requests
                    </p>
                    <p className="text-3xl font-bold text-warning-500 mt-2">
                      {stats.pendingRequests}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      card requests
                    </p>
                  </div>
                </div>
              </div>

              {/* Carte Total Balance */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <DollarSign className="h-4 w-4 mr-2 text-primary-500" />
                      Total Balance
                    </p>
                    <p className="text-3xl font-bold text-primary-500 mt-2">
                      {stats.totalBalance.toLocaleString()} XAF
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      across all cards
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section Recent User Registrations */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent User Registrations
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Latest user sign-ups requiring approval
              </p>
              
              {/* Liste des utilisateurs en attente */}
              {users.filter(u => u.status === 'pending').length > 0 ? (
                <div className="space-y-4">
                  {users
                    .filter(u => u.status === 'pending')
                    .slice(0, 5)
                    .map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <p className="text-xs text-gray-400">
                            Phone: {user.phone}
                          </p>
                          <p className="text-xs text-gray-400">
                            Registered: {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <span className="badge-warning">PENDING</span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  No pending registrations
                </p>
              )}
            </div>

            {/* Section Card Requests */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Card Requests
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Lost card replacements and renewals
              </p>
              
              {/* Liste des demandes de carte */}
              {cardRequests.length > 0 ? (
                <div className="space-y-4">
                  {cardRequests.slice(0, 5).map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">
                          {request.requestType === 'card_creation' ? 'New Card Request' : 'Card Renewal'}
                        </p>
                        <p className="text-sm text-gray-500">
                          Reason: {request.reason || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-400">
                          Requested: {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                        {request.isUrgent && (
                          <span className="badge-danger text-xs mt-1">Urgent Request</span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApprove(request.id, request.requestType)}
                          className="btn-primary px-4 py-2 text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(request.id)}
                          className="btn-secondary px-4 py-2 text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  No pending requests
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================
            Onglet User Management
            ============================================ */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">User Management</h2>
              <p className="text-sm text-gray-500 mb-6">
                Manage user accounts and approvals
              </p>
              
              {/* Liste des utilisateurs */}
              <div className="space-y-4">
                {users.map((user) => (
                  <div key={user.id} className="p-6 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-xs text-gray-500">
                          Phone: {user.phone}
                        </p>
                        <p className="text-xs text-gray-500">
                          Registered: {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <span
                        className={
                          user.status === 'approved'
                            ? 'badge-success'
                            : user.status === 'rejected'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }
                      >
                        {user.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Card Management
            ============================================ */}
        {activeTab === 'cards' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Card Management</h2>
              <p className="text-sm text-gray-500 mb-6">
                Monitor and manage RFID cards
              </p>
              
              {/* Liste des cartes */}
              <div className="space-y-4">
                {cards.map((card) => (
                  <div key={card.id} className="p-6 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-lg font-semibold text-gray-900">
                          {card.cardNumber}
                        </p>
                        <p className="text-sm text-gray-600">
                          {card.user?.firstName} {card.user?.lastName}
                        </p>
                        <p className="text-sm font-medium text-success-600 mt-1">
                          Balance: {card.balance.toLocaleString()} XAF
                        </p>
                        <p className="text-xs text-gray-500">
                          Issued: {new Date(card.issueDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span
                          className={
                            card.status === 'active'
                              ? 'badge-success'
                              : 'badge-danger'
                          }
                        >
                          {card.status.toUpperCase()}
                        </span>
                        <button
                          onClick={() => handleToggleCardStatus(card.id, card.status)}
                          className={
                            card.status === 'active'
                              ? 'btn-secondary text-sm px-4 py-2'
                              : 'btn-primary text-sm px-4 py-2'
                          }
                        >
                          {card.status === 'active' ? 'Block' : 'Unblock'}
                        </button>
                        <button
                          onClick={() => toast.info('Voir les détails - À venir')}
                          className="text-primary-500 hover:text-primary-600 text-sm font-medium"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Card Requests
            ============================================ */}
        {activeTab === 'requests' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Card Requests</h2>
              <p className="text-sm text-gray-500 mb-6">
                Review and approve card replacement requests
              </p>
              
              {/* Liste des demandes */}
              {cardRequests.length > 0 ? (
                <div className="space-y-6">
                  {cardRequests.map((request) => (
                    <div key={request.id} className="p-6 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {request.requestType === 'card_creation' ? 'Replacement Request' : 'Replacement Request'}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {request.user?.firstName} {request.user?.lastName}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            Reason: {request.reason || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Requested: {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                          </p>
                          {request.isUrgent && (
                            <span className="badge-danger text-xs mt-2 inline-block">
                              Urgent Request
                            </span>
                          )}
                        </div>
                        <span className="badge-success">APPROVED</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  No pending requests
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Analytics
            ============================================ */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Analytics</h2>
              <p className="text-sm text-gray-500 mb-6">
                System analytics and reports
              </p>
              <p className="text-center text-gray-500 py-12">
                Analytics dashboard - Coming soon
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// Export du composant
export default AdminDashboard
