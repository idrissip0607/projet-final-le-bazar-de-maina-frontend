/**
 * Dashboard Admin - Page Principale
 * Gestion des produits et des commandes
 * Accessible uniquement aux administrateurs
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Package, ShoppingCart, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import AdminAIInsights from '@/components/admin/AdminAIInsights';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';

interface DashboardStats {
  totalProducts: number;
  activeOrdersCount: number;
  monthlyRevenue: number;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, userRole, loading } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    activeOrdersCount: 0,
    monthlyRevenue: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Vérifier si l'utilisateur est admin
  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Pas connecté, rediriger vers login
        router.push('/login');
        return;
      }

      // Vérifier le rôle depuis le backend
      if (userRole !== 'admin') {
        // Pas admin, rediriger vers accueil
        router.push('/');
        return;
      }
    }
  }, [user, userRole, loading, router]);

  // Récupérer les statistiques
  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (userRole === 'admin') {
          const res = await api.get('/admin/stats');
          if (res.data.success) {
            setStats(res.data.data);
          }
        }
      } catch (error) {
        console.error('Erreur loading stats:', error);
        toast.error('Erreur lors du chargement des statistiques du dashboard.');
      } finally {
        setLoadingStats(false);
      }
    };

    if (!loading && userRole === 'admin') {
      fetchStats();
    }
  }, [userRole, loading]);

  // Afficher un loader pendant la vérification
  if (loading || !userRole) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  // Si pas admin, ne rien afficher (redirection en cours)
  if (userRole !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="mt-2 text-gray-600">
            Gérez vos produits et commandes
          </p>
        </div>

        {/* Intelligence Artificielle - Insights */}
        <div className="mb-12">
           <AdminAIInsights />
        </div>

        {/* Cartes de statistiques (à implémenter plus tard avec de vraies données) */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          
          {/* Carte Produits */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Produits</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {loadingStats ? '...' : stats.totalProducts}
                </p>
              </div>
              <div className="rounded-full bg-amber-100 p-3">
                <Package className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>

          {/* Carte Commandes */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Commandes en cours</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {loadingStats ? '...' : stats.activeOrdersCount}
                </p>
              </div>
              <div className="rounded-full bg-blue-100 p-3">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Carte Revenus (exemple) */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenus du mois</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {loadingStats ? '...' : formatPrice(stats.monthlyRevenue)}
                </p>
              </div>
              <div className="rounded-full bg-green-100 p-3">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="grid gap-6 md:grid-cols-3">
          
          {/* Section Produits */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Gestion des Produits</h2>
              <Package className="h-6 w-6 text-gray-400" />
            </div>
            <p className="mb-6 text-sm text-gray-600">
              Ajoutez, modifiez ou supprimez des produits de votre catalogue
            </p>
            <div className="flex gap-3">
              <Button asChild className="flex-1 bg-amber-600 hover:bg-amber-700">
                <Link href="/admin/products/new" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Ajouter un produit
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/admin/products">
                  Voir tous les produits
                </Link>
              </Button>
            </div>
          </div>

          {/* Section Commandes */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Gestion des Commandes</h2>
              <ShoppingCart className="h-6 w-6 text-gray-400" />
            </div>
            <p className="mb-6 text-sm text-gray-600">
              Suivez et gérez les commandes de vos clients
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/orders">
                Voir toutes les commandes
              </Link>
            </Button>
          </div>

          {/* Section Catégories */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Gestion des Catégories</h2>
              <span className="text-2xl">🏷️</span>
            </div>
            <p className="mb-6 text-sm text-gray-600">
              Gérez les rayons et l'organisation de votre boutique
            </p>
            <div className="flex gap-3">
              <Button asChild className="flex-1 bg-amber-600 hover:bg-amber-700">
                <Link href="/admin/categories/new" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Ajouter
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/admin/categories">
                  Gérer les rayons
                </Link>
              </Button>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
