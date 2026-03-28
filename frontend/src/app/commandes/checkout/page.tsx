'use client';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/hooks/useCartStore';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Address } from '@/types';
import { MapPin, Plus, CheckCircle, CreditCard, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const { cart, fetchCart, clearCart } = useCartStore();
  const { isAuthenticated, user, initFromCookies } = useAuthStore();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderNum, setOrderNum] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ rue: '', ville: '', codePostal: '', pays: 'Tunisie', principal: false });

  useEffect(() => {
    initFromCookies();
  }, [initFromCookies]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (user && user.role !== 'CUSTOMER') {
      router.push('/');
      return;
    }

    fetchCart();
    api.get('/api/users/me/addresses').then(({ data }) => {
      setAddresses(data.data);
      const principal = data.data.find((a: Address) => a.principal);
      if (principal) setSelectedAddress(principal.id);
    });
  }, [isAuthenticated, user, fetchCart, router]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/api/users/me/addresses', newAddress);
      setAddresses((prev) => [...prev, data.data]);
      setSelectedAddress(data.data.id);
      setShowAddAddress(false);
      toast.success('Adresse ajoutee');
    } catch {
      toast.error("Erreur lors de l'ajout de l'adresse");
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Selectionnez une adresse de livraison');
      return;
    }
    setPlacing(true);
    try {
      const { data } = await api.post('/api/orders', { addressId: selectedAddress });
      setOrderNum(data.data.numeroCommande);
      setSuccess(true);
      clearCart();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Erreur lors du passage de la commande');
    } finally {
      setPlacing(false);
    }
  };

  if (success) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto', padding: '3rem 1.5rem 4rem' }}>
          <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
            <div style={{ width: '88px', height: '88px', borderRadius: '50%', background: 'rgba(124,154,122,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.4rem' }}>
              <CheckCircle size={42} color="var(--green)" />
            </div>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green)', letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.5rem' }}>COMMANDE CONFIRMEE</p>
            <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.2rem', color: 'var(--text-1)', marginBottom: '0.8rem' }}>Merci pour votre achat</h1>
            <p style={{ color: 'var(--text-2)', lineHeight: 1.7, marginBottom: '0.8rem' }}>Votre commande a ete transmise avec succes et sera visible dans votre espace commandes.</p>
            <p style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, color: 'var(--accent)', marginBottom: '2rem' }}>{orderNum}</p>
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => router.push('/commandes')} className="btn-primary">Mes commandes</button>
              <button onClick={() => router.push('/catalogue')} className="btn-ghost">Continuer mes achats</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: '88px' }}>
      <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        <div style={{ marginBottom: '1.8rem' }}>
          <Link href="/panier" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', color: 'var(--text-2)', fontWeight: 600, marginBottom: '0.9rem' }}>
            <ArrowLeft size={16} />
            Retour au panier
          </Link>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em', fontFamily: 'Syne,sans-serif', marginBottom: '0.4rem' }}>CHECKOUT</p>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.2rem', color: 'var(--text-1)', letterSpacing: '-0.04em' }}>Finaliser la commande</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(320px, 0.9fr)', gap: '1.4rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <section className="card" style={{ padding: '1.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <MapPin size={18} color="var(--accent)" />
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Adresse de livraison</h2>
              </div>

              {addresses.length === 0 && !showAddAddress && (
                <p style={{ color: 'var(--text-3)', fontSize: '0.92rem' }}>Aucune adresse enregistree. Ajoute-en une pour continuer.</p>
              )}

              <div style={{ display: 'grid', gap: '0.85rem' }}>
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    style={{
                      display: 'block',
                      cursor: 'pointer',
                      padding: '1rem',
                      borderRadius: '16px',
                      border: selectedAddress === addr.id ? '1px solid rgba(201,111,74,0.28)' : '1px solid var(--border)',
                      background: selectedAddress === addr.id ? 'rgba(201,111,74,0.08)' : 'rgba(255,253,249,0.76)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '0.8rem' }}>
                      <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} style={{ marginTop: '0.25rem' }} />
                      <div>
                        <p style={{ color: 'var(--text-1)', fontWeight: 700 }}>{addr.rue}</p>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{addr.ville}, {addr.codePostal}, {addr.pays}</p>
                        {addr.principal && (
                          <span style={{ display: 'inline-flex', marginTop: '0.55rem', padding: '0.3rem 0.65rem', borderRadius: '999px', background: 'rgba(124,154,122,0.12)', color: 'var(--green)', fontWeight: 700, fontSize: '0.75rem' }}>
                            Principale
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              <button onClick={() => setShowAddAddress(!showAddAddress)} className="btn-ghost" style={{ marginTop: '1rem' }}>
                <Plus size={16} />
                Ajouter une adresse
              </button>
            </section>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="card" style={{ padding: '1.4rem', borderStyle: 'dashed' }}>
                <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.05rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Nouvelle adresse</h3>
                <div style={{ display: 'grid', gap: '0.9rem' }}>
                  {[
                    { key: 'rue', label: 'Rue', placeholder: '12 Rue de la Republique' },
                    { key: 'ville', label: 'Ville', placeholder: 'Tunis' },
                    { key: 'codePostal', label: 'Code postal', placeholder: '1000' },
                    { key: 'pays', label: 'Pays', placeholder: 'Tunisie' },
                  ].map(({ key, label, placeholder }) => (
                    <label key={key}>
                      <span style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-2)', fontWeight: 600 }}>{label}</span>
                      <input
                        required
                        className="input"
                        placeholder={placeholder}
                        value={(newAddress as any)[key]}
                        onChange={(e) => setNewAddress((prev) => ({ ...prev, [key]: e.target.value }))}
                      />
                    </label>
                  ))}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-2)', fontSize: '0.95rem' }}>
                    <input type="checkbox" checked={newAddress.principal} onChange={(e) => setNewAddress((prev) => ({ ...prev, principal: e.target.checked }))} />
                    Definir comme adresse principale
                  </label>
                  <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn-primary">Ajouter</button>
                    <button type="button" className="btn-ghost" onClick={() => setShowAddAddress(false)}>Annuler</button>
                  </div>
                </div>
              </form>
            )}
          </div>

          <aside className="card" style={{ padding: '1.4rem', height: 'fit-content', position: 'sticky', top: '102px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <CreditCard size={18} color="var(--accent)" />
              <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.1rem', color: 'var(--text-1)' }}>Recapitulatif</h2>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {cart?.lignes.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <p style={{ color: 'var(--text-1)', fontWeight: 700, fontSize: '0.95rem' }}>{item.productNom}</p>
                    {item.variantLabel && <p style={{ color: 'var(--text-3)', fontSize: '0.82rem', marginTop: '0.2rem' }}>{item.variantLabel}</p>}
                    <p style={{ color: 'var(--text-3)', fontSize: '0.82rem', marginTop: '0.2rem' }}>x {item.quantite}</p>
                  </div>
                  <strong style={{ color: 'var(--text-1)' }}>{item.sousTotal.toFixed(2)} DT</strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1rem', display: 'grid', gap: '0.7rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}>
                <span>Sous-total</span>
                <span>{cart?.sousTotal.toFixed(2)} DT</span>
              </div>
              {(cart?.remiseCoupon ?? 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                  <span>Remise coupon</span>
                  <span>-{cart?.remiseCoupon.toFixed(2)} DT</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}>
                <span>Livraison</span>
                <span>{cart?.fraisLivraison.toFixed(2)} DT</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-1)', fontWeight: 800, fontFamily: 'Syne,sans-serif', fontSize: '1.08rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border)' }}>
                <span>Total TTC</span>
                <span>{cart?.totalTTC.toFixed(2)} DT</span>
              </div>
            </div>

            <div style={{ marginTop: '1.2rem', padding: '0.95rem 1rem', borderRadius: '16px', background: 'rgba(201,111,74,0.08)', border: '1px solid rgba(201,111,74,0.12)', color: 'var(--accent)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Paiement simule. Aucune transaction reelle n'est effectuee pendant cette etape.
            </div>

            <button onClick={handlePlaceOrder} disabled={placing || !selectedAddress} className="btn-primary" style={{ width: '100%', marginTop: '1.2rem' }}>
              {placing ? 'Traitement...' : `Confirmer et payer ${cart?.totalTTC.toFixed(2) ?? '0.00'} DT`}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
