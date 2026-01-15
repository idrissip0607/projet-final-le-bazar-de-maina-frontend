/**
 * Hook personnalisé pour gérer les produits
 * Utilise React Query pour la mise en cache et la gestion de l'état asynchrone
 */

import { useState, useCallback } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '@/lib/axios';

// Interface d'un produit
export interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    images: string[];
    category: {
        _id: string;
        name: string;
        slug: string;
    };
    stock: number;
    slug: string;
    isFeatured: boolean;
    isActive: boolean;
    tags: string[];
    createdAt: string;
}

// Interface pour la réponse de l'API
interface ProductsResponse {
    success: boolean;
    count: number;
    total: number;
    pages: number;
    currentPage: number;
    data: Product[];
}

// Options de filtrage
interface FetchOptions {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'name_asc' | 'newest';
}

export function useProducts() {
    // État pour les filtres actuels
    const [options, setOptions] = useState<FetchOptions>({
        page: 1,
        limit: 12,
        sort: 'newest'
    });

    /**
     * Fonction de fetch pour React Query
     */
    const fetchProductsAPI = async (opts: FetchOptions): Promise<ProductsResponse> => {
        const params = new URLSearchParams();
        if (opts.page) params.append('page', opts.page.toString());
        if (opts.limit) params.append('limit', opts.limit.toString());
        if (opts.category) params.append('category', opts.category);
        if (opts.search) params.append('search', opts.search);
        if (opts.sort) params.append('sort', opts.sort);

        const { data } = await api.get<ProductsResponse>(`/products?${params.toString()}`);
        return data;
    };

    // Utilisation de useQuery
    const { 
        data: response, 
        isLoading, 
        isError, 
        error 
    } = useQuery({
        queryKey: ['products', options],
        queryFn: () => fetchProductsAPI(options),
        placeholderData: keepPreviousData, // Garde les données précédentes pendant le chargement (UX fluide)
    });

    /**
     * Met à jour les options de filtrage
     * Cette fonction remplace "fetchProducts" pour garder la signature compatible avec l'usage existant
     */
    const fetchProducts = useCallback((newOptions: FetchOptions) => {
        setOptions(prev => ({ ...prev, ...newOptions, page: newOptions.page || 1 }));
    }, []);

    /**
     * Récupérer un seul produit (inchangé, mais pourrait aussi passer en useQuery si besoin)
     */
    const getProduct = useCallback(async (idOrSlug: string) => {
        try {
            const { data } = await api.get<{ success: boolean; data: Product }>(`/products/${idOrSlug}`);
            return data.data;
        } catch (err) {
            console.error('Erreur getProduct:', err);
            return null;
        }
    }, []);

    return {
        products: response?.data || [],
        loading: isLoading,
        error: isError ? (error as Error).message : null,
        totalPages: response?.pages || 1,
        currentPage: response?.currentPage || 1,
        totalProducts: response?.total || 0,
        fetchProducts, // Maintenant met juste à jour l'état, ce qui déclenche useQuery
        getProduct,
    };
}
