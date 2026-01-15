/**
 * Footer Global
 * Pied de page avec informations de contact et liens utiles
 */

import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          
          {/* À propos */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-white">Le Bazar de Maina</h3>
            <p className="text-sm leading-relaxed">
              Votre boutique de produits importés de qualité du Canada et des USA.
              Cosmétiques, vêtements, jouets et plus encore.
            </p>
          </div>

          {/* Liens rapides */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-white">Liens rapides</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-amber-500 transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-amber-500 transition-colors">
                  Boutique
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-amber-500 transition-colors">
                  Panier
                </Link>
              </li>
              <li>
                <Link href="/tracking" className="hover:text-amber-500 transition-colors">
                  Suivre ma commande
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-white">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-amber-500" />
                <span>+225 07 XX XX XX XX</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-amber-500" />
                <span>contact@lebazardemaina.ci</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                <span>Abidjan, Côte d'Ivoire</span>
              </li>
            </ul>
          </div>

          {/* Horaires */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-white">Horaires</h3>
            <ul className="space-y-2 text-sm">
              <li>Lundi - Vendredi: 9h - 18h</li>
              <li>Samedi: 10h - 16h</li>
              <li>Dimanche: Fermé</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 border-t border-gray-800 pt-8 text-center text-sm">
          <p>
            © {new Date().getFullYear()} Le Bazar de Maina. Tous droits réservés.
          </p>
          <p className="mt-2 text-gray-500">
            Développé par{' '}
            <a
              href="https://Idrissa-Frederic-Traore.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-500 hover:underline"
            >
              Idrissa Frederic Traore
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
