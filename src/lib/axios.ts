/**
 * Configuration Axios pour le Frontend
 * Gère les appels API vers le backend :
 * 1. Base URL automatique
 * 2. Injection automatique du token Firebase (si connecté)
 * 3. Gestion centralisée des erreurs
 */

import axios from 'axios';
import { getAuth } from 'firebase/auth'; // On importe auth direct du SDK client
import firebaseApp from './firebase'; // Import de l'app initialisée (export default)

// Créer une instance axios
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  async (config) => {
    try {
      // Récupérer l'utilisateur connecté via Firebase Auth
      const auth = getAuth(firebaseApp);
      const user = auth.currentUser;

      // Si un utilisateur est connecté, on ajoute son token
      if (user) {
        // forceRefresh = false (on utilise le token en cache s'il est valide)
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout du token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses et erreurs
api.interceptors.response.use(
  (response) => response, // Si tout va bien, on renvoie la réponse
  (error) => {
    // Si erreur 401 (Non autorisé/Token expiré), on pourrait rediriger vers login
    // Pour l'instant on renvoie juste l'erreur formatée
    if (error.response) {
      // L'erreur vient du backend (ex: { success: false, message: 'Stock insuffisant' })
      const message = error.response.data?.message || 'Une erreur est survenue';
      // On attache le message propre à l'erreur pour l'afficher facilement
      error.message = message;
    } else if (error.request) {
      // Le backend ne répond pas
      error.message = 'Impossible de contacter le serveur via ' + (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api');
    }
    
    return Promise.reject(error);
  }
);

export default api;
