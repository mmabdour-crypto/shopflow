'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Order } from '@/types';
import Link from 'next/link';
import { ArrowLeft, MapPin, Package } from 'lucide-react';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import OrderStatusActions from '@/components/order/OrderStatusActions';

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  const router = useRouter();
  const { isAuthenticated, user, initFromCookies } = useAuthStore();

  useEffect(() => {
    initFromCookies();
  }, [initFromCookies]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  const { data: order, isLoading, refetch } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const { data } = await api.get(`/api/orders/${orderId}`);
      return data.data as Order;
    },
    enabled: isAuthenticated && Number.isFinite(orderId),
  });

  const backHref = user?.role === 'ADMIN' ? '/admin' : user?.role === 'SELLER' ? '/dashboard' : '/commandes';
  const canManage = user?.role === 'ADMIN' || user?.role === 'SELLER';

  return (
    <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        <Link href={backHref} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', textDecoration: 'none', color: 'var(--text-2)', fontWeight: 600, marginBottom: '1rem' }}>
          <ArrowLeft size={16} />
          Retour
        </Link>

        {isLoading ? (
          <div className="card" style={{ height: '260px' }} />
        ) : order ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(320px, 0.85fr)', gap: '1.3rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
              <section className="card" style={{ padding: '1.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <div>
                    <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.35rem' }}>DETAIL COMMANDE</p>
                    <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2rem', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>{order.numeroCommande}</h1>
                    <p style={{ color: 'var(--text-3)', marginTop: '0.35rem' }}>{new Date(order.dateCommande).toLocaleString('fr-FR')}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: '0.75rem' }}>
                    <OrderStatusBadge status={order.statut} />
                    {canManage && <OrderStatusActions orderId={order.id} status={order.statut} onUpdated={refetch} />}
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '0.9rem' }}>
                  {order.lignes.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.95rem 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', gap: '0.85rem' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-2)', flexShrink: 0 }}>
                          <img src={item.productImage || 'https://via.placeholder.com/80/f6efe4/c96f4a?text=?'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div>
                          <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{item.productNom}</p>
                          {item.variantLabel && <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>{item.variantLabel}</p>}
                          <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>Quantite: {item.quantite}</p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ color: 'var(--text-2)', fontSize: '0.88rem' }}>{item.prixUnitaire.toFixed(2)} DT / unite</p>
                        <p style={{ color: 'var(--text-1)', fontWeight: 700, marginTop: '0.25rem' }}>{item.sousTotal.toFixed(2)} DT</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.3rem' }}>
              <section className="card" style={{ padding: '1.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.9rem' }}>
                  <Package size={18} color="var(--accent)" />
                  <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Resume</h2>
                </div>
                <div style={{ display: 'grid', gap: '0.7rem', fontSize: '0.95rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}><span>Sous-total</span><span>{order.sousTotal.toFixed(2)} DT</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}><span>Livraison</span><span>{order.fraisLivraison.toFixed(2)} DT</span></div>
                  {(order.remiseCoupon ?? 0) > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}><span>Coupon</span><span>-{order.remiseCoupon?.toFixed(2)} DT</span></div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-1)', fontWeight: 800, fontFamily: 'Syne,sans-serif', borderTop: '1px solid var(--border)', paddingTop: '0.8rem' }}><span>Total TTC</span><span>{order.totalTTC.toFixed(2)} DT</span></div>
                  {order.codeCouponApplique && <div style={{ color: 'var(--text-3)', fontSize: '0.88rem' }}>Coupon applique: {order.codeCouponApplique}</div>}
                </div>
              </section>

              <section className="card" style={{ padding: '1.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.9rem' }}>
                  <MapPin size={18} color="var(--accent)" />
                  <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Livraison</h2>
                </div>
                {order.adresseLivraison ? (
                  <div>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{order.customerNom}</p>
                    <p style={{ color: 'var(--text-2)', marginTop: '0.35rem', lineHeight: 1.7 }}>
                      {order.adresseLivraison.rue}<br />
                      {order.adresseLivraison.ville}, {order.adresseLivraison.codePostal}<br />
                      {order.adresseLivraison.pays}
                    </p>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-3)' }}>Adresse indisponible</p>
                )}
              </section>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
