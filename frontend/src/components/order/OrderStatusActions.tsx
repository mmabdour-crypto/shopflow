'use client';

import { OrderStatus } from '@/types';
import api from '@/lib/api';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const transitions: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['PAID', 'CANCELLED'],
  PAID: ['PROCESSING', 'REFUNDED'],
  PROCESSING: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

const labels: Record<OrderStatus, string> = {
  PENDING: 'En attente',
  PAID: 'Paye',
  PROCESSING: 'En traitement',
  SHIPPED: 'Expedie',
  DELIVERED: 'Livre',
  CANCELLED: 'Annule',
  REFUNDED: 'Rembourse',
};

export default function OrderStatusActions({
  orderId,
  status,
  onUpdated,
  compact = false,
}: {
  orderId: number;
  status: OrderStatus;
  onUpdated?: () => void;
  compact?: boolean;
}) {
  const mutation = useMutation({
    mutationFn: async (nextStatus: OrderStatus) => {
      const { data } = await api.put(`/api/orders/${orderId}/status`, { statut: nextStatus });
      return data.data;
    },
    onSuccess: (_, nextStatus) => {
      toast.success(`Statut passe a "${labels[nextStatus]}"`);
      onUpdated?.();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Impossible de mettre a jour la commande');
    },
  });

  const nextStatuses = transitions[status];
  if (!nextStatuses.length) return null;

  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      {nextStatuses.map((nextStatus) => (
        <button
          key={nextStatus}
          type="button"
          className="btn-ghost"
          onClick={() => mutation.mutate(nextStatus)}
          disabled={mutation.isPending}
          style={compact ? { padding: '0.45rem 0.7rem', fontSize: '0.8rem' } : undefined}
        >
          {labels[nextStatus]}
        </button>
      ))}
    </div>
  );
}
