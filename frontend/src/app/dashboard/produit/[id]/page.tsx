'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/hooks/useAuthStore';
import ProductEditor from '@/components/product/ProductEditor';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated, initFromCookies } = useAuthStore();

  useEffect(() => {
    initFromCookies();
  }, [initFromCookies]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (user && user.role !== 'SELLER' && user.role !== 'ADMIN') {
      router.push('/');
    }
  }, [isAuthenticated, router, user]);

  const productId = Number(params.id);
  if (!Number.isFinite(productId)) return null;
  if (!isAuthenticated || (user && user.role !== 'SELLER' && user.role !== 'ADMIN')) return null;

  return <ProductEditor productId={productId} />;
}
