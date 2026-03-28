'use client';
import { Product } from '@/types';
import Link from 'next/link';
import { Star, ShoppingBag, TrendingUp } from 'lucide-react';
import { useCartStore } from '@/hooks/useCartStore';
import { useAuthStore } from '@/hooks/useAuthStore';
import toast from 'react-hot-toast';
import { useState } from 'react';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [adding, setAdding] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Connectez-vous pour ajouter au panier');
      return;
    }

    if (user?.role !== 'CUSTOMER') {
      toast.error('Le panier est reserve aux clients');
      return;
    }

    if (product.variantes.length > 0) {
      window.location.href = `/produit/${product.id}`;
      return;
    }

    setAdding(true);
    try {
      await addItem(product.id, 1);
      toast.success('Produit ajoute au panier');
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setAdding(false);
    }
  };

  const prix = product.enPromotion ? product.prixPromo! : product.prix;
  const image = product.images[0] || 'https://via.placeholder.com/400x300/f6efe4/c96f4a?text=ShopFlow';

  return (
    <Link href={`/produit/${product.id}`} style={{ textDecoration: 'none', display: 'block', height: '100%' }}>
      <div
        className="card"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          overflow: 'hidden',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
          borderColor: hovered ? 'var(--border-hover)' : 'var(--border)',
          boxShadow: hovered ? 'var(--shadow-soft)' : 'var(--shadow-card)',
        }}
      >
        <div style={{ position: 'relative', overflow: 'hidden', background: 'var(--bg-2)', aspectRatio: '4/3' }}>
          <img
            src={image}
            alt={product.nom}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.45s ease',
              transform: hovered ? 'scale(1.04)' : 'scale(1)',
            }}
          />

          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(31,41,55,0) 45%, rgba(31,41,55,0.14) 100%)' }} />

          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {product.enPromotion && (
              <span style={{ padding: '5px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: 'linear-gradient(135deg, var(--accent), var(--accent-strong))', color: 'white', fontFamily: 'Syne,sans-serif' }}>
                -{Math.round(product.pourcentageRemise || 0)}%
              </span>
            )}
            {product.nombreVentes > 100 && (
              <span style={{ padding: '5px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, background: 'rgba(124, 154, 122, 0.12)', color: 'var(--green)', border: '1px solid rgba(124, 154, 122, 0.16)', fontFamily: 'Syne,sans-serif', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={10} /> Top
              </span>
            )}
          </div>

          {product.stock === 0 && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(248, 241, 231, 0.76)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}>
              <span style={{ padding: '8px 16px', borderRadius: '999px', fontSize: '12px', fontWeight: 700, background: 'rgba(255,253,249,0.94)', color: 'var(--text-2)', border: '1px solid var(--border)', fontFamily: 'Syne,sans-serif' }}>
                Rupture de stock
              </span>
            </div>
          )}
        </div>

        <div style={{ padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
          <p style={{ fontSize: '0.73rem', color: 'var(--text-3)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {product.nomBoutique || product.sellerNom}
          </p>

          <h3
            style={{
              fontFamily: 'Syne,sans-serif',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--text-1)',
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.nom}
          </h3>

          {product.noteMoyenne && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={11}
                    color={i <= Math.round(product.noteMoyenne!) ? 'var(--gold)' : '#d7d2c7'}
                    fill={i <= Math.round(product.noteMoyenne!) ? 'var(--gold)' : 'none'}
                  />
                ))}
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>{product.noteMoyenne.toFixed(1)}</span>
            </div>
          )}

          <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: '0.75rem' }}>
            <div>
              <p style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-1)' }}>
                {prix.toFixed(2)} <span style={{ fontSize: '0.76rem', color: 'var(--text-3)', fontWeight: 500 }}>DT</span>
              </p>
              {product.enPromotion && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', textDecoration: 'line-through' }}>{product.prix.toFixed(2)} DT</p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
              style={{
                minWidth: '44px',
                height: '44px',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: hovered && product.stock > 0 ? 'linear-gradient(135deg, var(--accent), var(--accent-strong))' : 'rgba(201, 111, 74, 0.1)',
                border: '1px solid rgba(201, 111, 74, 0.16)',
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.25s ease',
                opacity: product.stock === 0 ? 0.4 : 1,
                transform: adding ? 'scale(0.96)' : 'scale(1)',
                color: hovered && product.stock > 0 ? 'white' : 'var(--accent)',
                flexShrink: 0,
              }}
            >
              <ShoppingBag size={17} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
