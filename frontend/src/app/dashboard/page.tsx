'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import { SellerDashboard, Product, Page } from '@/types';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import OrderStatusActions from '@/components/order/OrderStatusActions';
import toast from 'react-hot-toast';
import { TrendingUp, Package, Clock, AlertTriangle, Plus, Pencil, EyeOff, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

function StatCard({ icon: Icon, label, value, color, sub }: { icon: any; label: string; value: string | number; color: string; sub?: string }) {
  return (
    <div className="card" style={{ padding: '1.35rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
        <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-3)', fontFamily: 'Syne,sans-serif', letterSpacing: '0.09em' }}>{label}</p>
        <div style={{ width: '40px', height: '40px', borderRadius: '14px', background: `${color}18`, border: `1px solid ${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} color={color} />
        </div>
      </div>
      <p style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.9rem', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>{value}</p>
      {sub && <p style={{ fontSize: '0.85rem', color: 'var(--text-3)', marginTop: '0.25rem' }}>{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { user, isAuthenticated, initFromCookies } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders'>('overview');

  useEffect(() => {
    initFromCookies();
  }, [initFromCookies]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (user && user.role !== 'SELLER' && user.role !== 'ADMIN') router.push('/');
  }, [isAuthenticated, user, router]);

  const { data: dashboard } = useQuery({
    queryKey: ['sellerDashboard'],
    queryFn: async () => {
      const { data } = await api.get('/api/dashboard/seller');
      return data.data as SellerDashboard;
    },
    enabled: isAuthenticated,
  });

  const { data: productsPage } = useQuery({
    queryKey: ['sellerProducts'],
    queryFn: async () => {
      const { data } = await api.get(`/api/products?sellerId=${user?.userId}&size=50`);
      return data.data as Page<Product>;
    },
    enabled: !!user?.userId,
  });

  const { data: ordersPage } = useQuery({
    queryKey: ['sellerOrders'],
    queryFn: async () => {
      const { data } = await api.get('/api/orders/seller?size=20');
      return data.data;
    },
    enabled: isAuthenticated,
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => api.delete(`/api/products/${id}`),
    onSuccess: () => {
      toast.success('Produit desactive');
      qc.invalidateQueries({ queryKey: ['sellerProducts'] });
      qc.invalidateQueries({ queryKey: ['sellerDashboard'] });
    },
  });

  const tabs = [
    { id: 'overview', label: "Vue d'ensemble" },
    { id: 'products', label: 'Produits' },
    { id: 'orders', label: 'Commandes' },
  ] as const;

  return (
    <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem' }}>ESPACE VENDEUR</p>
            <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.2rem', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>
              Pilote ta boutique
            </h1>
          </div>
          <Link href="/dashboard/nouveau-produit" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={17} /> Nouveau produit
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', padding: '0.4rem', borderRadius: '16px', background: 'rgba(255,253,249,0.72)', border: '1px solid var(--border)', width: 'fit-content', marginBottom: '1.8rem', flexWrap: 'wrap' }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                fontFamily: 'Syne,sans-serif',
                background: activeTab === tab.id ? 'var(--surface)' : 'transparent',
                color: activeTab === tab.id ? 'var(--text-1)' : 'var(--text-3)',
                boxShadow: activeTab === tab.id ? 'var(--shadow-card)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && dashboard && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <StatCard icon={TrendingUp} label="REVENUS" value={`${(dashboard.revenus || 0).toFixed(0)} DT`} color="var(--green)" />
              <StatCard icon={Clock} label="EN ATTENTE" value={dashboard.commandesEnAttente} color="var(--gold)" />
              <StatCard icon={Package} label="PRODUITS ACTIFS" value={dashboard.produitsActifs} color="var(--accent)" />
              <StatCard icon={AlertTriangle} label="STOCK FAIBLE" value={dashboard.alertesStockFaible} color="var(--red)" sub="5 unites ou moins" />
            </div>

            {dashboard.alertesStockFaible > 0 && (
              <div className="card" style={{ padding: '1rem 1.2rem', background: 'rgba(212,166,58,0.09)', borderColor: 'rgba(212,166,58,0.18)' }}>
                <p style={{ color: 'var(--text-1)', lineHeight: 1.6 }}>
                  <strong>{dashboard.alertesStockFaible}</strong> produit(s) sont en stock faible. Pense a mettre a jour les quantites ou a desactiver les fiches indisponibles.
                </p>
              </div>
            )}

            <div className="card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Commandes recentes</h2>
              <div style={{ display: 'grid', gap: '0.9rem' }}>
                {dashboard.commandesRecentes.map((order) => (
                  <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                    <div>
                      <p style={{ fontWeight: 700, color: 'var(--text-1)' }}>{order.numeroCommande}</p>
                      <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                        {new Date(order.dateCommande).toLocaleDateString('fr-FR')} | {order.customerNom}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                      <OrderStatusBadge status={order.statut} />
                      <Link href={`/commandes/${order.id}`} className="btn-ghost" style={{ textDecoration: 'none', padding: '0.45rem 0.7rem', fontSize: '0.8rem' }}>
                        Details
                      </Link>
                      <strong style={{ color: 'var(--text-1)' }}>{order.totalTTC.toFixed(2)} DT</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="card" style={{ padding: '1.1rem', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Catalogue vendeur</h2>
                <p style={{ color: 'var(--text-3)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{productsPage?.totalElements ?? 0} produit(s)</p>
              </div>
              <Link href="/dashboard/nouveau-produit" className="btn-ghost" style={{ textDecoration: 'none' }}>
                <Plus size={16} />
                Ajouter un produit
              </Link>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Produit', 'Prix', 'Stock', 'Ventes', 'Statut', 'Actions'].map((head) => (
                    <th key={head} style={{ textAlign: 'left', padding: '0.9rem', color: 'var(--text-3)', fontSize: '0.76rem', fontFamily: 'Syne,sans-serif', letterSpacing: '0.08em' }}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {productsPage?.content.map((product) => (
                  <tr key={product.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.95rem 0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '14px', overflow: 'hidden', background: 'var(--bg-2)', flexShrink: 0 }}>
                          <img src={product.images[0] || 'https://via.placeholder.com/60/f6efe4/c96f4a?text=?'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div>
                          <p style={{ fontWeight: 700, color: 'var(--text-1)' }}>{product.nom}</p>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-3)' }}>{product.categories.map((item) => item.nom).join(', ') || 'Sans categorie'}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '0.95rem 0.9rem', color: 'var(--text-1)', fontWeight: 700 }}>{product.prix.toFixed(2)} DT</td>
                    <td style={{ padding: '0.95rem 0.9rem', color: product.stock <= 5 ? 'var(--red)' : 'var(--text-1)', fontWeight: 700 }}>{product.stock}</td>
                    <td style={{ padding: '0.95rem 0.9rem', color: 'var(--text-2)' }}>{product.nombreVentes}</td>
                    <td style={{ padding: '0.95rem 0.9rem' }}>
                      <span style={{ padding: '0.4rem 0.7rem', borderRadius: '999px', background: product.actif ? 'rgba(124,154,122,0.12)' : 'rgba(138,149,163,0.12)', color: product.actif ? 'var(--green)' : 'var(--text-3)', fontWeight: 700, fontSize: '0.78rem' }}>
                        {product.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td style={{ padding: '0.95rem 0.9rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link href={`/dashboard/produit/${product.id}`} className="btn-ghost" style={{ textDecoration: 'none', padding: '0.55rem 0.8rem' }}>
                          <Pencil size={14} />
                        </Link>
                        {product.actif && (
                          <button className="btn-danger" type="button" style={{ padding: '0.55rem 0.8rem' }} onClick={() => deactivate.mutate(product.id)}>
                            <EyeOff size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="card" style={{ padding: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <ShoppingBag size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Commandes recues</h2>
            </div>
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {ordersPage?.content?.map((order: any) => (
                <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '1rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'rgba(255,253,249,0.74)', flexWrap: 'wrap' }}>
                  <div>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{order.numeroCommande}</p>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                      {order.customerNom} | {new Date(order.dateCommande).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <strong style={{ color: 'var(--text-1)' }}>{order.totalTTC.toFixed(2)} DT</strong>
                    <OrderStatusBadge status={order.statut} />
                    <Link href={`/commandes/${order.id}`} className="btn-ghost" style={{ textDecoration: 'none', padding: '0.45rem 0.7rem', fontSize: '0.8rem' }}>
                      Voir
                    </Link>
                    <OrderStatusActions orderId={order.id} status={order.statut} onUpdated={() => {
                      qc.invalidateQueries({ queryKey: ['sellerOrders'] });
                      qc.invalidateQueries({ queryKey: ['sellerDashboard'] });
                    }} compact />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
