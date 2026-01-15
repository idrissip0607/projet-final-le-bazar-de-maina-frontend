'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/axios';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

interface ReviewFormProps {
  productId: string;
  onReviewAdded: () => void;
}

export default function ReviewForm({ productId, onReviewAdded }: ReviewFormProps) {
  const { user, loading: authLoading } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authLoading) return null;

  if (!user) {
    return (
      <div className="rounded-lg border bg-gray-50 p-6 text-center">
        <p className="text-gray-600">Vous devez être connecté pour laisser un avis.</p>
        <Button asChild className="mt-4" variant="outline">
          <a href={`/login?redirect=/products/${productId}`}>Se connecter</a>
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError('Veuillez sélectionner une note.');
      return;
    }

    if (comment.trim().length < 5) {
      setError('Votre commentaire est trop court.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/reviews', {
        productId,
        rating,
        comment,
      });

      // Reset form
      setRating(0);
      setComment('');
      onReviewAdded();
      
    } catch (err: any) {
      console.error('Erreur ajout avis:', err);
      // Gérer le cas où l'utilisateur a déjà noté
      if (err.response?.status === 400 && err.response?.data?.message?.includes('déjà')) {
        setError('Vous avez déjà donné votre avis sur ce produit.');
      } else {
        setError('Une erreur est survenue lors de l\'envoi de votre avis.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Laisser un avis</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Notation étoiles */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">Votre note</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="focus:outline-none"
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(star)}
              >
                <Star 
                  className={`h-6 w-6 transition-colors ${
                    star <= (hoveredRating || rating) 
                      ? 'fill-yellow-400 text-yellow-400' 
                      : 'text-gray-300'
                  }`} 
                />
              </button>
            ))}
          </div>
        </div>

        {/* Commentaire */}
        <div className="flex flex-col gap-2">
          <label htmlFor="comment" className="text-sm font-medium text-gray-700">Votre commentaire</label>
          <textarea
            id="comment"
            rows={4}
            className="w-full rounded-md border border-gray-300 p-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            placeholder="Dites-nous ce que vous pensez de ce produit..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            minLength={5}
            maxLength={500}
          />
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <Button 
          type="submit" 
          className="w-full bg-amber-600 hover:bg-amber-700" 
          disabled={submitting}
        >
          {submitting ? 'Envoi...' : 'Publier mon avis'}
        </Button>
      </form>
    </div>
  );
}
