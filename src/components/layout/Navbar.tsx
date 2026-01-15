/**
 * Navbar Globale
 * Barre de navigation affichée sur toutes les pages
 * Contient : Logo, Menu, Panier, Authentification
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Menu, X, User, LogOut } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { user, userRole, signOut } = useAuth();
  
  // État pour le menu mobile
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Ne pas afficher la navbar sur les pages d'auth
  const isAuthPage = pathname?.startsWith('/login') || pathname?.startsWith('/signup');
  if (isAuthPage) return null;

  /**
   * Vérifie si un lien est actif
   */
  const isActive = (path: string) => {
    return pathname === path;
  };

  /**
   * Gestion de la déconnexion
   */
  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-white shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-white font-bold">
              LB
            </div>
            <span className="hidden text-xl font-bold text-gray-900 sm:block">
              Le Bazar de Maina
            </span>
          </Link>

          {/* Menu Desktop */}
          <div className="hidden items-center gap-6 md:flex">
            <Link
              href="/"
              className={`text-sm font-medium transition-colors hover:text-amber-600 ${
                isActive('/') ? 'text-amber-600' : 'text-gray-700'
              }`}
            >
              Accueil
            </Link>
            <Link
              href="/products"
              className={`text-sm font-medium transition-colors hover:text-amber-600 ${
                isActive('/products') ? 'text-amber-600' : 'text-gray-700'
              }`}
            >
              Boutique
            </Link>
            {/* Lien Admin (visible seulement pour les admins) */}
            {user && userRole === 'admin' && (
              <Link
                href="/admin"
                className={`text-sm font-medium transition-colors hover:text-amber-600 ${
                  isActive('/admin') ? 'text-amber-600' : 'text-gray-700'
                }`}
              >
                Admin
              </Link>
            )}
          </div>

          {/* Actions (Panier, Auth) */}
          <div className="flex items-center gap-4">
            
            {/* Panier */}
            <Link href="/cart" className="relative">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {/* Badge du nombre d'articles */}
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* Authentification */}
            {user ? (
              // Utilisateur connecté
              <div className="hidden items-center gap-2 md:flex">
                <Link href="/profile">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    <span className="max-w-[100px] truncate">{user.displayName || 'Mon compte'}</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </Button>
              </div>
            ) : (
              // Utilisateur non connecté
              <div className="hidden items-center gap-2 md:flex">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Connexion</Link>
                </Button>
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700" asChild>
                  <Link href="/signup">Inscription</Link>
                </Button>
              </div>
            )}

            {/* Bouton Menu Mobile */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Menu Mobile (Dropdown) */}
        {mobileMenuOpen && (
          <div className="border-t py-4 md:hidden">
            <div className="flex flex-col gap-4">
              <Link
                href="/"
                className="text-sm font-medium text-gray-700 hover:text-amber-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Accueil
              </Link>
              <Link
                href="/products"
                className="text-sm font-medium text-gray-700 hover:text-amber-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Boutique
              </Link>
              {user && userRole === 'admin' && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-gray-700 hover:text-amber-600"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Admin
                </Link>
              )}
              
              <div className="border-t pt-4">
                {user ? (
                  <>
                    <Link
                      href="/profile"
                      className="mb-2 block text-sm font-medium text-gray-700 hover:text-amber-600"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Mon compte
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-sm font-medium text-gray-700 hover:text-amber-600"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" size="sm" asChild className="w-full">
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        Connexion
                      </Link>
                    </Button>
                    <Button size="sm" className="w-full bg-amber-600 hover:bg-amber-700" asChild>
                      <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                        Inscription
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
