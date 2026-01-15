/**
 * Page Checkout (/checkout)
 * Formulaire de commande final : infos client, adresse, paiement
 * Fonctionne pour les utilisateurs connectés ET les invités
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '@/lib/axios';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth(); // Récupérer l'utilisateur pour vérifier s'il est connecté
  
  // États pour le formulaire
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // NOUVEAU : États pour l'alerte invité
  const [showGuestWarning, setShowGuestWarning] = useState(false);
  const [hasDismissedWarning, setHasDismissedWarning] = useState(false);

  // Informations client
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phoneNumber: '',
    email: '',
  });
  
  // Adresse de livraison
  const [deliveryAddress, setDeliveryAddress] = useState({
    commune: '',
    ville: '',
    quartier: '',
    country: "Côte d'Ivoire",
  });
  
  // Mode de paiement
  const [paymentMethod, setPaymentMethod] = useState<'especes' | 'wave' | 'mobile_money'>('especes');
  
  // Détails pour la monnaie (si espèces)
  const [changeDetails, setChangeDetails] = useState({
    needChange: false,
    amount: '',
  });
  
  // Notes optionnelles
  const [notes, setNotes] = useState('');

  // Frais de livraison (statique pour l'instant)
  const deliveryFee = 1500; // 1500 FCFA
  const total = cartTotal + deliveryFee;

  // État de succès
  const [isSuccess, setIsSuccess] = useState(false);

  // Rediriger si le panier est vide (UNIQUEMENT si on n'a pas fini une commande avec succès)
  useEffect(() => {
    if (cart.length === 0 && !isSuccess) {
      router.push('/cart');
    }
  }, [cart, router, isSuccess]);

  /**
   * Soumettre la commande
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Validation côté client 
      if (!customerInfo.name || !customerInfo.phoneNumber) {
        throw new Error('Veuillez remplir tous les champs obligatoires');
      }
      if (!deliveryAddress.commune || !deliveryAddress.ville || !deliveryAddress.quartier) {
        throw new Error('Veuillez renseigner votre adresse complète');
      }

      // 2. LOGIQUE NOUVELLE : Alerte pour les invités
      // Si l'utilisateur n'est pas connecté et n'a pas encore validé l'avertissement
      if (!user && !hasDismissedWarning) {
        setShowGuestWarning(true);
        setLoading(false);
        return; // On arrête la soumission ici pour afficher l'alerte
      }

      // 3. Préparer les données de commande
      const orderData = {
        // Transformer le panier en format attendu par le backend
        items: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        clientInfo: customerInfo,
        deliveryAddress,
        paymentMethod,
        paymentDetails: paymentMethod === 'especes' && changeDetails.needChange ? {
          changeAmount: Number(changeDetails.amount),
        } : undefined,
        notes: notes || undefined,
      };

      // Envoyer au backend
      const response = await api.post('/orders', orderData);

      if (response.data.success) {
        // Marquer comme succès pour bloquer la redirection "panier vide"
        setIsSuccess(true);
        
        // Notification de succès
        toast.success('Commande validée avec succès ! 🎉');
        
        // Vider le panier
        clearCart();
        
        // Rediriger vers une page de confirmation avec le numéro de commande
        const orderNumber = response.data.data.orderNumber;
        router.push(`/order-confirmation?orderNumber=${orderNumber}`);
      }
    } catch (err: any) {
      console.error('Erreur lors de la commande:', err);
      const errorMessage = err.message || 'Une erreur est survenue lors de la commande';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Si le panier est vide, ne rien afficher (redirection en cours)
  if (cart.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        
        {/* Bouton retour */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="pl-0 hover:bg-transparent hover:text-amber-600">
            <Link href="/cart" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Retour au panier
            </Link>
          </Button>
        </div>

        <h1 className="mb-8 text-3xl font-bold text-gray-900">Finaliser ma commande</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-8 lg:grid-cols-12">
            
            {/* Formulaire (8 cols) */}
            <div className="space-y-8 lg:col-span-8">
              
              {/* 1. Informations Client */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-gray-900">Informations de contact</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
                      Nom complet <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="name"
                      type="text"
                      required
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                      placeholder="Ex: Kouassi Jean"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-2 block text-sm font-medium text-gray-700">
                      Numéro de téléphone <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      value={customerInfo.phoneNumber}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, phoneNumber: e.target.value })}
                      placeholder="Ex: +225 07 12 34 56 78"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-700">
                      Email (Optionnel pour suivi)
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                      placeholder="Ex: email@exemple.com"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Adresse de Livraison */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-gray-900">Adresse de livraison</h2>
                <div className="grid gap-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ville" className="mb-2 block text-sm font-medium text-gray-700">
                        Ville <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="ville"
                        type="text"
                        required
                        value={deliveryAddress.ville}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, ville: e.target.value })}
                        placeholder="Ex: Abidjan"
                      />
                    </div>
                    <div>
                      <label htmlFor="commune" className="mb-2 block text-sm font-medium text-gray-700">
                        Commune <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="commune"
                        type="text"
                        required
                        value={deliveryAddress.commune}
                        onChange={(e) => setDeliveryAddress({ ...deliveryAddress, commune: e.target.value })}
                        placeholder="Ex: Cocody"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="quartier" className="mb-2 block text-sm font-medium text-gray-700">
                      Quartier / Détails <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="quartier"
                      type="text"
                      required
                      value={deliveryAddress.quartier}
                      onChange={(e) => setDeliveryAddress({ ...deliveryAddress, quartier: e.target.value })}
                      placeholder="Ex: Riviera Palmeraie, près de la pharmacie"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Mode de Paiement */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-gray-900">Mode de paiement (À la livraison)</h2>
                <div className="space-y-3">
                  
                  {/* Espèces */}
                  <label className="block rounded-lg border p-4 transition-colors hover:bg-gray-50 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50">
                    <div className="flex cursor-pointer items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value="especes"
                        checked={paymentMethod === 'especes'}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">💵 Espèces</p>
                        <p className="text-sm text-gray-500">Paiement cash à la livraison</p>
                      </div>
                    </div>

                    {/* Options additionnelles pour Espèces */}
                    {paymentMethod === 'especes' && (
                      <div className="mt-4 border-t pt-4">
                        <p className="mb-2 text-sm font-medium text-gray-700">Avez-vous le compte exact ?</p>
                        <div className="space-y-2">
                           <label className="flex items-center gap-2">
                             <input 
                               type="radio" 
                               name="change" 
                               checked={!changeDetails.needChange} 
                               onChange={() => setChangeDetails({ needChange: false, amount: '' })}
                               className="text-amber-600 focus:ring-amber-500"
                             />
                             <span className="text-sm text-gray-700">Oui, j'ai le montant exact ({formatPrice(total)})</span>
                           </label>
                           <label className="flex items-center gap-2">
                             <input 
                               type="radio" 
                               name="change" 
                               checked={changeDetails.needChange} 
                               onChange={() => setChangeDetails({ ...changeDetails, needChange: true })}
                               className="text-amber-600 focus:ring-amber-500"
                             />
                             <span className="text-sm text-gray-700">Non, j'aurai besoin de monnaie</span>
                           </label>
                        </div>
                        
                        {changeDetails.needChange && (
                          <div className="mt-2">
                            <label className="mb-1 block text-xs text-gray-500">Montant du billet que vous avez :</label>
                            <Input 
                              type="number" 
                              placeholder="Ex: 5000, 10000" 
                              value={changeDetails.amount}
                              onChange={(e) => setChangeDetails({ ...changeDetails, amount: e.target.value })}
                              className="h-9 max-w-[200px]"
                            />
                            <p className="mt-1 text-xs text-amber-600">Le livreur prévoira la monnaie.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </label>

                  {/* Wave */}
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-gray-50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                    <input
                      type="radio"
                      name="payment"
                      value="wave"
                      checked={paymentMethod === 'wave'}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Wave</p>
                      <p className="text-sm text-gray-500">Transfert Wave à la livraison</p>
                    </div>
                  </label>

                  {/* Mobile Money */}
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-gray-50 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50">
                    <input
                      type="radio"
                      name="payment"
                      value="mobile_money"
                      checked={paymentMethod === 'mobile_money'}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">📱 Mobile Money (Autre)</p>
                      <p className="text-sm text-gray-500">Orange Money, MTN, Moov</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* 4. Notes (Optionnel) */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-gray-900">Notes (Optionnel)</h2>
                <textarea
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-amber-500 focus:outline-none"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Instructions spéciales pour la livraison..."
                />
              </div>

            </div>

            {/* Résumé Commande (4 cols) */}
            <div className="lg:col-span-4">
              <div className="sticky top-8 rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-medium text-gray-900">Récapitulatif</h2>
                
                {/* Liste des produits */}
                <ul className="mb-4 space-y-3 border-b pb-4">
                  {cart.map((item) => (
                    <li key={item.product._id} className="flex gap-3">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded border">
                        <Image
                          src={item.product.images[0] || '/placeholder.png'}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 text-sm">
                        <p className="font-medium text-gray-900">{item.product.name}</p>
                        <p className="text-gray-500">Qté: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>

                {/* Calculs */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sous-total</span>
                    <span className="font-medium text-gray-900">{formatPrice(cartTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Livraison</span>
                    <span className="font-medium text-gray-900">{formatPrice(deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-amber-600">{formatPrice(total)}</span>
                  </div>
                </div>

                {/* Message d'erreur */}
                {error && (
                  <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* NOUVEAU : Alerte de suivi pour les invités */}
                {showGuestWarning && !user && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm animate-in fade-in slide-in-from-top-2">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5 rounded-full bg-amber-100 p-1">
                          <svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="text-sm text-amber-800 leading-relaxed">
                          Attention : En tant qu'invité, vous ne pourrez pas suivre votre colis depuis votre profil.
                        </p>
                      </div>
                      
                      <div className="grid gap-2">
                        <Button 
                          type="button" 
                          variant="outline" 
                          className="w-full border-amber-200 bg-white hover:bg-amber-100 text-amber-700 h-9 text-xs"
                          asChild
                        >
                          <Link href={`/login?redirect=/checkout`}>
                            Se connecter pour le suivi
                          </Link>
                        </Button>
                        <Button 
                          type="button"
                          variant="ghost" 
                          className="w-full text-amber-600 hover:bg-amber-100 hover:text-amber-700 h-9 text-xs"
                          onClick={() => {
                            setHasDismissedWarning(true);
                            setShowGuestWarning(false);
                            // On relance la soumission indirectement via un clic simulé ou en attendant l'action utilisateur
                          }}
                        >
                          Continuer sans compte
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bouton Commander */}
                <Button
                  type="submit"
                  size="lg"
                  className="mt-6 w-full bg-amber-600 hover:bg-amber-700"
                  disabled={loading || (showGuestWarning && !hasDismissedWarning)}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Traitement...
                    </>
                  ) : (
                    'Valider ma commande'
                  )}
                </Button>

                <p className="mt-4 text-center text-xs text-gray-500">
                  En validant, vous acceptez nos conditions générales de vente
                </p>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
