'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import { AdminDashboard, Category, CategoryPayload, Page, User } from '@/types';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import OrderStatusActions from '@/components/order/OrderStatusActions';
import { Users, Package, ShoppingCart, DollarSign, FolderTree, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="card" style={{ padding: '1.35rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', fontWeight: 700, fontFamily: 'Syne,sans-serif', letterSpacing: '0.08em' }}>{label}</p>
        <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: `${color}18`, border: `1px solid ${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} color={color} />
        </div>
      </div>
      <p style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.9rem', color: 'var(--text-1)', fontWeight: 800 }}>{value}</p>
      {sub && <p style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{sub}</p>}
    </div>
  );
}

export default function AdminPage() {
  const { user, isAuthenticated, initFromCookies } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [categoryForm, setCategoryForm] = useState<CategoryPayload>({ nom: '', description: '', parentId: null });

  useEffect(() => {
    initFromCookies();
  }, [initFromCookies]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (user && user.role !== 'ADMIN') router.push('/');
  }, [isAuthenticated, user, router]);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const { data } = await api.get('/api/dashboard/admin');
      return data.data as AdminDashboard;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const { data: usersPage } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const { data } = await api.get('/api/users?size=50');
      return data.data as Page<User>;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/api/categories');
      return data.data as Category[];
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const { data: ordersPage } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const { data } = await api.get('/api/orders?size=50');
      return data.data;
    },
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const toggleUserMutation = useMutation({
    mutationFn: (id: number) => api.put(`/api/users/${id}/toggle-active`),
    onSuccess: () => {
      toast.success('Statut utilisateur mis a jour');
      qc.invalidateQueries({ queryKey: ['adminUsers'] });
    },
    onError: () => toast.error("Impossible de modifier l'utilisateur"),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (payload: CategoryPayload) => api.post('/api/categories', payload),
    onSuccess: () => {
      toast.success('Categorie creee');
      qc.invalidateQueries({ queryKey: ['categories'] });
      setCategoryForm({ nom: '', description: '', parentId: null });
    },
    onError: () => toast.error('Impossible de creer la categorie'),
  });

  if (isLoading) {
    return (
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '6rem 1.5rem 4rem' }}>
        <div className="card" style={{ height: '220px' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem 4rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem' }}>ADMINISTRATION</p>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.2rem', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>Vue globale de ShopFlow</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <StatCard icon={DollarSign} label="CA GLOBAL" value={`${(dashboard?.chiffreAffairesGlobal || 0).toFixed(0)} DT`} color="var(--green)" />
          <StatCard icon={ShoppingCart} label="COMMANDES" value={dashboard?.nombreCommandesTotal || 0} sub={`${dashboard?.nombreCommandesEnAttente || 0} en attente`} color="var(--accent)" />
          <StatCard icon={Users} label="UTILISATEURS" value={dashboard?.nombreUtilisateurs || 0} color="var(--gold)" />
          <StatCard icon={Package} label="PRODUITS" value={dashboard?.nombreProduits || 0} color="var(--red)" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(330px, 0.9fr)', gap: '1.4rem' }}>
          <section className="card" style={{ padding: '1.35rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Commandes recentes</h2>
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {dashboard?.commandesRecentes.map((order) => (
                <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', paddingBottom: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{order.numeroCommande}</p>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                      {order.customerNom} | {new Date(order.dateCommande).toLocaleDateString('fr-FR')}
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
          </section>

          <section className="card" style={{ padding: '1.35rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Top produits</h2>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {dashboard?.topProduits.map((product, index) => (
                <div key={product.id} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.8rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'rgba(255,253,249,0.72)' }}>
                  <span style={{ width: '22px', color: 'var(--text-3)', fontWeight: 700 }}>#{index + 1}</span>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', overflow: 'hidden', background: 'var(--bg-2)', flexShrink: 0 }}>
                    <img src={product.images[0] || 'https://via.placeholder.com/60/f6efe4/c96f4a?text=?'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.nom}</p>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>{product.nombreVentes} ventes</p>
                  </div>
                  <strong style={{ color: 'var(--text-1)' }}>{product.prix.toFixed(0)} DT</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(330px, 0.9fr)', gap: '1.4rem' }}>
          <section className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <Users size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Utilisateurs</h2>
            </div>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {usersPage?.content.map((member) => (
                <div key={member.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', padding: '0.95rem 1rem', borderRadius: '16px', border: '1px solid var(--border)', background: 'rgba(255,253,249,0.72)' }}>
                  <div>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{member.prenom} {member.nom}</p>
                    <p style={{ color: 'var(--text-3)', fontSize: '0.86rem', marginTop: '0.25rem' }}>{member.email}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
                    <span style={{ padding: '0.35rem 0.7rem', borderRadius: '999px', background: 'rgba(201,111,74,0.08)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.78rem' }}>{member.role}</span>
                    <button className={member.actif ? 'btn-danger' : 'btn-ghost'} type="button" onClick={() => toggleUserMutation.mutate(member.id)}>
                      {member.actif ? 'Desactiver' : 'Reactiver'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <FolderTree size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Categories</h2>
            </div>

            <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
              {categories?.map((category) => (
                <div key={category.id} style={{ padding: '0.9rem 1rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'rgba(255,253,249,0.72)' }}>
                  <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{category.nom}</p>
                  {category.description && <p style={{ color: 'var(--text-3)', fontSize: '0.86rem', marginTop: '0.25rem' }}>{category.description}</p>}
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1rem', color: 'var(--text-1)', marginBottom: '0.9rem' }}>Ajouter une categorie</h3>
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                <input className="input" placeholder="Nom de la categorie" value={categoryForm.nom} onChange={(e) => setCategoryForm({ ...categoryForm, nom: e.target.value })} />
                <textarea className="input" rows={4} placeholder="Description" value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} style={{ resize: 'vertical' }} />
                <select className="input" value={categoryForm.parentId ?? ''} onChange={(e) => setCategoryForm({ ...categoryForm, parentId: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">Sans parent</option>
                  {categories?.map((category) => (
                    <option key={category.id} value={category.id}>{category.nom}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    if (!categoryForm.nom.trim()) {
                      toast.error('Le nom de categorie est obligatoire');
                      return;
                    }
                    createCategoryMutation.mutate(categoryForm);
                  }}
                >
                  <Plus size={16} />
                  Creer la categorie
                </button>
              </div>
            </div>
          </section>
        </div>

        <section className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <ShoppingCart size={18} color="var(--accent)" />
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Gestion complete des commandes</h2>
          </div>
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {ordersPage?.content?.map((order: any) => (
              <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', padding: '1rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'rgba(255,253,249,0.72)' }}>
                <div>
                  <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{order.numeroCommande}</p>
                  <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                    {order.customerNom} | {new Date(order.dateCommande).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <strong style={{ color: 'var(--text-1)' }}>{order.totalTTC.toFixed(2)} DT</strong>
                  <OrderStatusBadge status={order.statut} />
                  <Link href={`/commandes/${order.id}`} className="btn-ghost" style={{ textDecoration: 'none', padding: '0.45rem 0.7rem', fontSize: '0.8rem' }}>
                    Voir
                  </Link>
                  <OrderStatusActions
                    orderId={order.id}
                    status={order.statut}
                    compact
                    onUpdated={() => {
                      qc.invalidateQueries({ queryKey: ['adminOrders'] });
                      qc.invalidateQueries({ queryKey: ['adminDashboard'] });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
