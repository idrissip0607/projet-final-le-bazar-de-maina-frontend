'use client';

import { useState } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { 
  Lightbulb, 
  TrendingUp, 
  BarChart3, 
  Loader2, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Recommendation {
  title: string;
  text: string;
}

interface AIInsights {
  performance: string;
  predictions: string[];
  recommendations: Recommendation[];
}

interface InsightsData {
  rawStats: {
    totalSales: number;
    orderCount: number;
  };
  pendingOrders: number;
  aiInsights: AIInsights;
}

export default function AdminAIInsights() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/admin/ai-insights');
      if (response.data.success) {
        setData(response.data.data);
        toast.info('Analyses IA mises à jour ! 🤖');
      }
    } catch (err) {
      console.error('Erreur lors de la récupération des insights:', err);
      const errorMessage = 'Impossible de charger les analyses IA pour le moment.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading && !error) {
    return (
      <Card className="border-amber-100 bg-amber-50/20 p-8 shadow-sm">
        <div className="flex flex-col items-center justify-center text-center gap-6">
          <div className="rounded-full bg-amber-100 p-4">
            <Lightbulb className="h-10 w-10 text-amber-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Analyse Intelligente</h2>
            <p className="mt-2 text-gray-600 max-w-lg">
              Demandez à votre IA d'analyser vos performances de vente, vos stocks et de vous proposer des actions concrètes.
            </p>
          </div>
          <Button 
            size="lg"
            className="bg-amber-600 hover:bg-amber-700 h-14 px-8 text-lg gap-3"
            onClick={fetchInsights}
          >
            <TrendingUp className="h-5 w-5" />
            Lancer l'Analyse d'IA
          </Button>
        </div>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex h-64 w-full flex-col items-center justify-center gap-4 rounded-xl border border-amber-100 bg-amber-50/30 p-8 text-center animate-pulse">
        <div className="rounded-full bg-amber-100 p-3">
          <Loader2 className="h-8 w-8 animate-spin text-amber-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-amber-900">L'IA analyse vos données...</h3>
          <p className="text-sm text-amber-700">Préparation des prédictions et recommandations business</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
        <p className="mt-2 font-medium text-red-800">{error || 'Une erreur est survenue'}</p>
      </div>
    );
  }

  const { aiInsights } = data;

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 lg:grid-cols-12">
        
        {/* Volet Performance (Gauche) */}
        <div className="lg:col-span-12">
          <Card className="border-none bg-gradient-to-br from-indigo-50 to-white shadow-sm overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <BarChart3 size={120} />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-indigo-600">
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-gray-800 leading-relaxed font-medium">
                {aiInsights.performance}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Volet Prédictions (Haut Droite) */}
        <div className="lg:col-span-6">
          <Card className="h-full border-blue-100 bg-blue-50/30">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <div className="rounded-full bg-blue-100 p-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">Prédictions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {aiInsights.predictions.map((prediction, index) => (
                  <li key={index} className="flex gap-3 items-start">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      {index + 1}
                    </span>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {prediction}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Volet Recommandations (Bas Droite) */}
        <div className="lg:col-span-6">
          <Card className="h-full border-amber-100 bg-amber-50/20">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <div className="rounded-full bg-amber-100 p-2">
                <Lightbulb className="h-5 w-5 text-amber-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">Recommandations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiInsights.recommendations.map((rec, index) => (
                  <div key={index} className="flex gap-4 items-start rounded-lg border border-amber-100 bg-white p-4 shadow-sm">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-amber-500" />
                    <div>
                      <h4 className="font-bold text-gray-900">{rec.title}:</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {rec.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
