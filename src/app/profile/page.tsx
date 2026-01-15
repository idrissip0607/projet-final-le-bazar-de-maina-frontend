'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Package, MapPin, Calendar, Eye, User, Mail } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  deliveryAddress: {
    commune: string;
    ville: string;
    quartier: string;
  };
}

const statusConfig: { [key: string]: { label: string; color: string } } = {
  'en_attente': { label: 'En attente', color: 'bg-yellow-100 text-yellow-800' },
  'confirmee': { label: 'Confirmée', color: 'bg-blue-100 text-blue-800' },
  'en_preparation': { label: 'En préparation', color: 'bg-purple-100 text-purple-800' },
  'en_livraison': { label: 'En livraison', color: 'bg-orange-100 text-orange-800' },
  'livree': { label: 'Livrée', color: 'bg-green-100 text-green-800' },
  'annulee': { label: 'Annulée', color: 'bg-red-100 text-red-800' },
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, userRole, loading: authLoading } = useAuth();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Rediriger si non connecté
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Charger les commandes
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        const response = await api.get('/orders');
        if (response.data.success) {
          setOrders(response.data.data);
        }
      } catch (err: any) {
        console.error('Erreur chargement commandes:', err);
        setError('Impossible de charger vos commandes');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
          <p className="mt-2 text-gray-600">Gérez vos informations et consultez vos commandes</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Informations Utilisateur */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-amber-600" />
                  Informations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <User className="h-4 w-4" />
                    <span>Nom</span>
                  </div>
                  <p className="font-medium text-gray-900">{user.displayName || 'Non renseigné'}</p>
                </div>
                
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </div>
                  <p className="font-medium text-gray-900">{user.email}</p>
                </div>

                {userRole === 'admin' && (
                  <div className="pt-4 border-t">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                      👑 Administrateur
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Historique des Commandes */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-amber-600" />
                  Mes Commandes ({orders.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
                  </div>
                ) : error ? (
                  <div className="text-center py-12 text-red-600">{error}</div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Vous n'avez pas encore passé de commande</p>
                    <Button asChild className="bg-amber-600 hover:bg-amber-700">
                      <Link href="/products">Découvrir nos produits</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        
                        {/* En-tête commande */}
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                          <div>
                            <p className="font-bold text-gray-900">{order.orderNumber}</p>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(order.createdAt), 'dd MMMM yyyy', { locale: fr })}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase ${statusConfig[order.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                              {statusConfig[order.status]?.label || order.status}
                            </span>
                            <p className="text-lg font-bold text-amber-600">{formatPrice(order.total)}</p>
                          </div>
                        </div>

                        {/* Articles */}
                        <div className="mb-4 space-y-1">
                          {order.items.slice(0, 2).map((item, idx) => (
                            <p key={idx} className="text-sm text-gray-600">
                              {item.quantity}x {item.name}
                            </p>
                          ))}
                          {order.items.length > 2 && (
                            <p className="text-sm text-gray-400">
                              +{order.items.length - 2} autre{order.items.length - 2 > 1 ? 's' : ''} article{order.items.length - 2 > 1 ? 's' : ''}
                            </p>
                          )}
                        </div>

                        {/* Adresse */}
                        <div className="flex items-start gap-2 text-sm text-gray-500 mb-4">
                          <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span>{order.deliveryAddress.quartier}, {order.deliveryAddress.commune}</span>
                        </div>

                        {/* Bouton Suivi */}
                        <Button asChild variant="outline" size="sm" className="w-full border-amber-200 text-amber-700 hover:bg-amber-50">
                          <Link href={`/orders/track/${order.orderNumber}`} className="flex items-center justify-center gap-2">
                            <Eye className="h-4 w-4" />
                            Suivre ma commande
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
