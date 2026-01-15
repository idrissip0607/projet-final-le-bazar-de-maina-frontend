/**
 * Page d'Accueil (Homepage)
 * SERVER COMPONENT : Optimisé pour le SEO et la Performance
 * 
 * Cette page est rendue sur le serveur (SSR/ISR).
 * Les données sont valides pendant 60 secondes (revalidate).
 */

import Link from 'next/link';
import Image from 'next/image';
import { ProductCard } from '@/components/ui/product-card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, ShoppingBag, Truck, LayoutGrid } from 'lucide-react';

// Import des types (on peut réutiliser ceux des hooks ou les définir ici)
import { Product } from '@/hooks/useProducts';

// Interface Category (copiée pour l'indépendance du Server Component)
interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

/**
 * Récupération des données (Server Side)
 * Utilise le cache de Next.js pour optimiser les performances
 */
async function getHomepageData() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  
  try {
    // Exécution en parallèle des requêtes
    const [productsRes, categoriesRes] = await Promise.all([
      fetch(`${apiUrl}/products?limit=8`, { next: { revalidate: 60 } }),
      fetch(`${apiUrl}/categories`, { next: { revalidate: 3600 } }) // Cache plus long pour les catégories
    ]);

    const productsData = await productsRes.json();
    const categoriesData = await categoriesRes.json();

    return {
      products: productsData.success ? (productsData.data as Product[]) : [],
      categories: categoriesData.success ? (categoriesData.data as Category[]) : []
    };
  } catch (error) {
    console.error('Erreur de chargement des données (Homepage):', error);
    return { products: [], categories: [] };
  }
}

export default async function HomePage() {
  // 1. Récupération des données côté serveur
  const { products, categories } = await getHomepageData();

  // 2. Filtrage des produits vedettes
  const featuredProducts = products.filter(p => p.isFeatured).length > 0 
    ? products.filter(p => p.isFeatured) 
    : products.slice(0, 4);

  // 3. Filtrage des catégories actives
  const activeCategories = categories.filter(c => c.isActive).slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* 1. Section Hero (Bannière principale) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 py-20 text-white">
        <div className="container relative z-10 mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur-sm">
              <Sparkles className="h-4 w-4" />
              Produits importés de qualité
            </div>
            
            {/* Titre principal */}
            <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Bienvenue au Bazar de Maina
            </h1>
            
            {/* Sous-titre */}
            <p className="mb-8 text-lg text-white/90 sm:text-xl">
              Découvrez notre sélection de produits importés du Canada et des USA : 
              cosmétiques, vêtements, jouets, compléments alimentaires et plus encore.
            </p>
            
            {/* Boutons CTA (Call To Action) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" asChild className="bg-white text-amber-600 hover:bg-gray-100">
                <Link href="/products" className="gap-2">
                  <ShoppingBag className="h-5 w-5" />
                  Voir la boutique
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Effet de fond décoratif */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
      </section>

      {/* 2. Avantages / USP (Unique Selling Points) */}
      <section className="border-b bg-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-3">
            
            {/* Avantage 1 */}
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-3">
                <Truck className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h3 className="mb-2 text-2xl font-semibold text-gray-900">Livraison rapide</h3>
                <p className="text-sm text-gray-600">
                  Livraison à Abidjan sous 24-48h
                </p>
              </div>
            </div>

            {/* Avantage 2 */}
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-3">
                <Sparkles className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-2xl text-gray-900">Produits authentiques</h3>
                <p className="text-sm text-gray-600">
                  Importés directement du Canada et des USA
                </p>
              </div>
            </div>

            {/* Avantage 3 */}
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-3">
                <ShoppingBag className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-2xl text-gray-900">Paiement flexible</h3>
                <p className="text-sm text-gray-600">
                  Espèces ou Mobile Money à la livraison
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.5 Nos Rayons (Catégories) - Rendu Serveur */}
      {activeCategories.length > 0 && (
        <section className="bg-amber-50 py-16">
          <div className="container mx-auto px-4">
            <div className="mb-12 text-center">
              <span className="mb-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-600">
                Explorer
              </span>
              <h2 className="mb-4 text-3xl font-bold text-gray-900">
                Nos Rayons
              </h2>
              <p className="text-gray-600">
                Trouvez tout ce dont vous avez besoin parmi nos collections
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {activeCategories.map((category) => (
                <Link 
                  key={category._id} 
                  href={`/products?category=${category.slug}`}
                  className="group relative overflow-hidden rounded-xl bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300">
                        <LayoutGrid className="h-12 w-12" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent opacity-60 transition-opacity group-hover:opacity-70"></div>
                    
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="text-lg font-bold leading-tight">{category.name}</h3>
                      <p className="mt-1 text-xs font-medium text-amber-200 opacity-0 transition-opacity group-hover:opacity-100">
                        Voir les produits <ArrowRight className="ml-1 inline h-3 w-3" />
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
             <div className="mt-10 text-center md:hidden">
                <Button variant="outline" asChild>
                  <Link href="/products">
                    Voir toutes les catégories
                  </Link>
                </Button>
             </div>
          </div>
        </section>
      )}

      {/* 3. Produits Vedettes - Rendu Serveur */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900">
              Nos Produits Vedettes
            </h2>
            <p className="text-gray-600">
              Découvrez notre sélection de produits les plus populaires
            </p>
          </div>

          {/* Grille de produits */}
          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-gray-500">
              <p>Aucun produit disponible pour le moment.</p>
            </div>
          )}

          {/* Bouton Voir Plus */}
          <div className="mt-12 text-center">
            <Button size="lg" variant="outline" asChild>
              <Link href="/products">
                Voir tous les produits
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 4. Call-to-Action Final */}
      <section className="bg-gradient-to-r from-amber-600 to-orange-600 py-16 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">
            Prêt à découvrir nos produits ?
          </h2>
          <p className="mb-8 text-lg text-white/90">
            Parcourez notre catalogue et trouvez ce qu'il vous faut
          </p>
          <Button size="lg" asChild className="bg-white text-amber-600 hover:bg-gray-100">
            <Link href="/products" className="gap-2">
              Commencer mes achats
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
