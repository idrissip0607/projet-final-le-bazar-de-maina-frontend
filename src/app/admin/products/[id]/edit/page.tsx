/**
 * Page Admin - Modifier un Produit
 * Formulaire pré-rempli pour modifier un produit existant
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Loader2, Upload, X } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import api from '@/lib/axios';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { user, userRole, loading: authLoading } = useAuth();
  
  const productId = params.id as string;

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
  const [currentImages, setCurrentImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  
  // États de chargement/erreur
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Charger les données du produit
   */
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/products/${productId}`);
        
        if (response.data.success) {
          const product = response.data.data;
          
          setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            compareAtPrice: product.compareAtPrice || '',
            stock: product.stock,
            category: product.category?._id || product.category || '', // Gérer l'objet catégorie ou ID
            isFeatured: product.isFeatured,
            isActive: product.isActive,
          });
          
          setCurrentImages(product.images || []);
        }
      } catch (err: any) {
        console.error('Erreur chargement produit:', err);
        setError('Impossible de charger le produit');
      } finally {
        setLoading(false);
      }
    };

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

    if (userRole === 'admin' && productId) {
      fetchProduct();
      fetchCategories();
    }
  }, [userRole, productId]);

  /**
   * Vérifier que l'utilisateur est admin
   */
  useEffect(() => {
    if (!authLoading) {
      if (!user || userRole !== 'admin') {
        router.push('/');
      }
    }
  }, [user, userRole, authLoading, router]);

  /**
   * Gérer le changement des champs
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  /**
   * Gérer la sélection de nouvelles images
   */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const filesArray = Array.from(files);
    
    // Total images (current + new) limit check
    if (currentImages.length + newImages.length + filesArray.length > 5) {
      toast.error('Maximum 5 images autorisées au total.');
      return;
    }

    setNewImages(prev => [...prev, ...filesArray]);

    const previews = filesArray.map(file => URL.createObjectURL(file));
    setNewImagePreviews(prev => [...prev, ...previews]);
  };

  /**
   * Retirer une nouvelle image
   */
  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };
  
  /**
   * Retirer une image existante (Note: Backend actuel ne gère pas la suppression spécifique encore, 
   * mais on peut le simuler ou l'implémenter plus tard. Pour l'instant on les retire visuellement)
   * UPDATE: Le backend `updateProduct` ajoute seulement. Pour une vraie suppression il faudrait 
   * envoyer la liste des images à garder. Pour cette itération, on envoie les nouvelles images qui s'ajoutent.
   * On va désactiver la suppression des images existantes pour l'instant ou simplifier.
   */
  const removeCurrentImage = (index: number) => {
    setCurrentImages(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * Soumettre le formulaire
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const data = new FormData();
      
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('price', String(formData.price));
      if (formData.compareAtPrice) data.append('compareAtPrice', String(formData.compareAtPrice));
      data.append('stock', String(formData.stock));
      if (formData.category) data.append('category', formData.category);
      data.append('isFeatured', String(formData.isFeatured));
      data.append('isActive', String(formData.isActive));

      // Envoyer les images conservées (JSON stringify pour passer dans FormData)
      data.append('keptImages', JSON.stringify(currentImages));

      newImages.forEach((image) => {
        data.append('images', image);
      });

      const response = await api.put(`/products/${productId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        toast.success('Produit mis à jour avec succès ! ✨');
        router.push('/admin/products');
      }
    } catch (err: any) {
      console.error('Erreur update:', err);
      const errorMessage = err.message || 'Erreur lors de la mise à jour';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !userRole || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto max-w-3xl px-4">
        
        <div className="mb-6">
          <Button variant="ghost" asChild className="pl-0">
            <Link href="/admin/products" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Retour à la liste
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Modifier le Produit</h1>
          <p className="mt-2 text-gray-600">ID: {productId}</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Informations de base */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Informations</h2>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Nom</label>
                <Input name="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Catégorie</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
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

          {/* Prix et Stock */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Prix et Stock</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Prix</label>
                <Input name="price" type="number" value={formData.price} onChange={handleChange} required />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Prix Barré</label>
                <Input name="compareAtPrice" type="number" value={formData.compareAtPrice} onChange={handleChange} />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Stock</label>
                <Input name="stock" type="number" value={formData.stock} onChange={handleChange} required />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Images</h2>
            
            {/* Images Actuelles */}
            {currentImages.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-sm text-gray-500">Images actuelles</p>
                <div className="grid grid-cols-4 gap-4">
                  {currentImages.map((img, idx) => (
                    <div key={idx} className="relative aspect-square">
                      <img src={img} alt="Product" className="h-full w-full rounded-lg border object-cover" />
                      <button 
                        type="button" 
                        onClick={() => removeCurrentImage(idx)} 
                        className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600 shadow-sm"
                        title="Supprimer l'image"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ajout Images */}
            <div className="mt-4">
               <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-6 hover:bg-amber-50">
                <Upload className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-600">Ajouter des images</span>
                <input type="file" onChange={handleImageChange} multiple className="hidden" accept="image/*" />
              </label>
            </div>

            {/* Previews Nouvelles Images */}
            {newImagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-4">
                {newImagePreviews.map((preview, idx) => (
                  <div key={idx} className="relative aspect-square">
                    <img src={preview} alt="New Preview" className="h-full w-full rounded-lg border object-cover" />
                    <button type="button" onClick={() => removeNewImage(idx)} className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Options */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Options</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="h-4 w-4 text-amber-600" />
                <span>Produit vedette</span>
              </label>
              <label className="flex items-center gap-3">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-4 w-4 text-amber-600" />
                <span>Produit actif (visible)</span>
              </label>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => router.push('/admin/products')}>Annuler</Button>
            <Button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700" disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Enregistrer'}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
}
