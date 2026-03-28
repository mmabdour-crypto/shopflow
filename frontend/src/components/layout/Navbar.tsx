'use client';
import Link from 'next/link';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useCartStore } from '@/hooks/useCartStore';
import { useEffect, useState } from 'react';
import { ShoppingBag, Menu, X, Zap, LayoutDashboard, Shield, ChevronDown, LogOut, Package } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout, initFromCookies } = useAuthStore();
  const { cart, fetchCart } = useCartStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    initFromCookies();
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [initFromCookies]);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'CUSTOMER') {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart, user?.role]);

  const cartCount = cart?.lignes.reduce((s, i) => s + i.quantite, 0) || 0;
  const canUseCart = !isAuthenticated || user?.role === 'CUSTOMER';

  const navStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    transition: 'all 0.4s ease',
    background: scrolled ? 'rgba(255, 252, 247, 0.82)' : 'transparent',
    backdropFilter: scrolled ? 'blur(18px)' : 'none',
    borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
  };

  return (
    <nav style={navStyle}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '74px' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', textDecoration: 'none' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                boxShadow: '0 12px 26px rgba(201, 111, 74, 0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={18} color="white" fill="white" />
            </div>
            <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              Shop<span style={{ color: 'var(--accent)' }}>Flow</span>
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} className="hidden md:flex">
            {[{ href: '/catalogue', label: 'Catalogue' }, { href: '/catalogue?sort=popularite', label: 'Tendances' }].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: 'var(--text-2)',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  fontFamily: 'DM Sans,sans-serif',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-1)';
                  e.currentTarget.style.background = 'rgba(255, 253, 249, 0.96)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-2)';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {label}
              </Link>
            ))}
            {isAuthenticated && user?.role === 'SELLER' && (
              <Link
                href="/dashboard"
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: 'var(--text-2)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: 'DM Sans,sans-serif',
                }}
              >
                <LayoutDashboard size={15} /> Dashboard
              </Link>
            )}
            {isAuthenticated && user?.role === 'ADMIN' && (
              <Link
                href="/admin"
                style={{
                  padding: '8px 16px',
                  borderRadius: '999px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: 'DM Sans,sans-serif',
                }}
              >
                <Shield size={15} /> Admin
              </Link>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {canUseCart && (
              <Link href="/panier" style={{ position: 'relative', display: 'block' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 10px 24px rgba(113, 83, 48, 0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--surface)';
                    e.currentTarget.style.borderColor = 'var(--border-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--surface-soft)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                >
                  <ShoppingBag size={17} color="var(--text-2)" />
                </div>
                {cartCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-6px',
                      minWidth: '20px',
                      height: '20px',
                      padding: '0 4px',
                      borderRadius: '10px',
                      fontSize: '11px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                      fontFamily: 'Syne,sans-serif',
                    }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {isAuthenticated ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px 6px 6px',
                    borderRadius: '14px',
                    background: 'var(--surface-soft)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 10px 24px rgba(113, 83, 48, 0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-3))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'white',
                      fontFamily: 'Syne,sans-serif',
                    }}
                  >
                    {user?.prenom?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden md:block" style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-1)', fontFamily: 'DM Sans,sans-serif' }}>
                    {user?.prenom}
                  </span>
                  <ChevronDown size={13} color="var(--text-3)" className="hidden md:block" />
                </button>
                {userMenuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: '210px',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '18px',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow-soft)',
                      zIndex: 100,
                    }}
                  >
                    <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)', fontFamily: 'Syne,sans-serif' }}>
                        {user?.prenom} {user?.nom}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '2px' }}>{user?.email}</p>
                    </div>
                    <Link
                      href="/commandes"
                      onClick={() => setUserMenuOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text-2)', textDecoration: 'none', transition: 'all 0.15s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-2)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <Package size={15} /> Mes commandes
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', fontSize: '0.875rem', color: 'var(--red)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(207, 92, 73, 0.08)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <LogOut size={15} /> Deconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link
                  href="/auth/login"
                  style={{ padding: '8px 14px', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-2)', textDecoration: 'none', borderRadius: '10px', transition: 'color 0.2s', fontFamily: 'DM Sans,sans-serif' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-1)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-2)')}
                >
                  Connexion
                </Link>
                <Link href="/auth/register" className="btn-primary" style={{ fontSize: '0.875rem', padding: '8px 18px', textDecoration: 'none' }}>
                  S'inscrire
                </Link>
              </div>
            )}

            <button
              className="md:hidden"
              style={{ width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-soft)', border: '1px solid var(--border)', cursor: 'pointer' }}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={17} color="var(--text-1)" /> : <Menu size={17} color="var(--text-2)" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ paddingBottom: '20px', paddingTop: '8px' }} className="md:hidden animate-fade-in">
            {[{ href: '/catalogue', label: 'Catalogue' }, { href: '/panier', label: 'Panier' }, { href: '/commandes', label: 'Mes commandes' }].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                style={{ display: 'block', padding: '12px 16px', borderRadius: '14px', fontSize: '0.9rem', color: 'var(--text-2)', textDecoration: 'none', fontFamily: 'DM Sans,sans-serif' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text-1)';
                  e.currentTarget.style.background = 'var(--surface-soft)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-2)';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
