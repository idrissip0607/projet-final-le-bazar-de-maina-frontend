'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';
import { Star, Trash2, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Review {
  _id: string;
  user: {
    _id: string;
    displayName?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewListProps {
  productId: string;
  refreshTrigger: number; // Utilisé pour forcer le rafraîchissement depuis le parent
}

export default function ReviewList({ productId, refreshTrigger }: ReviewListProps) {
  const { mongoId, userRole } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/reviews/${productId}`);
      if (response.data.success) {
        setReviews(response.data.data);
      }
    } catch (error) {
      console.error('Erreur chargement avis:', error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews, refreshTrigger]);

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) return;
    
    try {
      await api.delete(`/reviews/${reviewId}`);
      // Mettre à jour la liste localement
      setReviews(prev => prev.filter(r => r._id !== reviewId));
    } catch (error) {
      console.error('Erreur suppression avis:', error);
      alert('Impossible de supprimer l\'avis');
    }
  };

  if (loading) {
    return <div className="py-8 text-center text-gray-500">Chargement des avis...</div>;
  }

  if (reviews.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-3 flex justify-center text-gray-300">
          <Star className="h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">Aucun avis pour le moment</h3>
        <p className="text-gray-500">Soyez le premier à donner votre avis sur ce produit !</p>
      </div>
    );
  }

  // Calculer la moyenne
  const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

  return (
    <div className="space-y-8">
      {/* Résumé des notes */}
      <div className="flex items-center gap-4 border-b pb-6">
        <div className="text-4xl font-bold text-gray-900">{averageRating.toFixed(1)}</div>
        <div className="flex flex-col">
          <div className="flex text-yellow-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star 
                key={star} 
                className={`h-5 w-5 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-gray-300'}`} 
              />
            ))}
          </div>
          <span className="text-sm text-gray-500">{reviews.length} avis</span>
        </div>
      </div>

      {/* Liste des avis */}
      <div className="space-y-6">
        {reviews.map((review) => (
          <div key={review._id} className="border-b pb-6 last:border-0 last:pb-0">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                  <UserIcon className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">
                    {review.user?.displayName || 'Utilisateur Anonyme'}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{format(new Date(review.createdAt), 'd MMMM yyyy', { locale: fr })}</span>
                  </div>
                </div>
              </div>
              
              {/* Bouton supprimer (Admin ou Auteur) */}
              {(userRole === 'admin' || (mongoId && review.user && review.user._id === mongoId)) && (
                <button 
                  onClick={() => handleDelete(review._id)}
                  className="p-2 text-gray-400 hover:text-red-600"
                  title="Supprimer l'avis"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-2 flex text-yellow-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`h-4 w-4 ${star <= review.rating ? 'fill-current' : 'text-gray-300'}`} 
                />
              ))}
            </div>

            <p className="mt-3 text-gray-600 leading-relaxed">
              {review.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
