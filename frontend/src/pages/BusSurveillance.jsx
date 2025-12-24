// ============================================
// Page de surveillance des bus
// Interface de monitoring en temps réel des bus
// ============================================

// Import de React et des hooks nécessaires
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  Bus,
  Users,
  AlertTriangle,
  Activity,
  Wifi,
  Camera,
  CheckCircle,
  Navigation,
  Battery,
} from 'lucide-react'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'
import { io } from 'socket.io-client'
import toast from 'react-hot-toast'

// ============================================
// Composant BusSurveillance
// ============================================
const BusSurveillance = () => {
  // Hook d'authentification
  const { user } = useAuth()
  
  // Hook de navigation
  const navigate = useNavigate()
  
  // État pour l'onglet actif
  const [activeTab, setActiveTab] = useState('monitoring')
  
  // État pour les bus actifs
  const [activeBuses, setActiveBuses] = useState([])
  
  // État pour les événements récents
  const [recentEvents, setRecentEvents] = useState([])
  
  // État pour les statistiques
  const [stats, setStats] = useState({
    activeBuses: 0,
    totalPassengers: 0,
    fraudAlerts: 0,
    systemHealth: 0,
  })
  
  // État pour les analytics de route
  const [routeAnalytics, setRouteAnalytics] = useState([])
  
  // État pour la connexion Socket.IO
  const [socket, setSocket] = useState(null)
  
  // État pour le chargement
  const [loading, setLoading] = useState(true)

  // ============================================
  // Effet pour initialiser la connexion Socket.IO
  // ============================================
  useEffect(() => {
    // Crée une connexion Socket.IO au backend
    const newSocket = io('http://localhost:5000', {
      auth: {
        token: localStorage.getItem('token'), // Envoie le token pour l'authentification
      },
    })

    // Gère la connexion réussie
    newSocket.on('connect', () => {
      console.log('Connecté au serveur Socket.IO')
      
      // Rejoint la salle admin_dashboard pour recevoir les événements
      newSocket.emit('join_room', 'admin_dashboard')
    })

    // Écoute les événements de passagers montés
    newSocket.on('passenger_boarded', (data) => {
      console.log('Passager monté:', data)
      
      // Ajoute l'événement à la liste
      setRecentEvents((prev) => [
        {
          type: 'boarded',
          ...data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 19), // Garde seulement les 20 derniers événements
      ])
      
      // Met à jour les statistiques
      setStats((prev) => ({
        ...prev,
        totalPassengers: prev.totalPassengers + 1,
      }))
    })

    // Écoute les événements de fraude détectée
    newSocket.on('fraud_detected', (data) => {
      console.log('Fraude détectée:', data)
      
      // Ajoute l'événement à la liste
      setRecentEvents((prev) => [
        {
          type: 'fraud',
          ...data,
          timestamp: new Date(),
        },
        ...prev.slice(0, 19),
      ])
      
      // Met à jour les statistiques
      setStats((prev) => ({
        ...prev,
        fraudAlerts: prev.fraudAlerts + 1,
      }))
      
      // Affiche une notification de fraude
      toast.error(`Fraude détectée sur ${data.busNumber}`)
    })

    // Écoute les événements de trajet commencé
    newSocket.on('trip_started', (data) => {
      console.log('Trajet commencé:', data)
      
      // Met à jour la liste des bus actifs
      loadActiveBuses()
    })

    // Écoute les événements de trajet terminé
    newSocket.on('trip_ended', (data) => {
      console.log('Trajet terminé:', data)
      
      // Met à jour la liste des bus actifs
      loadActiveBuses()
    })

    // Gère les erreurs de connexion
    newSocket.on('connect_error', (error) => {
      console.error('Erreur de connexion Socket.IO:', error)
    })

    // Stocke la connexion socket dans l'état
    setSocket(newSocket)

    // Charge les données initiales
    loadAllData()

    // Nettoyage lors du démontage du composant
    return () => {
      newSocket.disconnect()
    }
  }, []) // Exécute une seule fois au montage

  // ============================================
  // Fonction pour charger toutes les données
  // ============================================
  const loadAllData = async () => {
    try {
      setLoading(true)
      
      // Charge les bus actifs
      await loadActiveBuses()
      
      // Charge les analytics de route
      await loadRouteAnalytics()
      
      // Charge les événements récents
      await loadRecentEvents()
    } catch (error) {
      console.error('Erreur de chargement des données:', error)
      toast.error('Erreur de chargement des données')
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // Fonction pour charger les bus actifs
  // ============================================
  const loadActiveBuses = async () => {
    try {
      // Requête API pour récupérer les bus actifs
      const response = await axios.get('/api/buses', {
        params: { status: 'active' }, // Seulement les bus actifs
      })
      
      // Met à jour l'état avec la liste des bus
      const buses = response.data.buses || []
      setActiveBuses(buses)
      
      // Met à jour les statistiques
      setStats((prev) => ({
        ...prev,
        activeBuses: buses.length,
        systemHealth: buses.length > 0 ? 98.5 : 0, // Calcul simple de la santé du système
      }))
    } catch (error) {
      console.error('Erreur de chargement des bus:', error)
    }
  }

  // ============================================
  // Fonction pour charger les analytics de route
  // ============================================
  const loadRouteAnalytics = async () => {
    try {
      // Simule des analytics de route
      // En production, cela viendrait d'une API
      setRouteAnalytics([
        {
          route: 'Libreville - Port-Gentil',
          totalPassengers: 1250,
          revenue: 625000,
          fraudIncidents: 3,
          freeRiders: 8,
          avgOccupancy: 84,
        },
        {
          route: 'Libreville - Franceville',
          totalPassengers: 980,
          revenue: 490000,
          fraudIncidents: 2,
          freeRiders: 5,
          avgOccupancy: 76,
        },
        {
          route: 'Libreville City Loop',
          totalPassengers: 2100,
          revenue: 630000,
          fraudIncidents: 7,
          freeRiders: 15,
          avgOccupancy: 82,
        },
      ])
    } catch (error) {
      console.error('Erreur de chargement des analytics:', error)
    }
  }

  // ============================================
  // Fonction pour charger les événements récents
  // ============================================
  const loadRecentEvents = async () => {
    try {
      // Simule des événements récents
      // En production, cela viendrait d'une API
      setRecentEvents([
        {
          type: 'boarded',
          busNumber: 'GAB-001',
          location: 'Central Station',
          cardNumber: '2411-1234-5678-901',
          timestamp: new Date(),
          confidence: 95,
          fare: 500,
        },
        {
          type: 'fraud',
          busNumber: 'GAB-002',
          location: 'Highway Stop',
          timestamp: new Date(Date.now() - 300000),
          confidence: 87,
        },
        {
          type: 'free_rider',
          busNumber: 'GAB-003',
          location: 'Downtown',
          timestamp: new Date(Date.now() - 600000),
          confidence: 92,
        },
        {
          type: 'exited',
          busNumber: 'GAB-001',
          location: 'University Stop',
          cardNumber: '2411-9876-5432-109',
          timestamp: new Date(Date.now() - 900000),
          confidence: 98,
        },
      ])
    } catch (error) {
      console.error('Erreur de chargement des événements:', error)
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
            {/* Bouton retour + Titre */}
            <div className="flex items-center space-x-4">
              {/* Bouton retour vers admin dashboard */}
              <button
                onClick={() => navigate('/admin-dashboard')}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-500 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back to Admin</span>
              </button>
              
              {/* Icône et titre */}
              <div className="flex items-center space-x-3 border-l pl-4">
                <div className="bg-primary-500 p-2 rounded-lg">
                  <Eye className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Bus Surveillance System</h1>
                  <p className="text-sm text-gray-500">Real-time monitoring and fraud detection</p>
                </div>
              </div>
            </div>
            
            {/* Indicateurs de statut */}
            <div className="flex items-center space-x-4">
              {/* Indicateur Live Monitoring */}
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-success-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-success-600">Live Monitoring</span>
              </div>
              
              {/* Badge nombre de bus actifs */}
              <span className="badge-info">{stats.activeBuses} Active Buses</span>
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
            {/* Onglet Live Monitoring */}
            <button
              onClick={() => setActiveTab('monitoring')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'monitoring'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Live Monitoring
            </button>
            
            {/* Onglet Route Analytics */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analytics'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Route Analytics
            </button>
            
            {/* Onglet Event History */}
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'history'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Event History
            </button>
            
            {/* Onglet Fleet Management */}
            <button
              onClick={() => setActiveTab('fleet')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'fleet'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Fleet Management
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================
          Contenu principal
          ============================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ============================================
            Onglet Live Monitoring
            ============================================ */}
        {activeTab === 'monitoring' && (
          <div className="space-y-6 animate-fade-in">
            {/* Cartes de statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Active Buses */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Bus className="h-4 w-4 mr-2 text-primary-500" />
                      Active Buses
                    </p>
                    <p className="text-3xl font-bold text-primary-500 mt-2">
                      {stats.activeBuses}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">of 4 total</p>
                  </div>
                </div>
              </div>

              {/* Total Passengers */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Users className="h-4 w-4 mr-2 text-success-500" />
                      Total Passengers
                    </p>
                    <p className="text-3xl font-bold text-success-500 mt-2">
                      {stats.totalPassengers}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">currently on board</p>
                  </div>
                </div>
              </div>

              {/* Fraud Alerts */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <AlertTriangle className="h-4 w-4 mr-2 text-danger-500" />
                      Fraud Alerts
                    </p>
                    <p className="text-3xl font-bold text-danger-500 mt-2">
                      {stats.fraudAlerts}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">today</p>
                  </div>
                </div>
              </div>

              {/* System Health */}
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 flex items-center">
                      <Activity className="h-4 w-4 mr-2 text-primary-500" />
                      System Health
                    </p>
                    <p className="text-3xl font-bold text-primary-500 mt-2">
                      {stats.systemHealth}%
                    </p>
                    <p className="text-xs text-gray-500 mt-1">uptime</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Section principale avec 2 colonnes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Colonne gauche - Live Bus Status */}
              <div className="lg:col-span-2 space-y-6">
                <div className="card">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Bus className="h-5 w-5 mr-2 text-primary-500" />
                        Live Bus Status
                      </h3>
                      <p className="text-sm text-gray-500">Real-time monitoring of all bus units</p>
                    </div>
                  </div>
                  
                  {/* Liste des bus actifs */}
                  <div className="space-y-4">
                    {/* Simuler des bus actifs */}
                    {[
                      {
                        id: 'GAB-001',
                        route: 'Libreville - Port-Gentil',
                        driver: 'Jean Baptiste',
                        location: 'Libreville Central Station',
                        passengers: 41,
                        capacity: 50,
                        battery: 80,
                        status: 'ACTIVE',
                      },
                      {
                        id: 'GAB-002',
                        route: 'Libreville - Franceville',
                        driver: 'Marie Nguema',
                        location: 'Highway N1 - Km 45',
                        passengers: 38,
                        capacity: 45,
                        battery: 88,
                        status: 'ACTIVE',
                      },
                      {
                        id: 'GAB-003',
                        route: 'Libreville City Loop',
                        driver: 'Paul Obame',
                        location: 'Downtown',
                        passengers: 25,
                        capacity: 35,
                        battery: 75,
                        status: 'ACTIVE',
                      },
                    ].map((bus) => (
                      <div key={bus.id} className="p-6 bg-gray-50 rounded-lg">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="bg-primary-500 p-3 rounded-lg">
                              <Bus className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <p className="font-bold text-lg text-gray-900">{bus.id}</p>
                              <p className="text-sm text-gray-600">{bus.route}</p>
                              <p className="text-xs text-gray-500">Driver: {bus.driver}</p>
                            </div>
                          </div>
                          <span className="badge-success">{bus.status}</span>
                        </div>
                        
                        {/* Informations du bus */}
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          {/* Current Location */}
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Current Location</p>
                            <p className="text-sm font-medium text-gray-900 flex items-center">
                              <Navigation className="h-4 w-4 mr-1 text-primary-500" />
                              {bus.location}
                            </p>
                          </div>
                          
                          {/* Passengers */}
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Passengers</p>
                            <div className="flex items-center space-x-2">
                              <Users className="h-4 w-4 text-success-500" />
                              <span className="text-sm font-medium text-gray-900">
                                {bus.passengers}/{bus.capacity}
                              </span>
                              {/* Barre de progression */}
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-success-500 h-2 rounded-full"
                                  style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Indicateurs de statut */}
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                          {/* Camera Status */}
                          <div className="flex items-center space-x-2">
                            <Camera className="h-4 w-4 text-success-500" />
                            <span className="text-xs text-success-600 font-medium">online</span>
                          </div>
                          
                          {/* Wifi Status */}
                          <div className="flex items-center space-x-2">
                            <Wifi className="h-4 w-4 text-success-500" />
                            <span className="text-xs text-success-600 font-medium">connected</span>
                          </div>
                          
                          {/* RFID Status */}
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-success-500" />
                            <span className="text-xs text-success-600 font-medium">working</span>
                          </div>
                          
                          {/* Battery Level */}
                          <div className="flex items-center space-x-2">
                            <Battery className="h-4 w-4 text-success-500" />
                            <span className="text-xs text-gray-600">{bus.battery}%</span>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-success-500 h-2 rounded-full"
                                style={{ width: `${bus.battery}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Colonne droite - Recent Events */}
              <div className="lg:col-span-1">
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-primary-500" />
                    Recent Events
                  </h3>
                  <p className="text-sm text-gray-500 mb-6">Live passenger activity feed</p>
                  
                  {/* Liste des événements */}
                  <div className="space-y-4 max-h-[600px] overflow-y-auto scrollbar-hide">
                    {recentEvents.map((event, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-start space-x-3">
                          {/* Icône selon le type d'événement */}
                          <div
                            className={`p-2 rounded-lg ${
                              event.type === 'boarded'
                                ? 'bg-success-100'
                                : event.type === 'fraud'
                                ? 'bg-danger-100'
                                : event.type === 'free_rider'
                                ? 'bg-warning-100'
                                : 'bg-primary-100'
                            }`}
                          >
                            {event.type === 'boarded' ? (
                              <Users className="h-4 w-4 text-success-600" />
                            ) : event.type === 'fraud' ? (
                              <AlertTriangle className="h-4 w-4 text-danger-600" />
                            ) : event.type === 'free_rider' ? (
                              <AlertTriangle className="h-4 w-4 text-warning-600" />
                            ) : (
                              <Users className="h-4 w-4 text-primary-600" />
                            )}
                          </div>
                          
                          {/* Détails de l'événement */}
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-900">
                              {event.type === 'boarded'
                                ? 'Passenger Boarded'
                                : event.type === 'fraud'
                                ? 'Fraud Detected'
                                : event.type === 'free_rider'
                                ? 'Free Rider'
                                : 'Passenger Exited'}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                              {event.busNumber} • {event.location}
                            </p>
                            {event.cardNumber && (
                              <p className="text-xs text-gray-500 mt-1">
                                Card: {event.cardNumber}
                              </p>
                            )}
                            {event.fare && (
                              <p className="text-xs text-success-600 mt-1 font-medium">
                                {event.fare} XAF
                              </p>
                            )}
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(event.timestamp).toLocaleTimeString('fr-FR')}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {event.confidence}% confidence
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Route Analytics
            ============================================ */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            {routeAnalytics.map((route, index) => (
              <div key={index} className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{route.route}</h3>
                  <span className="badge-info">{route.avgOccupancy}% Avg Occupancy</span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {/* Total Passengers */}
                  <div>
                    <p className="text-sm text-gray-600">Total Passengers</p>
                    <p className="text-2xl font-bold text-primary-500 mt-1">
                      {route.totalPassengers.toLocaleString()}
                    </p>
                  </div>
                  
                  {/* Revenue */}
                  <div>
                    <p className="text-sm text-gray-600">Revenue</p>
                    <p className="text-2xl font-bold text-success-500 mt-1">
                      {route.revenue.toLocaleString()} XAF
                    </p>
                  </div>
                  
                  {/* Fraud Incidents */}
                  <div>
                    <p className="text-sm text-gray-600">Fraud Incidents</p>
                    <p className="text-2xl font-bold text-danger-500 mt-1">
                      {route.fraudIncidents}
                    </p>
                  </div>
                  
                  {/* Free Riders */}
                  <div>
                    <p className="text-sm text-gray-600">Free Riders</p>
                    <p className="text-2xl font-bold text-warning-500 mt-1">
                      {route.freeRiders}
                    </p>
                  </div>
                </div>
                
                {/* Peak Hours */}
                {route.route === 'Libreville - Port-Gentil' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">Peak Hours</p>
                    <div className="flex space-x-4">
                      <span className="badge-info">07:00-09:00</span>
                      <span className="badge-info">17:00-19:00</span>
                    </div>
                  </div>
                )}
                
                {route.route === 'Libreville - Franceville' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">Peak Hours</p>
                    <div className="flex space-x-4">
                      <span className="badge-info">06:30-08:30</span>
                      <span className="badge-info">16:30-18:30</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ============================================
            Onglet Event History
            ============================================ */}
        {activeTab === 'history' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Event History</h2>
              <p className="text-sm text-gray-500 mb-6">
                Complete log of all passenger events and system alerts
              </p>
              
              {/* Liste complète des événements */}
              <div className="space-y-4">
                {recentEvents.map((event, index) => (
                  <div key={index} className="p-6 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* Icône selon le type */}
                        <div
                          className={`p-3 rounded-lg ${
                            event.type === 'boarded'
                              ? 'bg-success-100'
                              : event.type === 'fraud'
                              ? 'bg-danger-100'
                              : event.type === 'free_rider'
                              ? 'bg-warning-100'
                              : 'bg-primary-100'
                          }`}
                        >
                          {event.type === 'boarded' ? (
                            <Users className="h-5 w-5 text-success-600" />
                          ) : event.type === 'fraud' ? (
                            <AlertTriangle className="h-5 w-5 text-danger-600" />
                          ) : event.type === 'free_rider' ? (
                            <AlertTriangle className="h-5 w-5 text-warning-600" />
                          ) : (
                            <Users className="h-5 w-5 text-primary-600" />
                          )}
                        </div>
                        
                        {/* Détails */}
                        <div>
                          <p className="font-semibold text-gray-900">
                            {event.type === 'boarded'
                              ? 'Passenger Boarded'
                              : event.type === 'fraud'
                              ? 'Fraud Detected'
                              : event.type === 'free_rider'
                              ? 'Free Rider'
                              : 'Passenger Exited'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {event.busNumber} • {event.location}
                          </p>
                          {event.cardNumber && (
                            <p className="text-xs text-gray-500">Card: {event.cardNumber}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(event.timestamp).toLocaleDateString('fr-FR')} {new Date(event.timestamp).toLocaleTimeString('fr-FR')}
                        </p>
                        {event.fare && (
                          <p className="text-sm text-success-600 font-medium">{event.fare} XAF</p>
                        )}
                        <p className="text-xs text-gray-500">{event.confidence}% confidence</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            Onglet Fleet Management
            ============================================ */}
        {activeTab === 'fleet' && (
          <div className="space-y-6 animate-fade-in">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Fleet Management</h2>
              <p className="text-sm text-gray-500 mb-6">
                Manage bus fleet and vehicle information
              </p>
              <p className="text-center text-gray-500 py-12">
                Fleet management interface - Coming soon
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// Export du composant
export default BusSurveillance
