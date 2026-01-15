'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/axios';
import { useAuth } from '@/hooks/useAuth';
import TrackingTimeline from '@/components/orders/TrackingTimeline';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Package, 
  ArrowLeft, 
  UserPlus, 
  MapPin, 
  Calendar, 
  Info, 
  Loader2,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TrackingData {
  status: string;
  orderNumber: string;
  createdAt?: string;
  tracking?: any[];
  clientInfo?: { name: string };
}

export default function TrackOrderPage() {
  const params = useParams();
  const orderNumber = params.number as string;
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TrackingData | null>(null);
  const [viewType, setViewType] = useState<'full' | 'restricted' | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * RÉCUPÉRATION DU SUIVI
   * Cette fonction appelle l'API pour obtenir les données.
   * La puissance ici est que le backend renverra un type 'full' ou 'restricted'
   * selon l'authentification du client.
   */
  useEffect(() => {
    const fetchTracking = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/orders/track/${orderNumber}`);
        if (response.data.success) {
          setData(response.data.data);
          setViewType(response.data.type);
        }
      } catch (err: any) {
        console.error('Erreur tracking:', err);
        setError(err.response?.data?.message || 'Impossible de trouver cette commande.');
      } finally {
        setLoading(false);
      }
    };

    if (orderNumber) {
      fetchTracking();
    }
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-amber-600" />
        <p className="text-gray-500 font-medium">Récupération des informations de livraison...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl text-center">
        <div className="bg-red-50 rounded-2xl p-8 border border-red-100">
          <Info className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Oups ! Commande introuvable</h1>
          <p className="text-gray-600 mb-8">{error || 'Le numéro de commande semble incorrect.'}</p>
          <Button asChild className="bg-amber-600 hover:bg-amber-700">
            <Link href="/">Retourner à l'accueil</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        
        {/* Navigation */}
        <Link 
          href={user ? "/profile" : "/"} 
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-amber-600 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {user ? "Mes commandes" : "Retour à l'accueil"}
        </Link>

        {/* Header Commande */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="bg-amber-100 p-3 rounded-xl">
                <Package className="h-8 w-8 text-amber-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">
                  Suivi de Commande
                </h1>
                <p className="text-gray-500 font-medium">{data.orderNumber}</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex flex-col">
                <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Statut Actuel</span>
                <span className="inline-flex items-center px-3 py-1 mt-1 rounded-full text-sm font-bold bg-amber-100 text-amber-700 uppercase">
                  {data.status.replace('_', ' ')}
                </span>
              </div>
              {data.createdAt && (
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Date de commande</span>
                  <span className="text-gray-900 font-semibold mt-1">
                    {format(new Date(data.createdAt), 'dd MMMM yyyy', { locale: fr })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Barre de Progression (Phase 9) */}
          <div className="relative">
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-600 transition-all duration-1000 ease-out rounded-full"
                style={{ 
                  width: data.status === 'en_attente' ? '15%' :
                         data.status === 'confirmee' ? '35%' :
                         data.status === 'en_preparation' ? '55%' :
                         data.status === 'en_livraison' ? '80%' :
                         data.status === 'livree' ? '100%' : '0%'
                }}
              ></div>
            </div>
            <div className="flex justify-between mt-4">
              {['Reçue', 'Confirmée', 'Préparation', 'En route', 'Livrée'].map((label, idx) => {
                const stepStatus = ['en_attente', 'confirmee', 'en_preparation', 'en_livraison', 'livree'];
                const currentIdx = stepStatus.indexOf(data.status);
                const isActive = idx <= currentIdx;
                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div className={cn(
                      "w-3 h-3 rounded-full mb-2 transition-colors",
                      isActive ? "bg-amber-600" : "bg-gray-200"
                    )}></div>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-tighter",
                      isActive ? "text-amber-700" : "text-gray-400"
                    )}>{label}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Contenu Principal */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Timeline (Colonnes 1 & 2) */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-amber-600" />
              Étapes de livraison
            </h2>

            {/* 
                LOGIQUE D'AFFICHAGE CONDITIONNELLE
                - Si 'full' : L'utilisateur est connecté et propriétaire -> Timeline complète.
                - Sinon : L'invité voit un message d'encouragement à l'inscription.
            */}
            {viewType === 'full' && data.tracking ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <TrackingTimeline steps={data.tracking} currentStatus={data.status} />
              </div>
            ) : (
              <div className="bg-amber-50 rounded-2xl border border-amber-100 p-8 text-center">
                <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <ShieldCheck className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-amber-900 mb-3">Accès Restreint</h3>
                <p className="text-amber-800 leading-relaxed max-w-md mx-auto mb-8">
                  Votre commande est bien enregistrée ! Pour des raisons de sécurité et pour accéder au suivi détaillé en temps réel, veuillez vous connecter ou créer un compte.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button asChild className="bg-amber-600 hover:bg-amber-700">
                    <Link href="/login" className="gap-2">
                      Se connecter
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-100">
                    <Link href="/signup" className="gap-2">
                      <UserPlus className="h-4 w-4" />
                      Créer un compte
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Info (Colonne 3) */}
          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-100">
              <h3 className="font-bold text-lg mb-2">Besoin d'aide ?</h3>
              <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
                Notre service client est disponible pour toute question concernant votre livraison à Abidjan.
              </p>
              <Button asChild className="w-full bg-white text-indigo-600 hover:bg-indigo-50 font-bold">
                <a href="https://wa.me/225XXXXXXXX" target="_blank" rel="noopener noreferrer">
                  Contacter sur WhatsApp
                </a>
              </Button>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                Info Livraison
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Les livraisons à Abidjan se font généralement sous **24h à 48h** après confirmation de la commande.
              </p>
              <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Opérationnel</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
