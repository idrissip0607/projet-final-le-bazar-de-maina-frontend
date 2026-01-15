/**
 * Hook personnalisé pour gérer l'authentification Firebase
 * 
 * Fonctionnalités :
 * - Connexion avec email/password
 * - Connexion avec Google
 * - Inscription
 * - Déconnexion
 * - Gestion de l'état utilisateur
 */

'use client';

import { useState, useEffect } from 'react';
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import axios from '@/lib/axios';

interface AuthError {
  code: string;
  message: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<'client' | 'admin' | null>(null);
  const [mongoId, setMongoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  /**
   * Récupérer le rôle et l'ID Mongo de l'utilisateur depuis le backend
   */
  const fetchUserRole = async () => {
    try {
      const response = await axios.get('/users/profile');
      if (response.data.success && response.data.data) {
        setUserRole(response.data.data.role);
        setMongoId(response.data.data._id);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error);
      setUserRole('client'); // Par défaut client en cas d'erreur
    }
  };

  // Écouter les changements d'état d'authentification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      // Si l'utilisateur est connecté, envoyer le token au backend pour créer une session
      if (firebaseUser) {
        try {
          const idToken = await firebaseUser.getIdToken();
          await axios.post('/auth/session', { idToken });
          
          // Récupérer le rôle de l'utilisateur
          await fetchUserRole();
        } catch (err) {
          console.error('Erreur lors de la création de la session:', err);
        }
      } else {
        // Utilisateur déconnecté, réinitialiser
        setUserRole(null);
        setMongoId(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Connexion avec email/password
  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Inscription
  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      setError(null);
      setLoading(true);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Mettre à jour le profil avec le nom
      await updateProfile(result.user, { displayName });
      
      // Envoyer l'email de vérification
      await result.user.reload();
      if (!result.user.emailVerified) {
        const { sendEmailVerification } = await import('firebase/auth');
        await sendEmailVerification(result.user);
      }
      
      return result.user;
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Connexion avec Google
  const signInWithGoogle = async () => {
    try {
      setError(null);
      setLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Déconnexion
  const signOut = async () => {
    try {
      setError(null);
      // Supprimer la session côté backend
      await axios.post('/auth/logout');
      // Déconnexion Firebase
      await firebaseSignOut(auth);
      router.push('/');
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    }
  };

  // Renvoyer l'email de vérification
  const resendVerificationEmail = async () => {
    try {
      setError(null);
      if (!user) {
        throw new Error('Aucun utilisateur connecté');
      }
      
      const { sendEmailVerification } = await import('firebase/auth');
      await sendEmailVerification(user);
      return true;
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    }
  };

  // Réinitialiser le mot de passe
  const resetPassword = async (email: string) => {
    try {
      setError(null);
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError.code));
      throw err;
    }
  };

  return {
    user,
    loading,
    error,
    userRole,
    mongoId,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resendVerificationEmail,
    resetPassword,
  };
}

// Fonction utilitaire pour traduire les codes d'erreur Firebase
function getErrorMessage(code: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Cet email est déjà utilisé';
    case 'auth/invalid-email':
      return 'Email invalide';
    case 'auth/operation-not-allowed':
      return 'Opération non autorisée';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères';
    case 'auth/user-disabled':
      return 'Ce compte a été désactivé';
    case 'auth/user-not-found':
      return 'Aucun compte trouvé avec cet email';
    case 'auth/wrong-password':
      return 'Mot de passe incorrect';
    case 'auth/popup-closed-by-user':
      return 'Connexion annulée';
    default:
      return 'Une erreur est survenue. Veuillez réessayer.';
  }
}
