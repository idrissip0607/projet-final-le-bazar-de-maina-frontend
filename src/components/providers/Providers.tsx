'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, ReactNode } from 'react';

export default function Providers({ children }: { children: ReactNode }) {
  // Création du client Query une seule fois par session
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        // Configuration par défaut : cache de 5 minutes
        staleTime: 5 * 60 * 1000, 
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false, // Évite les rechargements intempestifs
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
