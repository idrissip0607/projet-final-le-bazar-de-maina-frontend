/**
 * Page de connexion
 * Permet la connexion via email/password ou Google
 */

'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResendVerification, setShowResendVerification] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const { signIn, signInWithGoogle, error, resendVerificationEmail, resetPassword } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setShowResendVerification(false);
    setResendSuccess(false);

    try {
      const user = await signIn(email, password);
      
      // Vérifier si l'email est vérifié
      if (!user.emailVerified) {
        setShowResendVerification(true);
        toast.warning('Veuillez vérifier votre email avant de vous connecter.');
        setIsLoading(false);
        return;
      }
      
      toast.success('Bon retour parmi nous ! 👋');
      router.push('/'); // Redirection vers l'accueil
    } catch (err: any) {
      console.error('Erreur de connexion:', err);
      toast.error(err.message || 'Échec de la connexion. Vérifiez vos identifiants.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setIsLoading(true);
    try {
      await resendVerificationEmail();
      setResendSuccess(true);
      toast.success('L\'email de vérification a été renvoyé.');
    } catch (err: any) {
      console.error('Erreur lors de l\'envoi:', err);
      toast.error('Impossible de renvoyer l\'email. Réessayez plus tard.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Connexion Google réussie !');
      router.push('/');
    } catch (err: any) {
      console.error('Erreur de connexion Google:', err);
      toast.error('Échec de la connexion Google.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResetSuccess(false);
    try {
      await resetPassword(resetEmail);
      setResetSuccess(true);
      toast.success('Email de réinitialisation envoyé !');
    } catch (err: any) {
      console.error('Erreur réinitialisation:', err);
      toast.error('Erreur lors de l\'envoi de l\'email de réinitialisation.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-8 shadow-2xl">
      {/* Logo / Titre */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-heading font-bold text-gradient mb-2">
          Le Bazar de Maina
        </h1>
        <p className="text-muted-foreground">
          Connectez-vous à votre compte
        </p>
      </div>

      {/* Formulaire */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="email"
            type="email"
            placeholder="votre@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        {/* Mot de passe */}
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Mot de passe
          </label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Lien mot de passe oublié */}
        <div className="text-right">
          <button
            type="button"
            onClick={() => {
              setShowForgotPassword(true);
              setResetEmail(email);
            }}
            className="text-sm text-primary hover:underline"
          >
            Mot de passe oublié ?
          </button>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}

        {/* Message de vérification email */}
        {showResendVerification && (
          <div className="bg-secondary/10 text-secondary-foreground border border-secondary/20 p-4 rounded-md">
            <h3 className="font-semibold mb-2">⚠️ Email non vérifié</h3>
            <p className="text-sm mb-3">
              Vous devez vérifier votre email avant de vous connecter.
              Veuillez consulter votre boîte mail.
            </p>
            {resendSuccess ? (
              <p className="text-accent text-sm font-medium">
                ✅ Email de vérification renvoyé avec succès !
              </p>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendVerification}
                disabled={isLoading}
              >
                Renvoyer l'email de vérification
              </Button>
            )}
          </div>
        )}

        {/* Bouton de connexion */}
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? 'Connexion...' : 'Se connecter'}
        </Button>
      </form>

      {/* Séparateur */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Ou continuer avec
          </span>
        </div>
      </div>

      {/* Connexion Google */}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Google
      </Button>

      {/* Lien vers inscription */}
      <p className="text-center text-sm text-muted-foreground mt-6">
        Pas encore de compte ?{' '}
        <Link href="/signup" className="text-primary hover:underline font-medium">
          Créer un compte
        </Link>
      </p>

      {/* Modal Mot de passe oublié */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">Réinitialiser le mot de passe</h2>
            
            {resetSuccess ? (
              <div className="bg-accent/10 text-accent border border-accent/20 p-4 rounded-md mb-4">
                <p className="text-sm">
                  ✅ Un email de réinitialisation a été envoyé à <strong>{resetEmail}</strong>.
                  <br />
                  Vérifiez votre boîte mail et suivez les instructions.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                </p>
                
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="resetEmail" className="text-sm font-medium">
                      Email
                    </label>
                    <Input
                      id="resetEmail"
                      type="email"
                      placeholder="votre@email.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>

                  {error && (
                    <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowForgotPassword(false);
                        setResetSuccess(false);
                      }}
                      className="flex-1"
                      disabled={isLoading}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Envoi...' : 'Envoyer'}
                    </Button>
                  </div>
                </form>
              </>
            )}

            {resetSuccess && (
              <Button
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSuccess(false);
                }}
                className="w-full mt-4"
              >
                Fermer
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
