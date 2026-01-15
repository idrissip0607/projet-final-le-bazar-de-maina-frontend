/**
 * Configuration Firebase pour l'authentification côté client
 * 
 * Ce fichier initialise Firebase avec les credentials du projet
 * et exporte les services nécessaires (auth)
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

// Configuration Firebase depuis les variables d'environnement
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_apiKey,
  authDomain: process.env.NEXT_PUBLIC_authDomain,
  projectId: process.env.NEXT_PUBLIC_projectId,
  storageBucket: process.env.NEXT_PUBLIC_storageBucket,
  messagingSenderId: process.env.NEXT_PUBLIC_messagingSenderId,
  appId: process.env.NEXT_PUBLIC_appId,
};

// Initialiser Firebase (éviter la double initialisation)
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0]!;
}

// Exporter le service d'authentification
export const auth: Auth = getAuth(app);

// Exporter l'app Firebase pour usage futur si nécessaire
export default app;
