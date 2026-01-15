/**
 * Layout principal de l'application
 * 
 * Ce composant enveloppe toutes les pages et définit :
 * - Les métadonnées SEO globales
 * - Les polices Google Fonts
 * - Les providers (React Query, Theme, etc.)
 * - Les styles globaux
 */

import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';
import { CartProvider } from '@/context/CartContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import InstallPrompt from '@/components/pwa/InstallPrompt';
import ChatWidget from '@/components/chat/ChatWidget';
import Providers from '@/components/providers/Providers'; // Import du Provider
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './globals.css';

// Configuration des polices Google Fonts
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

// Configuration du Viewport (optimisation mobile PWA)
export const viewport: Viewport = {
  themeColor: '#d97706', // Couleur du thème (Amber-600)
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1, // Empêche le zoom sur mobile pour une sensation native
};

// Métadonnées SEO pour toute l'application
export const metadata: Metadata = {
  title: {
    default: 'Le Bazar de Maina - Produits Importés de Qualité | Abidjan',
    template: '%s | Le Bazar de Maina',
  },
  description: 'Découvrez des produits importés de qualité du Canada et des USA : cosmétiques, parfums, vêtements pour adultes et bébés, jouets, compléments alimentaires et épices. Livraison à Abidjan, Côte d\'Ivoire.',
  keywords: [
    'produits importés',
    'cosmétiques Abidjan',
    'parfums importés',
    'vêtements bébé',
    'compléments alimentaires',
    'épices',
    'Canada',
    'USA',
    'Côte d\'Ivoire',
    'Abidjan',
    'e-commerce',
  ],
  authors: [
    {
      name: 'Idrissa Frederic Traore',
      url: 'https://Idrissa-Frederic-Traore.com',
    },
  ],
  creator: 'Idrissa Frederic Traore',
  publisher: 'Le Bazar de Maina',
  
  // Open Graph pour les réseaux sociaux
  openGraph: {
    type: 'website',
    locale: 'fr_CI',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Le Bazar de Maina',
    title: 'Le Bazar de Maina - Produits Importés de Qualité',
    description: 'Produits importés du Canada et des USA : cosmétiques, vêtements, jouets, compléments alimentaires. Livraison à Abidjan.',
    images: [
      {
        url: '/og-image.jpg', // À créer plus tard
        width: 1200,
        height: 630,
        alt: 'Le Bazar de Maina',
      },
    ],
  },
  
  // Twitter Card
  twitter: {
    card: 'summary_large_image',
    title: 'Le Bazar de Maina - Produits Importés de Qualité',
    description: 'Produits importés du Canada et des USA. Livraison à Abidjan.',
    images: ['/og-image.jpg'],
  },
  
  // Manifest PWA (Lien vers le fichier créé)
  manifest: '/manifest.json',
  
  // Icônes et écrans de démarrage Apple
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Le Bazar de Maina',
  },
  
  // Icônes
  icons: {
    icon: '/favicon.ico',
    apple: '/icon-192x192.png', // Utilise l'icône PWA comme icône Apple par défaut
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${outfit.variable} font-sans antialiased`}>
        <Providers>
          <CartProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <InstallPrompt />
              <ChatWidget />
              <Footer />
              <ToastContainer 
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
              />
            </div>
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}
