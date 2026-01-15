'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Loader2, Package, MapPin, Truck, CheckCircle, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';

function TrackingPageContent() {
  const searchParams = useSearchParams();
  const orderNumberParam = searchParams.get('orderNumber');
  const phoneNumberParam = searchParams.get('phoneNumber');

  // États du formulaire
  const [orderNumber, setOrderNumber] = useState(orderNumberParam || '');
  const [phoneNumber, setPhoneNumber] = useState(phoneNumberParam || '');
  
  // États de la requête
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<any | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber || !phoneNumber) return;

    setLoading(true);
    setError(null);
    setTrackingData(null);

    try {
      // Appel API avec le numéro de téléphone en query param
      const response = await api.get(`/orders/track/${orderNumber}?phoneNumber=${phoneNumber}`);
      
      if (response.data.success) {
        if (response.data.type === 'restricted') {
          // Cas où le téléphone ne correspond pas (ou autre restriction)
          setError(response.data.message || "Accès restreint. Vérifiez vos informations.");
        } else {
          setTrackingData(response.data.data);
        }
      }
    } catch (err: any) {
      console.error('Erreur tracking:', err);
      setError(err.response?.data?.message || 'Commande introuvable ou erreur serveur.');
    } finally {
      setLoading(false);
    }
  };

  // Helper pour l'affichage des étapes
  const getStepIcon = (status: string) => {
    switch (status) {
      case 'en_attente': return <Package className="h-6 w-6" />;
      case 'confirmee': return <CheckCircle className="h-6 w-6" />;
      case 'en_preparation': return <Package className="h-6 w-6" />;
      case 'en_livraison': return <Truck className="h-6 w-6" />;
      case 'livree': return <MapPin className="h-6 w-6" />;
      case 'annulee': return <AlertCircle className="h-6 w-6" />;
      default: return <Package className="h-6 w-6" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-2xl px-4">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Suivi de Commande</h1>
          <p className="mt-2 text-gray-600">
            Entrez votre numéro de commande et le numéro de téléphone utilisé pour voir l'avancement.
          </p>
        </div>

        {/* Formulaire de recherche */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Numéro de commande</label>
                <Input
                  placeholder="Ex: ORD-2023..."
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Téléphone (Client)</label>
                <Input
                  placeholder="Ex: 0102030405"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700"
              disabled={loading || !orderNumber || !phoneNumber}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Recherche...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Suivre ma commande
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-center text-red-600">
            {error}
          </div>
        )}

        {/* Résultats du suivi */}
        {trackingData && (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4">
            
            {/* Header Résultat */}
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Commande {trackingData.orderNumber}</h2>
                  <p className="text-sm text-gray-500">
                    Client : {trackingData.clientInfo?.name}
                  </p>
                </div>
                <div className="rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-800 capitalize">
                  {trackingData.status.replace('_', ' ')}
                </div>
              </div>
            </div>

            {/* Timeline Verticale */}
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-6 text-lg font-medium text-gray-900">Historique</h3>
              <div className="relative space-y-8 pl-8 before:absolute before:left-[19px] before:top-2 before:h-[calc(100%-16px)] before:w-0.5 before:bg-gray-200">
                {trackingData.tracking && trackingData.tracking.slice().reverse().map((step: any, index: number) => (
                  <div key={index} className="relative">
                    {/* Point sur la ligne */}
                    <div className={`absolute -left-[41px] flex h-10 w-10 items-center justify-center rounded-full border-4 border-white ${index === 0 ? 'bg-amber-600 text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}>
                      {getStepIcon(step.status)}
                    </div>
                    
                    {/* Contenu */}
                    <div className={`rounded-lg p-3 ${index === 0 ? 'bg-amber-50 ring-1 ring-amber-100' : ''}`}>
                      <p className="font-bold text-gray-900 capitalize">{step.status.replace('_', ' ')}</p>
                      <p className="text-gray-600">{step.message}</p>
                      <p className="mt-1 text-xs text-gray-400">{formatDate(step.timestamp)}</p>
                      {step.location && (
                         <div className="mt-1 flex items-center gap-1 text-xs text-amber-600">
                           <MapPin className="h-3 w-3" />
                           {step.location}
                         </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-amber-600" /></div>}>
      <TrackingPageContent />
    </Suspense>
  );
}
