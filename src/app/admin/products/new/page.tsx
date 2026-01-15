/**
 * Page Admin - Ajouter un Produit
 * Formulaire complet pour créer un nouveau produit
 * Inclut l'upload d'images vers ImageKit
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import api from '@/lib/axios';

export default function NewProductPage() {
  const router = useRouter();
  const { user, userRole, loading: authLoading } = useAuth();
  
  // États du formulaire
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    compareAtPrice: '',
    stock: '',
    category: '',
    isFeatured: false,
    isActive: true,
  });
  
  // États pour les images
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  
  // États de chargement/erreur
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user || userRole !== 'admin') {
        router.push('/');
      }
    }
  }, [user, userRole, authLoading, router]);

  /**
   * Charger les catégories au montage
   */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        if (response.data.success) {
          setCategories(response.data.data);
        }
      } catch (err) {
        console.error('Erreur chargement catégories:', err);
      }
    };
    fetchCategories();
  }, []);

  /**
   * Gérer le changement des champs du formulaire
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // Gérer les checkboxes différemment
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  /**
   * Gérer la sélection d'images
   */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Convertir FileList en Array
    const filesArray = Array.from(files);
    
    // Limiter à 5 images maximum
    if (filesArray.length > 5) {
      toast.error('Maximum 5 images autorisées');
      return;
    }

    // Mettre à jour les fichiers
    setImages(filesArray);

    // Créer les previews
    const previews = filesArray.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  /**
   * Retirer une image
   */
  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * Soumettre le formulaire
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validation
      if (!formData.name || !formData.price || !formData.stock || !formData.category) {
        throw new Error('Veuillez remplir tous les champs obligatoires (Nom, Prix, Stock, Catégorie)');
      }

      if (images.length === 0) {
        throw new Error('Veuillez ajouter au moins une image');
      }

      // Créer un FormData pour envoyer les fichiers
      const data = new FormData();
      
      // Ajouter les champs texte
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('price', formData.price);
      if (formData.compareAtPrice) {
        data.append('compareAtPrice', formData.compareAtPrice);
      }
      data.append('stock', formData.stock);
      if (formData.category) {
        data.append('category', formData.category);
      }
      data.append('isFeatured', String(formData.isFeatured));
      data.append('isActive', String(formData.isActive));

      // Ajouter les images
      images.forEach((image) => {
        data.append('images', image);
      });

      // Envoyer au backend
      const response = await api.post('/products', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        toast.success('Produit créé avec succès ! 📦');
        router.push('/admin/products');
      }
    } catch (err: any) {
      console.error('Erreur création produit:', err);
      const errorMessage = err.message || 'Erreur lors de la création du produit';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Afficher loader pendant vérification auth
  if (authLoading || !userRole) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  // Si pas admin, ne rien afficher
  if (userRole !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-3xl px-4">
        
        {/* Bouton retour */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="pl-0">
            <Link href="/admin/products" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Retour à la liste
            </Link>
          </Button>
        </div>

        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ajouter un Produit</h1>
          <p className="mt-2 text-gray-600">
            Remplissez les informations ci-dessous pour créer un nouveau produit
          </p>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Carte : Informations de base */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Informations de base</h2>
            
            <div className="space-y-4">
              {/* Nom du produit */}
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
                  Nom du produit <span className="text-red-500">*</span>
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex: Crème hydratante Nivea"
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-amber-500 focus:outline-none"
                  placeholder="Décrivez le produit..."
                />
              </div>

              {/* Catégorie */}
              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-medium text-gray-700">
                  Catégorie <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:border-amber-500 focus:outline-none"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Carte : Prix et Stock */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Prix et Stock</h2>
            
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Prix */}
              <div>
                <label htmlFor="price" className="mb-2 block text-sm font-medium text-gray-700">
                  Prix (FCFA) <span className="text-red-500">*</span>
                </label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  required
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="15000"
                />
              </div>

              {/* Prix barré (optionnel) */}
              <div>
                <label htmlFor="compareAtPrice" className="mb-2 block text-sm font-medium text-gray-700">
                  Prix barré (FCFA)
                </label>
                <Input
                  id="compareAtPrice"
                  name="compareAtPrice"
                  type="number"
                  min="0"
                  value={formData.compareAtPrice}
                  onChange={handleChange}
                  placeholder="20000"
                />
                <p className="mt-1 text-xs text-gray-500">Pour afficher une promotion</p>
              </div>

              {/* Stock */}
              <div>
                <label htmlFor="stock" className="mb-2 block text-sm font-medium text-gray-700">
                  Stock <span className="text-red-500">*</span>
                </label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  required
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="50"
                />
              </div>
            </div>
          </div>

          {/* Carte : Images */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">
              Images <span className="text-red-500">*</span>
            </h2>
            
            {/* Input file caché */}
            <input
              type="file"
              id="images"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />

            {/* Bouton pour ouvrir le sélecteur */}
            <label
              htmlFor="images"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-6 transition-colors hover:border-amber-500 hover:bg-amber-50"
            >
              <Upload className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-600">
                Cliquez pour sélectionner des images (max 5)
              </span>
            </label>

            {/* Previews des images */}
            {imagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-5">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="h-full w-full rounded-lg border object-cover"
                    />
                    {/* Bouton supprimer */}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Carte : Options */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Options</h2>
            
            <div className="space-y-3">
              {/* Produit vedette */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="font-medium text-gray-900">Produit vedette</span>
                  <p className="text-sm text-gray-500">Afficher sur la page d'accueil</p>
                </div>
              </label>

              {/* Produit actif */}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <span className="font-medium text-gray-900">Produit actif</span>
                  <p className="text-sm text-gray-500">Visible dans la boutique</p>
                </div>
              </label>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => router.push('/admin/products')}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-amber-600 hover:bg-amber-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Création...
                </>
              ) : (
                'Créer le produit'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
