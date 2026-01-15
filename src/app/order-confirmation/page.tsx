/**
 * Page de Confirmation de Commande
 * Affichée après qu'une commande a été passée avec succès
 */

'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle, Package, Loader2, UserCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber');
  const { user } = useAuth(); // Récupérer l'état de connexion

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md text-center">
        
        {/* Icône de succès */}
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
        </div>

        {/* Message de confirmation */}
        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          Commande confirmée !
        </h1>
        
        <p className="mb-2 text-gray-600">
          Merci pour votre commande. Nous avons bien reçu votre demande.
        </p>

        {/* Numéro de commande */}
        {orderNumber && (
          <div className="my-6 rounded-lg bg-amber-50 p-4">
            <p className="text-sm text-gray-600">Numéro de commande</p>
            <p className="text-2xl font-bold text-amber-600">{orderNumber}</p>
          </div>
        )}

        {/* Informations */}
        <div className="mb-8 rounded-lg border bg-white p-6 text-left">
          <div className="mb-4 flex items-start gap-3">
            <Package className="mt-1 h-5 w-5 flex-shrink-0 text-amber-600" />
            <div>
              <h3 className="font-medium text-gray-900">Prochaines étapes</h3>
              <p className="mt-1 text-sm text-gray-600">
                Nous allons préparer votre commande et vous contacter pour confirmer la livraison.
              </p>
            </div>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600">
            <p>✅ Commande reçue</p>
            <p>📦 Préparation en cours</p>
            <p>🚚 Livraison sous 24-48h</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {/* LOGIQUE : N'afficher le bouton de suivi que si l'utilisateur est connecté */}
          {user ? (
            <Button asChild className="bg-amber-600 hover:bg-amber-700">
               <Link href={`/profile`}>
                 Suivre ma commande
               </Link>
            </Button>
          ) : (
            // Pour les invités, on propose de créer un compte ou on explique pourquoi ils ne peuvent pas suivre
            <div className="flex flex-col items-center gap-2">
              <Button asChild variant="outline" className="border-amber-600 text-amber-600 hover:bg-amber-50">
                <Link href="/register" className="flex items-center gap-2">
                  <UserCircle className="h-4 w-4" />
                  Créer un compte pour mes futurs achats
                </Link>
              </Button>
              <p className="text-[10px] text-gray-400">Suivi non disponible sans compte</p>
            </div>
          )}
          
          <Button asChild variant="secondary" className="bg-gray-100 hover:bg-gray-200 text-gray-800">
            <Link href="/products">Continuer mes achats</Link>
          </Button>
        </div>

        {/* Note */}
        <p className="mt-8 text-xs text-gray-500">
          Un récapitulatif de votre commande vous sera envoyé par SMS si vous avez fourni votre numéro.
        </p>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense 
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
