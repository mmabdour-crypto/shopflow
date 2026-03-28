'use client';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/hooks/useCartStore';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Trash2, ShoppingBag, Tag, Minus, Plus, ArrowRight, X } from 'lucide-react';

export default function PanierPage() {
  const { cart, fetchCart, updateItem, removeItem, applyCoupon, removeCoupon, loading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    fetchCart();
  }, [isAuthenticated, fetchCart, router]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try { await applyCoupon(couponCode.trim().toUpperCase()); toast.success('Coupon appliqué !'); setCouponCode(''); }
    catch (e: any) { toast.error(e?.response?.data?.message || 'Code promo invalide'); }
    finally { setApplyingCoupon(false); }
  };

  if (loading) return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{display:'flex',flexDirection:'column',gap:'16px',width:'100%',maxWidth:'700px',padding:'2rem'}}>
        {[1,2,3].map(i=><div key={i} className="skeleton" style={{height:'100px',borderRadius:'16px'}}/>)}
      </div>
    </div>
  );

  if (!cart || cart.lignes.length === 0) return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{textAlign:'center',padding:'3rem'}}>
        <div style={{width:'100px',height:'100px',borderRadius:'50%',background:'rgba(108,99,255,0.1)',border:'1px solid rgba(108,99,255,0.2)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 2rem'}}>
          <ShoppingBag size={40} color="rgba(108,99,255,0.5)" />
        </div>
        <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.75rem',color:'var(--text-1)',marginBottom:'12px'}}>Votre panier est vide</h2>
        <p style={{color:'var(--text-3)',marginBottom:'2rem',fontSize:'0.95rem'}}>Explorez notre catalogue et ajoutez vos produits préférés</p>
        <Link href="/catalogue" className="btn-primary" style={{textDecoration:'none',display:'inline-flex',alignItems:'center',gap:'8px'}}>
          Commencer mes achats <ArrowRight size={17}/>
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px'}}>
      <div style={{maxWidth:'1200px',margin:'0 auto',padding:'3rem 1.5rem'}}>
        <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2.2rem',color:'var(--text-1)',letterSpacing:'-0.03em',marginBottom:'2rem'}}>
          Mon panier <span style={{color:'var(--text-3)',fontSize:'1.2rem',fontWeight:500}}>({cart.lignes.length})</span>
        </h1>

        <div style={{display:'grid',gridTemplateColumns:'1fr',gap:'1.5rem'}} className="lg:grid-cols-3-auto">
          <div style={{display:'grid',gap:'1.5rem',gridTemplateColumns:'2fr 1fr',alignItems:'start'}} className="cart-layout">
            {/* Items */}
            <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
              {cart.lignes.map(item => (
                <div key={item.id} style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'18px',padding:'1.25rem',display:'flex',gap:'1rem',transition:'border-color 0.2s'}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.12)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
                  <div style={{width:'80px',height:'80px',borderRadius:'12px',overflow:'hidden',background:'var(--bg-2)',flexShrink:0}}>
                    <img src={item.productImage||'https://via.placeholder.com/80/16161f/6c63ff?text=?'} alt={item.productNom} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <Link href={`/produit/${item.productId}`} style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.95rem',color:'var(--text-1)',textDecoration:'none',display:'-webkit-box',WebkitLineClamp:1,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                      {item.productNom}
                    </Link>
                    {item.variantLabel && <p style={{fontSize:'12px',color:'var(--text-3)',marginTop:'2px'}}>{item.variantLabel}</p>}
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'12px',flexWrap:'wrap',gap:'8px'}}>
                      <div style={{display:'flex',alignItems:'center',borderRadius:'10px',overflow:'hidden',border:'1px solid rgba(255,255,255,0.07)'}}>
                        <button onClick={()=>item.quantite>1?updateItem(item.id,item.quantite-1):removeItem(item.id)}
                          style={{width:'32px',height:'32px',display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(255,255,255,0.03)',border:'none',cursor:'pointer',color:'var(--text-2)',transition:'all 0.15s'}}
                          onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.08)';}}
                          onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.03)';}}>
                          <Minus size={13}/>
                        </button>
                        <span style={{padding:'0 14px',fontSize:'14px',fontWeight:700,color:'var(--text-1)',fontFamily:'Syne,sans-serif'}}>{item.quantite}</span>
                        <button onClick={()=>updateItem(item.id,item.quantite+1)} disabled={item.quantite>=item.stockDisponible}
                          style={{width:'32px',height:'32px',display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(255,255,255,0.03)',border:'none',cursor:item.quantite>=item.stockDisponible?'not-allowed':'pointer',color:item.quantite>=item.stockDisponible?'var(--text-3)':'var(--text-2)',transition:'all 0.15s'}}
                          onMouseEnter={e=>{if(item.quantite<item.stockDisponible)e.currentTarget.style.background='rgba(255,255,255,0.08)';}}
                          onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.03)';}}>
                          <Plus size={13}/>
                        </button>
                      </div>
                      <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                        <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1rem',color:'var(--text-1)'}}>{item.sousTotal.toFixed(2)} DT</span>
                        <button onClick={()=>removeItem(item.id)} style={{width:'30px',height:'30px',borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(255,77,109,0.08)',border:'1px solid rgba(255,77,109,0.2)',cursor:'pointer',color:'#ff4d6d',transition:'all 0.15s'}}
                          onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,77,109,0.18)';}}
                          onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,77,109,0.08)';}}>
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
              {/* Coupon */}
              <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'18px',padding:'1.25rem'}}>
                <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.95rem',color:'var(--text-1)',marginBottom:'12px',display:'flex',alignItems:'center',gap:'8px'}}>
                  <Tag size={16} color="#6c63ff"/> Code promo
                </h3>
                {cart.codeCoupon ? (
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 14px',borderRadius:'10px',background:'rgba(67,233,123,0.08)',border:'1px solid rgba(67,233,123,0.25)'}}>
                    <span style={{fontFamily:'monospace',fontWeight:700,fontSize:'0.9rem',color:'#43e97b'}}>{cart.codeCoupon}</span>
                    <button onClick={()=>removeCoupon()} style={{background:'none',border:'none',cursor:'pointer',color:'rgba(67,233,123,0.5)',padding:'2px',display:'flex',alignItems:'center'}}>
                      <X size={14}/>
                    </button>
                  </div>
                ) : (
                  <div style={{display:'flex',gap:'8px'}}>
                    <input type="text" placeholder="EX: BIENVENUE10" value={couponCode} onChange={e=>setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={e=>e.key==='Enter'&&handleApplyCoupon()}
                      style={{flex:1,background:'var(--bg-2)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'9px 12px',color:'var(--text-1)',fontFamily:'monospace',fontSize:'0.8rem',outline:'none',letterSpacing:'0.05em'}}/>
                    <button onClick={handleApplyCoupon} disabled={applyingCoupon}
                      style={{padding:'9px 14px',borderRadius:'10px',background:'rgba(108,99,255,0.15)',border:'1px solid rgba(108,99,255,0.3)',color:'#a78bfa',cursor:'pointer',fontSize:'0.8rem',fontWeight:600,fontFamily:'Syne,sans-serif',transition:'all 0.2s',whiteSpace:'nowrap'}}>
                      Appliquer
                    </button>
                  </div>
                )}
              </div>

              {/* Total */}
              <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'18px',padding:'1.5rem'}}>
                <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.95rem',color:'var(--text-1)',marginBottom:'16px'}}>Récapitulatif</h3>
                <div style={{display:'flex',flexDirection:'column',gap:'10px',fontSize:'0.875rem'}}>
                  <div style={{display:'flex',justifyContent:'space-between',color:'var(--text-2)'}}>
                    <span>Sous-total</span><span>{cart.sousTotal.toFixed(2)} DT</span>
                  </div>
                  {cart.remiseCoupon > 0 && (
                    <div style={{display:'flex',justifyContent:'space-between',color:'#43e97b'}}>
                      <span>Remise coupon</span><span>-{cart.remiseCoupon.toFixed(2)} DT</span>
                    </div>
                  )}
                  <div style={{display:'flex',justifyContent:'space-between',color:'var(--text-2)'}}>
                    <span>Livraison</span><span>{cart.fraisLivraison>0?`${cart.fraisLivraison.toFixed(2)} DT`:'Gratuit'}</span>
                  </div>
                  <div style={{height:'1px',background:'rgba(255,255,255,0.07)',margin:'4px 0'}}/>
                  <div style={{display:'flex',justifyContent:'space-between',fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.1rem',color:'var(--text-1)'}}>
                    <span>Total TTC</span><span>{cart.totalTTC.toFixed(2)} DT</span>
                  </div>
                </div>
                <Link href="/commandes/checkout" className="btn-primary" style={{textDecoration:'none',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',width:'100%',marginTop:'20px',padding:'14px'}}>
                  Commander <ArrowRight size={17}/>
                </Link>
                <Link href="/catalogue" style={{display:'block',textAlign:'center',marginTop:'10px',color:'var(--text-3)',fontSize:'0.8rem',textDecoration:'none',fontFamily:'DM Sans,sans-serif',transition:'color 0.2s'}}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--text-2)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--text-3)'}>
                  ← Continuer mes achats
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{`.cart-layout { grid-template-columns: 1fr; } @media (min-width: 900px) { .cart-layout { grid-template-columns: 1.8fr 1fr; } }`}</style>
    </div>
  );
}
