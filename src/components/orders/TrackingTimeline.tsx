'use client';

import { CheckCircle2, Circle, Clock, Package, Truck, Home, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TrackingStep {
  status: string;
  message: string;
  location?: string;
  timestamp: string | Date;
}

interface TrackingTimelineProps {
  steps: TrackingStep[];
  currentStatus: string;
}

const statusConfig: { [key: string]: { icon: any; color: string; label: string } } = {
  'en_attente': { icon: Clock, color: 'text-amber-500', label: 'Reçue' },
  'confirmee': { icon: CheckCircle2, color: 'text-blue-500', label: 'Confirmée' },
  'en_preparation': { icon: Package, color: 'text-indigo-500', label: 'En préparation' },
  'en_livraison': { icon: Truck, color: 'text-orange-500', label: 'En livraison' },
  'livree': { icon: Home, color: 'text-green-500', label: 'Livrée' },
  'annulee': { icon: AlertCircle, color: 'text-red-500', label: 'Annulée' },
};

export default function TrackingTimeline({ steps }: TrackingTimelineProps) {
  // Trier les étapes de la plus récente à la plus ancienne
  const sortedSteps = [...steps].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-amber-500 before:via-blue-500 before:to-gray-200">
      {sortedSteps.map((step, index) => {
        const config = statusConfig[step.status] || { icon: Circle, color: 'text-gray-400', label: step.status };
        const Icon = config.icon;
        const isLatest = index === 0;

        return (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            {/* Dot/Icon */}
            <div className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full border border-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10",
              isLatest ? "bg-amber-600 ring-4 ring-amber-100" : "bg-white"
            )}>
              <Icon className={cn("h-5 w-5", isLatest ? "text-white" : config.color)} />
            </div>

            {/* Content Card */}
            <div className={cn(
              "w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border bg-white shadow-sm transition-all hover:shadow-md",
              isLatest ? "border-amber-200 bg-amber-50/30" : "border-gray-100"
            )}>
              <div className="flex items-center justify-between space-x-2 mb-1">
                <div className="font-bold text-gray-900">{config.label}</div>
                <time className="text-xs font-medium text-gray-500">
                  {format(new Date(step.timestamp), 'dd MMM yyyy, HH:mm', { locale: fr })}
                </time>
              </div>
              <div className="text-sm text-gray-600 leading-relaxed">
                {step.message}
              </div>
              {step.location && (
                <div className="mt-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  📍 {step.location}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
