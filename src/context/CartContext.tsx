/**
 * Context Panier (CartContext)
 * Gère l'état du panier, l'ajout/suppression, le total
 * et la persistance dans le localStorage
 */

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/hooks/useProducts';
import { toast } from 'react-toastify';

// Structure d'un item dans le panier
export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  itemCount: number; // Nombre total d'articles (quantité)
  cartTotal: number; // Prix total
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // 1. Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch (e) {
          console.error('Erreur chargement panier:', e);
        }
      }
      setIsInitialized(true);
    }
  }, []);

  // 2. Sauvegarder dans localStorage à chaque modification
  useEffect(() => {
    if (isInitialized && typeof window !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, isInitialized]);

  // Calculs dérivés
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);

  /**
   * Ajouter au panier
   */
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.product._id === product._id);
      
      if (existingItem) {
        // Mettre à jour la quantité si existe déjà
        return prevCart.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Ajouter nouveau
        return [...prevCart, { product, quantity }];
      }
    });
    // Notification de succès
    toast.success(`${product.name} ajouté au panier ! 🛒`, {
       position: "bottom-left" // Plus discret pour l'ajout
    });
    // Optionnel : Ouvrir le panier quand on ajoute
    setIsCartOpen(true);
  };

  /**
   * Retirer du panier
   */
  const removeFromCart = (productId: string) => {
    setCart((prevCart) => {
      const itemToRemove = prevCart.find(item => item.product._id === productId);
      if (itemToRemove) {
        toast.info(`${itemToRemove.product.name} retiré du panier.`);
      }
      return prevCart.filter((item) => item.product._id !== productId);
    });
  };

  /**
   * Mettre à jour la quantité
   */
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product._id === productId ? { ...item, quantity } : item
      )
    );
  };

  /**
   * Vider le panier
   */
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('cart');
    toast.info('Panier vidé.');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Hook pour utiliser le context
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
