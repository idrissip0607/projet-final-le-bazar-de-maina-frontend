/**
 * Layout pour les pages d'authentification
 * Design centré avec fond dégradé
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentification - Le Bazar de Maina',
  description: 'Connectez-vous ou créez un compte pour profiter de toutes les fonctionnalités',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
