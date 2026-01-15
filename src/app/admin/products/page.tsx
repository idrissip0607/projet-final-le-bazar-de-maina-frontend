/**
 * Page Admin - Liste des Produits
 * Affiche tous les produits avec possibilité de modifier/supprimer
 * Accessible uniquement aux admins
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import api from '@/lib/axios';
import { formatPrice } from '@/lib/utils';

// Interface pour un produit (correspond au modèle backend)
interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  category: {
    _id: string;
    name: string;
  };
  stock: number;
  isFeatured: boolean;
  isActive: boolean;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const { user, userRole, loading: authLoading } = useAuth();
  
  // États
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
   * Charger tous les produits au montage
   */
  useEffect(() => {
    fetchProducts();
  }, []);

  /**
   * Récupérer la liste des produits depuis l'API
   */
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Récupérer tous les produits (sans limite)
      const response = await api.get('/products?limit=1000');
      
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (err: any) {
      console.error('Erreur chargement produits:', err);
      setError('Impossible de charger les produits');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Supprimer un produit
   */
  const handleDelete = async (productId: string, productName: string) => {
    // Demander confirmation
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${productName}" ?`)) {
      return;
    }

    try {
      setDeletingId(productId);
      
      // Appel API pour supprimer
      await api.delete(`/products/${productId}`);
      
      // Retirer le produit de la liste locale
      setProducts(products.filter(p => p._id !== productId));
      
      alert('Produit supprimé avec succès !');
    } catch (err: any) {
      console.error('Erreur suppression:', err);
      alert('Erreur lors de la suppression du produit');
    } finally {
      setDeletingId(null);
    }
  };

  // Afficher loader pendant vérification auth
  if (authLoading || !userRole) {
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
        
        {/* En-tête avec bouton d'ajout */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Produits</h1>
            <p className="mt-2 text-gray-600">
              {products.length} produit{products.length > 1 ? 's' : ''} au total
            </p>
          </div>
          <Button asChild className="gap-2 bg-amber-600 hover:bg-amber-700">
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              Ajouter un produit
            </Link>
          </Button>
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
        ) : products.length === 0 ? (
          // Aucun produit
          <div className="rounded-xl border bg-white p-12 text-center">
            <p className="text-gray-500">Aucun produit pour le moment.</p>
            <Button asChild className="mt-4 bg-amber-600 hover:bg-amber-700">
              <Link href="/admin/products/new">Ajouter le premier produit</Link>
            </Button>
          </div>
        ) : (
          // Table des produits
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Produit
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Catégorie
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Prix
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50">
                      {/* Produit (Image + Nom) */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded border">
                            <Image
                              src={product.images[0] || '/placeholder.png'}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{product.name}</p>
                            {product.isFeatured && (
                              <span className="text-xs text-amber-600">⭐ Vedette</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Catégorie */}
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {product.category.name}
                      </td>

                      {/* Prix */}
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">{formatPrice(product.price)}</p>
                          {product.compareAtPrice && (
                            <p className="text-xs text-gray-400 line-through">
                              {formatPrice(product.compareAtPrice)}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Stock */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          product.stock > 10 
                            ? 'bg-green-100 text-green-800' 
                            : product.stock > 0 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {product.stock} unités
                        </span>
                      </td>

                      {/* Statut */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          product.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {product.isActive ? 'Actif' : 'Inactif'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {/* Bouton Modifier */}
                          <Button
                            size="sm"
                            variant="outline"
                            asChild
                          >
                            <Link href={`/admin/products/${product._id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>

                          {/* Bouton Supprimer */}
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(product._id, product.name)}
                            disabled={deletingId === product._id}
                          >
                            {deletingId === product._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
