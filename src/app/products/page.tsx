'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import { ProductCard } from '@/components/ui/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Loader2, Filter, X } from 'lucide-react';

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const { products, loading, error, fetchProducts } = useProducts();
  const { categories, loading: loadingCategories } = useCategories();
  
  // États filtres
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'price_asc' | 'price_desc' | 'name_asc' | 'newest'>('newest');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  
  // Mobile filter sidebar
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Sync URL with selected category
  useEffect(() => {
    if (selectedCategory) {
      router.push(`/products?category=${selectedCategory}`, { scroll: false });
    } else {
      router.push('/products', { scroll: false });
    }
  }, [selectedCategory, router]);

  // Charger les produits
  useEffect(() => {
    // OPTIMISATION : On distingue la recherche (qui nécessite un délai/debounce)
    // des filtres de catégorie et de tri qui doivent être instantanés pour une meilleure UX.
    
    if (search) {
      // Si on fait une recherche textuelle, on garde le délai de 500ms
      // pour éviter de saturer le serveur à chaque touche pressée.
      const timeoutId = setTimeout(() => {
        fetchProducts({ 
          search, 
          sort,
          category: selectedCategory || undefined
        });
      }, 500);
      return () => clearTimeout(timeoutId);
    } else {
      // Si c'est un changement de catégorie ou de tri (sans recherche),
      // on charge instantanément pour supprimer la sensation de lenteur.
      fetchProducts({ 
        sort,
        category: selectedCategory || undefined
      });
    }
  }, [fetchProducts, search, sort, selectedCategory]);

  return (
    <>
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Nos Produits</h1>
          <p className="mt-2 text-gray-600">
            Découvrez notre sélection de produits importés de qualité.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        
        <div className="flex flex-col gap-8 lg:flex-row">
          
          {/* Sidebar (Desktop) & Mobile Toggle */}
          <div className="lg:w-1/4">
            
            <Button 
              className="mb-4 w-full lg:hidden" 
              variant="outline"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtrer par catégorie
            </Button>

            <div className={`space-y-6 ${showMobileFilters ? 'block' : 'hidden'} lg:block`}>
              
              {/* Filtre Catégories */}
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h3 className="mb-4 font-semibold text-gray-900">Rayons</h3>
                
                {loadingCategories ? (
                   <div className="flex justify-center py-4">
                     <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
                   </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => { setSelectedCategory(''); setShowMobileFilters(false); }}
                      className={`block w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                        !selectedCategory 
                          ? 'bg-amber-50 font-medium text-amber-700' 
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      Tous les produits
                    </button>
                    {categories.map((cat: any) => (
                      <button
                        key={cat._id}
                        onClick={() => { setSelectedCategory(cat.slug); setShowMobileFilters(false); }}
                        className={`block w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          selectedCategory === cat.slug
                            ? 'bg-amber-50 font-medium text-amber-700' 
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contenu principal */}
          <div className="flex-1">
            
            {/* Barre d'outils (Recherche & Tri) */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              
              {/* Recherche */}
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Rechercher..." 
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Filtre Actif Mobile (Badge) */}
              {selectedCategory && (
                <div className="flex items-center gap-2 lg:hidden">
                   <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
                     {categories.find((c: any) => c.slug === selectedCategory)?.name || selectedCategory}
                     <button onClick={() => setSelectedCategory('')} className="ml-1 hover:text-amber-900">
                       <X className="h-3 w-3" />
                     </button>
                   </span>
                </div>
              )}

              {/* Tri */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 whitespace-nowrap">Trier par :</span>
                <select 
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as any)}
                >
                  <option value="newest">Nouveautés</option>
                  <option value="price_asc">Prix croissant</option>
                  <option value="price_desc">Prix décroissant</option>
                  <option value="name_asc">Nom (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Liste des produits */}
            {loading ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-lg bg-gray-200"></div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-lg bg-red-50 p-8 text-center text-red-600">
                <p>Une erreur est survenue : {error}</p>
                <Button 
                  variant="outline" 
                  className="mt-4 border-red-200 bg-white hover:bg-red-50"
                  onClick={() => fetchProducts({ search, sort, category: selectedCategory || undefined })}
                >
                  Réessayer
                </Button>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-xl border border-dashed">
                <div className="mb-4 rounded-full bg-gray-100 p-4">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">Aucun produit trouvé</h3>
                <p className="mt-2 text-gray-500">
                  Essayez de modifier vos filtres ou votre recherche.
                </p>
                {selectedCategory && (
                  <Button 
                    variant="link" 
                    className="mt-2 text-amber-600"
                    onClick={() => setSelectedCategory('')}
                  >
                    Voir tous les produits
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function ProductsPage() {
  return (
     <div className="min-h-screen bg-gray-50 pb-12">
      <Suspense fallback={
        <div className="flex h-screen items-center justify-center">
           <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        </div>
      }>
        <ProductsPageContent />
      </Suspense>
    </div>
  );
}
