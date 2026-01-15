/**
 * Composant Carte Produit
 * Affiche l'image, le titre, le prix et un bouton "Ajouter au panier"
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/hooks/useProducts';
import { useCart } from '@/context/CartContext';
import { Button } from './button';
import { ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  // Image par défaut si pas d'image (toujours une string valide)
  const imageUrl: string = product.images.length > 0 && product.images[0]
    ? product.images[0] 
    : 'https://via.placeholder.com/400x400?text=No+Image';

  return (
    <Link href={`/products/${product.slug}`} className="group relative flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition-all hover:shadow-md">
      {/* Image du produit */}
      <div  className="aspect-square relative overflow-hidden bg-gray-100">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        
        {/* Badge Promo (si prix barré) */}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <div className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
            Promo
          </div>
        )}
        
        {/* Badge Stock */}
        {product.stock === 0 ? (
          <div className="absolute top-2 left-2 rounded-full bg-gray-900/80 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">
            Rupture
          </div>
        ) : product.stock <= 8 ? (
          <div className="absolute top-2 left-2 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm">
            - {product.stock} en stock
          </div>
        ) : null}
      </div>

      {/* Informations produit */}
      <div className="flex flex-1 flex-col p-4">
        {/* Catégorie */}
        <p className="mb-1 text-xs text-gray-500">{product.category.name}</p>
        
        {/* Titre */}
        {/* Titre */}
        <h3 className="mb-2 line-clamp-2 text-sm font-medium text-gray-900 group-hover:text-amber-600">
            {product.name}
        </h3>

        {/* Prix */}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-lg font-bold text-gray-900">
              {product.price.toLocaleString('fr-FCFA')} FCFA
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-gray-400 line-through">
                {product.compareAtPrice.toLocaleString('fr-FCFA')} FCFA
              </span>
            )}
          </div>

          {/* Bouton Panier */}
          <Button 
            size="icon" 
            variant={product.stock === 0 ? "ghost" : "secondary"}
            className={`h-8 w-8 rounded-full ${product.stock === 0 ? 'cursor-not-allowed opacity-50' : 'group-hover:opacity-100'}`}
            onClick={(e) => {
              e.preventDefault(); // Empêcher la navigation vers le lien parent
              if (product.stock > 0) addToCart(product);
            }}
            disabled={product.stock === 0}
            title={product.stock === 0 ? "Rupture de stock" : "Ajouter au panier"}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Link>
  );
}
