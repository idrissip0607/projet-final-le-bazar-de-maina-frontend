'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload, X, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'react-toastify';
import api from '@/lib/axios';

interface CategoryFormProps {
  initialData?: {
    _id?: string;
    name: string;
    description?: string;
    image?: string;
    isActive: boolean;
  };
  isEditing?: boolean;
}

export default function CategoryForm({ initialData, isEditing = false }: CategoryFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    isActive: initialData?.isActive ?? true,
  });

  const [currentImage, setCurrentImage] = useState<string | null>(initialData?.image || null);
  const [newImage, setNewImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gestion changement image
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setNewImage(null);
    setImagePreview(null);
    setCurrentImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('isActive', String(formData.isActive));
      
      if (newImage) {
        data.append('image', newImage);
      }

      if (isEditing && initialData?._id) {
        await api.put(`/categories/${initialData._id}`, data);
      } else {
        await api.post('/categories', data);
      }

      toast.success(isEditing ? 'Catégorie mise à jour ! ✨' : 'Catégorie créée ! ✨');
      router.push('/admin/categories');
      router.refresh();
    } catch (err: any) {
      console.error('Erreur sauvegarde catégorie:', err);
      const errorMessage = err.response?.data?.message || 'Une erreur est survenue';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
      
      <div className="rounded-xl border bg-white p-6 shadow-sm space-y-6">
        {/* Nom */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Nom de la catégorie <span className="text-red-500">*</span>
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ex: Vêtements Femme"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            className="w-full rounded-md border border-gray-300 p-3 text-sm focus:border-amber-500 focus:outline-none"
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Description courte pour le référencement..."
          />
        </div>

        {/* Image */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Image de couverture</label>
          
          {(imagePreview || currentImage) ? (
            <div className="relative h-48 w-full overflow-hidden rounded-lg border bg-gray-50 md:w-48">
              <Image
                src={imagePreview || currentImage || ''}
                alt="Aperçu"
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute right-2 top-2 rounded-full bg-red-100 p-1 text-red-600 hover:bg-red-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:bg-gray-100 md:w-full"
            >
              <Upload className="mb-2 h-6 w-6 text-gray-400" />
              <p className="text-xs text-gray-500">Cliquez pour ajouter une image</p>
            </div>
          )}
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </div>

        {/* Statut */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
            Afficher cette catégorie sur le site
          </label>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sauvegarde...
          </>
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" />
            {isEditing ? 'Mettre à jour' : 'Créer la catégorie'}
          </>
        )}
      </Button>
    </form>
  );
}
