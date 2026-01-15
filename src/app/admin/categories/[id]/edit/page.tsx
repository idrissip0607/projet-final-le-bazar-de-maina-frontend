'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import CategoryForm from '@/components/admin/CategoryForm';
import api from '@/lib/axios';

export default function EditCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await api.get(`/categories/${id}`);
        if (response.data.success) {
          setCategory(response.data.data);
        }
      } catch (error) {
        console.error('Erreur chargement catégorie:', error);
        router.push('/admin/categories');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCategory();
    }
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
      </div>
    );
  }

  if (!category) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin/categories">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Modifier la Catégorie</h1>
          <p className="text-gray-500">Mettre à jour les informations du rayon</p>
        </div>
      </div>

      <CategoryForm initialData={category} isEditing />
    </div>
  );
}
