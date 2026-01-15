/**
 * Page Admin - Gestion des Commandes
 * Affiche toutes les commandes avec possibilité de changer le statut
 * Accessible uniquement aux admins
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';
import { toast } from 'react-toastify';

// Interface pour une commande
interface Order {
  _id: string;
  orderNumber: string;
  clientInfo: {
    name: string;
    phoneNumber: string;
  };
  deliveryAddress: {
    commune: string;
    ville: string;
    quartier: string;
  };
  items: Array<{
    product: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: string;
  paymentMethod: string;
  paymentDetails?: {
    changeAmount?: number;
    phoneNumber?: string;
  };
  deliveryFee: number;
  createdAt: string;
}

// Statuts possibles (en français)
const ORDER_STATUSES = [
  { value: 'en_attente', label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'confirmee', label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
  { value: 'en_preparation', label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
  { value: 'en_livraison', label: 'En livraison', color: 'bg-orange-100 text-orange-800' },
  { value: 'livree', label: 'Livrée', color: 'bg-green-100 text-green-800' },
  { value: 'annulee', label: 'Annulée', color: 'bg-red-100 text-red-800' },
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user, userRole, loading: authLoading } = useAuth();
  
  // États
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  /**
   * Vérifier que l'utilisateur est admin
   */
  useEffect(() => {
    if (!authLoading) {
      if (!user || userRole !== 'admin') {
        router.push('/');
      }
    }
  }, [user, userRole, authLoading, router]);

  /**
   * Charger toutes les commandes au montage
   */
  useEffect(() => {
    if (userRole === 'admin') {
      fetchOrders();
    }
  }, [userRole]);

  /**
   * Récupérer toutes les commandes depuis l'API
   */
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Utiliser la route admin pour récupérer TOUTES les commandes
      const response = await api.get('/admin/orders');
      
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (err: any) {
      console.error('Erreur chargement commandes:', err);
      setError('Impossible de charger les commandes');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Changer le statut d'une commande
   */
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);
      
      // Appeler l'API admin pour changer le statut
      await api.patch(`/admin/orders/${orderId}`, { status: newStatus });
      
      // Mise à jour locale
      setOrders(prev => prev.map(order => 
        order._id === orderId 
          ? { ...order, status: newStatus }
          : order
      ));
      
      toast.success('Statut mis à jour avec succès !');
    } catch (err: any) {
      console.error('Erreur mise à jour statut:', err);
      toast.error('Erreur lors de la mise à jour du statut');
    } finally {
      setUpdatingId(null);
    }
  };

  /**
   * Obtenir le badge de couleur pour un statut
   */
  const getStatusBadge = (status: string) => {
    const statusConfig = ORDER_STATUSES.find(s => s.value === status);
    if (!statusConfig) return null;
    
    return (
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${statusConfig.color}`}>
        {statusConfig.label}
      </span>
    );
  };

  /**
   * Calculer l'étape suivante logique
   */
  const getNextStatus = (currentStatus: string) => {
    const sequence = ['en_attente', 'confirmee', 'en_preparation', 'en_livraison', 'livree'];
    const currentIndex = sequence.indexOf(currentStatus);
    if (currentIndex !== -1 && currentIndex < sequence.length - 1) {
      return sequence[currentIndex + 1];
    }
    return null;
  };

  /**
   * Formater la date
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Afficher loader pendant vérification auth
  if (authLoading || !userRole) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  // Si pas admin, ne rien afficher
  if (userRole !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Commandes</h1>
          <p className="mt-2 text-gray-600">
            {orders.length} commande{orders.length > 1 ? 's' : ''} au total
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* État de chargement */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
          </div>
        ) : orders.length === 0 ? (
          // Aucune commande
          <div className="rounded-xl border bg-white p-12 text-center">
            <p className="text-gray-500">Aucune commande pour le moment.</p>
          </div>
        ) : (
          // Liste des commandes
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="p-6">
                  
                  {/* En-tête de la commande */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Commande {order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-amber-600">
                        {formatPrice(order.total)}
                        <span className="block text-xs font-normal text-gray-500">
                          (Livraison: {formatPrice(order.deliveryFee)})
                        </span>
                      </p>
                      <div className="text-sm text-gray-500">
                        <p className="font-medium text-gray-700 capitalize">
                          {order.paymentMethod.replace('_', ' ')}
                        </p>
                        {order.paymentMethod === 'especes' && order.paymentDetails?.changeAmount && (
                          <p className="text-xs text-amber-600 font-medium">
                            Monnaie à prévoir sur : {formatPrice(order.paymentDetails.changeAmount)}
                          </p>
                        )}
                        {order.paymentMethod === 'especes' && !order.paymentDetails?.changeAmount && (
                          <p className="text-xs text-green-600">
                            Compte exact (Pas de monnaie)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Informations client */}
                  <div className="mb-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Client</p>
                      <p className="text-sm text-gray-900">{order.clientInfo.name}</p>
                      <p className="text-sm text-gray-500">{order.clientInfo.phoneNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Adresse de livraison</p>
                      <p className="text-sm text-gray-900">
                        {order.deliveryAddress.quartier}, {order.deliveryAddress.commune}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.deliveryAddress.ville}
                      </p>
                    </div>
                  </div>

                  {/* Articles */}
                  <div className="mb-4">
                    <p className="mb-2 text-sm font-medium text-gray-700">Articles ({order.items.length})</p>
                    <div className="space-y-1">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="text-gray-900 font-medium">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Statut et Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed pt-4">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-gray-400">Statut</span>
                        {getStatusBadge(order.status)}
                      </div>
                      
                      {getNextStatus(order.status) && (
                        <button
                          onClick={() => handleStatusChange(order._id, getNextStatus(order.status)!)}
                          disabled={updatingId === order._id}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all disabled:opacity-50"
                        >
                          Passer à : {ORDER_STATUSES.find(s => s.value === getNextStatus(order.status))?.label}
                        </button>
                      )}
                    </div>

                    {/* Sélecteur de statut manuel */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 font-medium">Modifier :</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold focus:border-amber-500 focus:outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                      
                      {updatingId === order._id && (
                        <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
