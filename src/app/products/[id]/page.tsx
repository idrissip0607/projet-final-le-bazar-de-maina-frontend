/**
 * Page Détail Produit (/products/[id])
 * Affiche toutes les informations d'un produit spécifique
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { useProducts, Product } from '@/hooks/useProducts';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Minus, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import ReviewList from '@/components/reviews/ReviewList';
import ReviewForm from '@/components/reviews/ReviewForm';
import RecommendedProducts from '@/components/ai/RecommendedProducts';

export default function ProductDetailPage() {
  const params = useParams();
  const { getProduct, loading } = useProducts();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reviewsRefreshTrigger, setReviewsRefreshTrigger] = useState(0);

  // Charger le produit au montage
  useEffect(() => {
    const fetchProduct = async () => {
      if (params.id) {
        const data = await getProduct(params.id as string);
        if (data) {
          setProduct(data);
        } else {
          setError('Produit non trouvé');
        }
      }
    };
    fetchProduct();
  }, [params.id, getProduct]);

  // Si chargement...
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
          <p className="text-xl font-medium text-gray-600">Chargement en cours...</p>
        </div>
      </div>
    );
  }

  // Si erreur ou produit non trouvé...
  if (error || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4">
        <h1 className="text-2xl font-bold text-gray-900">Produit non trouvé</h1>
        <p className="mt-2 text-gray-600">Le produit que vous cherchez n'existe pas ou a été supprimé.</p>
        <Button asChild className="mt-6" variant="outline">
          <Link href="/products">Retour à la boutique</Link>
        </Button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    // Optionnel : Notification Toast
  };

  const handleReviewAdded = () => {
    setReviewsRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        
        {/* Fil d'ariane / Bouton retour */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="pl-0 hover:bg-transparent hover:text-amber-600">
            <Link href="/products" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Retour aux produits
            </Link>
          </Button>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          
          {/* 1. Galerie d'images (Gauche) */}
          <div className="flex flex-col gap-4">
            {/* Image Principale */}
            <div className="relative aspect-square overflow-hidden rounded-xl border bg-white shadow-sm">
              <Image
                src={product.images[selectedImage] || 'https://via.placeholder.com/600x600?text=No+Image'}
                alt={product.name}
                fill
                className="object-contain p-4"
                priority
              />
            </div>
            
            {/* Miniatures */}
            {product.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === index 
                        ? 'border-amber-600 shadow-md' 
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} - Vue ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Informations Produit (Droite) */}
          <div className="flex flex-col">
            <div className="mb-6 border-b pb-6">
              <p className="text-sm font-medium text-amber-600">{product.category.name}</p>
              <h1 className="mt-2 text-3xl font-bold text-gray-900">{product.name}</h1>
              
              <div className="mt-4 flex items-end gap-4">
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="mb-1 text-lg text-gray-400 line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-sm font-medium text-gray-900">Description</h3>
              <div 
                className="mt-4 prose prose-sm max-w-none text-gray-600"
                dangerouslySetInnerHTML={{ __html: product.description }} // Attention: Assurez-vous que le HTML est safe (sanitize) côté backend
              />
            </div>

            {/* Sélecteur de quantité */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">Quantité</span>
              </div>
              <div className="mt-2 flex items-center gap-4">
                <div className="flex items-center rounded-lg border border-gray-200 bg-white">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:text-amber-600"
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:text-amber-600"
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-sm text-gray-500">
                  {product.stock > 8 ? (
                    <span className="text-green-600">{product.stock} en stock</span>
                  ) : product.stock <= 8 ? (
                    <span className="text-red-500">- {product.stock} en stock</span>
                  ) : (
                    <span className="text-red-600">Rupture de stock</span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-auto flex gap-4">
              <Button 
                size="lg" 
                className="flex-1 gap-2 bg-amber-600 hover:bg-amber-700"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="h-5 w-5" />
                {product.stock > 0 ? 'Ajouter au panier' : 'Indisponible'}
              </Button>
            </div>
            
            {/* Info Livraison */}
            <div className="mt-8 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
              <p className="flex items-center gap-2">
                🚚 Livraison rapide à Abidjan (24-48h)
              </p>
              <p className="mt-2 flex items-center gap-2">
                💳 Paiement à la livraison ou Mobile Money
              </p>
            </div>

          </div>
        </div>


        {/* 3. Recommandations IA */}
        <div className="mt-16 border-t pt-12">
          <RecommendedProducts currentProductId={product._id} />
        </div>

        {/* 4. Section Avis Clients */}
        <div className="mt-16 border-t pt-12">
          <h2 className="mb-8 text-2xl font-bold text-gray-900">Avis Clients</h2>
          
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Liste des avis (Large) */}
            <div className="lg:col-span-7">
              <ReviewList 
                productId={product._id} 
                refreshTrigger={reviewsRefreshTrigger} 
              />
            </div>
            
            {/* Formulaire d'ajout (Latéral) */}
            <div className="lg:col-span-5">
              <div className="sticky top-24">
                <ReviewForm 
                  productId={product._id} 
                  onReviewAdded={handleReviewAdded} 
                />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

