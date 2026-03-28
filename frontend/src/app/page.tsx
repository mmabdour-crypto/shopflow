'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import Link from 'next/link';
import { Product, Category } from '@/types';
import { ArrowRight, Sparkles, TrendingUp, Tag, Truck, Shield, RotateCcw, Store } from 'lucide-react';

function SkeletonCard() {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div className="skeleton" style={{ aspectRatio: '4/3' }} />
      <div style={{ padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="skeleton" style={{ height: '10px', width: '34%' }} />
        <div className="skeleton" style={{ height: '16px', width: '80%' }} />
        <div className="skeleton" style={{ height: '16px', width: '56%' }} />
        <div className="skeleton" style={{ height: '34px', width: '48%', marginTop: '8px' }} />
      </div>
    </div>
  );
}

const featureItems = [
  { icon: Truck, label: 'Livraison rapide', desc: 'Expedition suivie dans tout le pays' },
  { icon: Shield, label: 'Paiement securise', desc: 'Transactions protegees et fiables' },
  { icon: RotateCcw, label: 'Retours faciles', desc: 'Process simple sous 14 jours' },
  { icon: Store, label: 'Vendeurs verifies', desc: 'Boutiques selectionnees avec soin' },
];

export default function HomePage() {
  const { data: topProducts, isLoading: loadingTop } = useQuery({
    queryKey: ['topSelling'],
    queryFn: async () => {
      const { data } = await api.get('/api/products/top-selling');
      return data.data as Product[];
    },
  });

  const { data: newProducts, isLoading: loadingNew } = useQuery({
    queryKey: ['newProducts'],
    queryFn: async () => {
      const { data } = await api.get('/api/products?size=8&sort=dateCreation');
      return data.data.content as Product[];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/api/categories');
      return data.data as Category[];
    },
  });

  return (
    <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
      <section style={{ padding: '2rem 1.5rem 1rem' }}>
        <div
          className="noise-bg"
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(255,253,249,0.92), rgba(246,239,228,0.98))',
            border: '1px solid var(--border)',
            borderRadius: '32px',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-soft)',
          }}
        >
          <div
            style={{
              position: 'relative',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
              padding: 'clamp(2rem, 5vw, 4rem)',
              alignItems: 'center',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', top: '-5%', right: '5%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(201, 111, 74, 0.16), transparent 65%)' }} />
              <div style={{ position: 'absolute', bottom: '-12%', left: '-4%', width: '320px', height: '320px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124, 154, 122, 0.14), transparent 70%)' }} />
            </div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '999px',
                  background: 'rgba(201, 111, 74, 0.1)',
                  border: '1px solid rgba(201, 111, 74, 0.14)',
                  marginBottom: '1.5rem',
                }}
              >
                <Sparkles size={14} color="var(--accent)" />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'Syne,sans-serif', letterSpacing: '0.08em' }}>
                  MARKETPLACE PREMIUM
                </span>
              </div>

              <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 'clamp(2.8rem, 6vw, 5.1rem)', lineHeight: 0.98, letterSpacing: '-0.05em', color: 'var(--text-1)' }}>
                Trouvez des produits
                <br />
                <span className="gradient-text">bien presentes, bien choisis</span>
              </h1>

              <p style={{ marginTop: '1.4rem', maxWidth: '560px', fontSize: '1.05rem', lineHeight: 1.75, color: 'var(--text-2)' }}>
                ShopFlow rassemble des boutiques fiables, un catalogue fluide et une experience d'achat plus claire. Le design met les produits en avant sans surcharge visuelle.
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '2rem' }}>
                <Link href="/catalogue" className="btn-primary" style={{ textDecoration: 'none' }}>
                  Explorer le catalogue <ArrowRight size={18} />
                </Link>
                <Link href="/auth/register" className="btn-ghost" style={{ textDecoration: 'none' }}>
                  Ouvrir une boutique
                </Link>
              </div>

              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                {[
                  { value: '300+', label: 'produits explores' },
                  { value: '24h', label: 'sur les meilleures offres' },
                  { value: '4.8/5', label: 'satisfaction moyenne' },
                ].map((item) => (
                  <div key={item.label}>
                    <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.04em' }}>{item.value}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-3)', marginTop: '0.2rem' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div
                className="card"
                style={{
                  padding: '1.25rem',
                  borderRadius: '30px',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.75), rgba(246,239,228,0.95))',
                }}
              >
                <div style={{ borderRadius: '24px', overflow: 'hidden', background: 'linear-gradient(180deg, #efe1d2, #f8f1e7)', padding: '1.1rem' }}>
                  <img
                    src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80"
                    alt="Selection premium"
                    style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '20px' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.9rem', marginTop: '1rem' }}>
                  {[
                    { title: 'Selection du jour', value: 'Mode, maison, tech' },
                    { title: 'Promotions', value: 'Offres claires et visibles' },
                    { title: 'Fiches produit', value: 'Lecture plus rapide' },
                    { title: 'Conversion', value: 'CTA mieux places' },
                  ].map((item) => (
                    <div key={item.title} style={{ padding: '0.95rem', borderRadius: '18px', background: 'rgba(255,253,249,0.82)', border: '1px solid var(--border)' }}>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginBottom: '0.35rem' }}>{item.title}</p>
                      <p style={{ fontFamily: 'Syne,sans-serif', fontSize: '0.95rem', color: 'var(--text-1)', fontWeight: 700 }}>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '1rem 1.5rem 0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {featureItems.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="card" style={{ padding: '1.15rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div style={{ width: '46px', height: '46px', borderRadius: '16px', background: 'rgba(201, 111, 74, 0.1)', border: '1px solid rgba(201, 111, 74, 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={18} color="var(--accent)" />
              </div>
              <div>
                <p style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, color: 'var(--text-1)' }}>{label}</p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-3)', marginTop: '0.2rem', lineHeight: 1.5 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '4.5rem 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '4.5rem' }}>
        {categories && categories.length > 0 && (
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <div>
                <p style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem' }}>PARCOURIR</p>
                <h2 className="section-title">Categories populaires</h2>
              </div>
              <p style={{ color: 'var(--text-3)', maxWidth: '420px', lineHeight: 1.6 }}>
                Une navigation plus simple commence par des categories visuellement legeres et faciles a scanner.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              {categories.map((cat, index) => {
                const accents = [
                  { bg: 'rgba(201, 111, 74, 0.1)', border: 'rgba(201, 111, 74, 0.14)', color: 'var(--accent)' },
                  { bg: 'rgba(124, 154, 122, 0.12)', border: 'rgba(124, 154, 122, 0.15)', color: 'var(--green)' },
                  { bg: 'rgba(212, 166, 58, 0.12)', border: 'rgba(212, 166, 58, 0.18)', color: 'var(--gold)' },
                ];
                const theme = accents[index % accents.length];
                return (
                  <Link
                    key={cat.id}
                    href={`/catalogue?categoryId=${cat.id}`}
                    style={{
                      textDecoration: 'none',
                      padding: '0.85rem 1.2rem',
                      borderRadius: '999px',
                      background: theme.bg,
                      border: `1px solid ${theme.border}`,
                      color: theme.color,
                      fontWeight: 700,
                      fontFamily: 'Syne,sans-serif',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {cat.nom}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section
          className="card"
          style={{
            padding: 'clamp(1.5rem, 4vw, 2.6rem)',
            background: 'linear-gradient(135deg, rgba(201,111,74,0.08), rgba(212,166,58,0.12), rgba(124,154,122,0.12))',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '999px', background: 'rgba(255,253,249,0.78)', border: '1px solid rgba(201, 111, 74, 0.15)', marginBottom: '1rem' }}>
              <Tag size={13} color="var(--accent)" />
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'Syne,sans-serif', letterSpacing: '0.08em' }}>OFFRE DU MOMENT</span>
            </div>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>
              Soldes elegantes jusqu'a <span style={{ color: 'var(--accent)' }}>-40%</span>
            </h3>
            <p style={{ color: 'var(--text-2)', marginTop: '0.7rem', lineHeight: 1.7, maxWidth: '560px' }}>
              Le nouveau theme met mieux en avant les promotions, les codes et les appels a l'action sans casser la lisibilite du catalogue.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'start', gap: '0.8rem' }}>
            <div style={{ padding: '0.85rem 1.1rem', borderRadius: '16px', background: 'rgba(255,253,249,0.9)', border: '1px solid var(--border)', fontFamily: 'Syne,sans-serif', color: 'var(--text-1)', fontWeight: 700 }}>
              Code promo: SOLDES25
            </div>
            <Link href="/catalogue" className="btn-primary" style={{ textDecoration: 'none' }}>
              Voir les offres <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.7rem' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <TrendingUp size={13} /> POPULAIRES
              </p>
              <h2 className="section-title">Meilleures ventes</h2>
            </div>
            <Link href="/catalogue?sort=popularite" style={{ textDecoration: 'none', color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              Voir tout <ArrowRight size={15} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {loadingTop ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />) : topProducts?.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.7rem' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--green)', fontWeight: 700, letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Sparkles size={13} /> NOUVEAUTES
              </p>
              <h2 className="section-title">Recemment ajoutes</h2>
            </div>
            <Link href="/catalogue" style={{ textDecoration: 'none', color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
              Tout voir <ArrowRight size={15} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
            {loadingNew ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />) : newProducts?.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
