/**
 * Hook personnalisé pour gérer les catégories
 * Utilise React Query pour la mise en cache (staleTime 1h)
 */

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
}

export function useCategories() {
  const { 
    data: categories = [], 
    isLoading, 
    error,
    refetch 
  } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.success ? data.data : [];
    },
    staleTime: 60 * 60 * 1000, // Cache de 1 heure (les catégories changent peu)
  });

  return { 
    categories, 
    loading: isLoading, 
    error: error ? (error as Error).message : null, 
    refetch 
  };
}
