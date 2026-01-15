/**
 * Page Panier (/cart)
 * Affiche le récapitulatif du panier et permet de modifier les quantités
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Minus, Plus, Trash2, ArrowRight, ShoppingCart } from 'lucide-react';
import RecommendedProducts from '@/components/ai/RecommendedProducts';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();

  if (cart.length === 0) {
    // Panier vide
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-gray-50 px-4 py-12">
        <div className="mb-6 rounded-full bg-gray-100 p-6">
          <ShoppingCart className="h-12 w-12 text-gray-400"/>
          {/* Note: Oubli import Lucide, je corrige dans le code final */}
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Votre panier est vide</h1>
        <p className="mt-2 text-center text-gray-600">
          Il semble que vous n'ayez pas encore ajouté de produits.
        </p>
        <Button asChild className="mt-8 bg-amber-600 hover:bg-amber-700">
          <Link href="/products">Commencer mes achats</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">Mon Panier</h1>

        <div className="grid gap-8 lg:grid-cols-12">
          
          {/* Liste des produits (8 cols) */}
          <div className="lg:col-span-8">
            <div className="rounded-xl border bg-white shadow-sm">
              <ul className="divide-y divide-gray-100">
                {cart.map((item) => (
                  <li key={item.product._id} className="flex gap-4 p-4 sm:gap-6 sm:p-6">
                    {/* Image */}
                    <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg border bg-gray-100 sm:h-32 sm:w-32">
                      <Image
                        src={item.product.images[0] || '/placeholder.png'}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Détails */}
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            <Link href={`/products/${item.product.slug}`} className="hover:text-amber-600">
                              {item.product.name}
                            </Link>
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">{item.product.category.name}</p>
                        </div>
                        <p className="font-bold text-gray-900">
                          {formatPrice(item.product.price * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        {/* Contrôle Quantité */}
                        <div className="flex items-center rounded-lg border border-gray-200">
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                            className="p-2 hover:text-amber-600"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                            className="p-2 hover:text-amber-600"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Supprimer */}
                        <button
                          onClick={() => removeFromCart(item.product._id)}
                          className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="hidden sm:inline">Supprimer</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              
              <div className="flex justify-between border-t border-gray-100 p-4">
                <Button variant="ghost" onClick={clearCart} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                  Vider le panier
                </Button>
                <Button variant="ghost" asChild>
                  <Link href="/products">Continuer mes achats</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Résumé (4 cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-8 rounded-xl border bg-white p-6 shadow-sm">
              <h2 className="text-lg font-medium text-gray-900">Résumé de la commande</h2>
              
              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between border-b pb-4">
                  <span className="text-gray-600">Sous-total</span>
                  <span className="font-medium text-gray-900">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Livraison (estimée)</span>
                  <span className="text-green-600">Calculé à l'étape suivante</span>
                </div>
                <div className="flex justify-between border-t pt-4">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-lg font-bold text-amber-600">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <Button size="lg" className="mt-6 w-full gap-2 bg-amber-600 hover:bg-amber-700" asChild>
                <Link href="/checkout">
                  Commander
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              
              <p className="mt-4 text-center text-xs text-gray-500">
                Paiement sécurisé à la livraison ou par Mobile Money
              </p>
            </div>
          </div>

        </div>

        {/* Recommandations IA */}
        <div className="mt-12 border-t pt-8">
          <RecommendedProducts currentProductId={cart[0]?.product._id} mode="cart" />
        </div>
      </div>
    </div>
  );
}
