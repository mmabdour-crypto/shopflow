'use client';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { Product, Review, Page } from '@/types';
import { useCartStore } from '@/hooks/useCartStore';
import { useAuthStore } from '@/hooks/useAuthStore';
import RatingStars from '@/components/ui/RatingStars';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { ShoppingBag, Package, Store, Tag, Star, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<number | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [userNote, setUserNote] = useState(0);
  const [commentaire, setCommentaire] = useState('');

  const { data: product, isLoading } = useQuery({
    queryKey:['product',id],
    queryFn: async () => { const { data } = await api.get(`/api/products/${id}`); return data.data as Product; },
  });
  const { data: reviewsPage, refetch: refetchReviews } = useQuery({
    queryKey:['reviews',id],
    queryFn: async () => { const { data } = await api.get(`/api/reviews/product/${id}?size=20`); return data.data as Page<Review>; },
  });

  if (isLoading) return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'3rem',maxWidth:'1100px',width:'100%',padding:'3rem 1.5rem'}}>
        <div className="skeleton" style={{borderRadius:'20px',aspectRatio:'1'}}/>
        <div style={{display:'flex',flexDirection:'column',gap:'16px',paddingTop:'1rem'}}>
          {[40,60,30,50,80,100,120].map((w,i)=><div key={i} className="skeleton" style={{height:'20px',width:`${w}%`}}/>)}
        </div>
      </div>
    </div>
  );
  if (!product) return <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--text-3)'}}>Produit introuvable</div>;

  const prix = product.enPromotion ? product.prixPromo! : product.prix;
  const images = product.images.length > 0 ? product.images : ['https://via.placeholder.com/600x600/16161f/6c63ff?text=ShopFlow'];
  const variantsByAttr: Record<string, typeof product.variantes> = {};
  product.variantes.forEach(v => { if (!variantsByAttr[v.attribut]) variantsByAttr[v.attribut]=[]; variantsByAttr[v.attribut].push(v); });

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Veuillez vous connecter'); return; }
    try { await addItem(product.id, quantity, selectedVariant); toast.success('Ajouté au panier !'); }
    catch (e: any) { toast.error(e?.response?.data?.message || 'Erreur lors de l\'ajout'); }
  };

  const handleReview = async () => {
    if (!isAuthenticated) { toast.error('Veuillez vous connecter'); return; }
    if (userNote === 0) { toast.error('Choisissez une note'); return; }
    try {
      await api.post('/api/reviews', { productId: product.id, note: userNote, commentaire });
      toast.success('Avis soumis !'); setUserNote(0); setCommentaire(''); refetchReviews();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Erreur'); }
  };

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px'}}>
      <div style={{maxWidth:'1200px',margin:'0 auto',padding:'2rem 1.5rem'}}>
        <Link href="/catalogue" style={{display:'inline-flex',alignItems:'center',gap:'6px',color:'var(--text-3)',textDecoration:'none',fontSize:'0.875rem',marginBottom:'2rem',fontFamily:'DM Sans,sans-serif',transition:'color 0.2s'}}
          onMouseEnter={e=>e.currentTarget.style.color='var(--text-1)'}
          onMouseLeave={e=>e.currentTarget.style.color='var(--text-3)'}>
          <ChevronLeft size={16}/> Retour au catalogue
        </Link>

        <div style={{display:'grid',gap:'3rem'}} className="product-detail-grid">
          {/* Images */}
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            <div style={{borderRadius:'24px',overflow:'hidden',background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',aspectRatio:'1',position:'relative'}}>
              <img src={images[selectedImage]} alt={product.nom} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
              {product.enPromotion && (
                <span style={{position:'absolute',top:'16px',left:'16px',padding:'6px 14px',borderRadius:'50px',background:'linear-gradient(135deg,#ff4d6d,#ff6584)',color:'white',fontSize:'12px',fontWeight:800,fontFamily:'Syne,sans-serif'}}>
                  -{Math.round(product.pourcentageRemise||0)}%
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div style={{display:'flex',gap:'10px',overflow:'auto',paddingBottom:'4px'}}>
                {images.map((img,i)=>(
                  <button key={i} onClick={()=>setSelectedImage(i)} style={{width:'70px',height:'70px',borderRadius:'14px',overflow:'hidden',border:`2px solid ${selectedImage===i?'#6c63ff':'rgba(255,255,255,0.07)'}`,flexShrink:0,cursor:'pointer',transition:'border-color 0.2s',padding:0,background:'none'}}>
                    <img src={img} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
            <div>
              <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'10px'}}>
                <Store size={14} color="var(--text-3)"/>
                <span style={{fontSize:'12px',color:'var(--text-3)',fontFamily:'DM Sans,sans-serif'}}>{product.nomBoutique||product.sellerNom}</span>
              </div>
              <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'1.9rem',color:'var(--text-1)',letterSpacing:'-0.03em',lineHeight:1.15}}>{product.nom}</h1>
            </div>

            {product.noteMoyenne && (
              <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                <RatingStars note={product.noteMoyenne}/>
                <span style={{fontSize:'13px',color:'var(--text-2)',fontWeight:600}}>{product.noteMoyenne.toFixed(1)}</span>
                <span style={{fontSize:'12px',color:'var(--text-3)'}}>({reviewsPage?.totalElements||0} avis)</span>
              </div>
            )}

            {/* Price */}
            <div style={{display:'flex',alignItems:'flex-end',gap:'12px',padding:'20px',borderRadius:'18px',background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)'}}>
              <span style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2.2rem',color:'var(--text-1)',letterSpacing:'-0.04em'}}>{prix.toFixed(2)}<span style={{fontSize:'1rem',color:'var(--text-3)',fontWeight:400}}> DT</span></span>
              {product.enPromotion && (
                <div style={{display:'flex',flexDirection:'column',alignItems:'flex-start',gap:'2px'}}>
                  <span style={{fontSize:'1rem',color:'var(--text-3)',textDecoration:'line-through',fontFamily:'DM Sans,sans-serif'}}>{product.prix.toFixed(2)} DT</span>
                  <span style={{fontSize:'11px',fontWeight:700,color:'#ff6584',fontFamily:'Syne,sans-serif'}}>Économisez {(product.prix-prix).toFixed(2)} DT</span>
                </div>
              )}
            </div>

            {/* Categories */}
            <div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}}>
              <Tag size={14} color="var(--text-3)"/>
              {product.categories.map(c=>(
                <span key={c.id} style={{padding:'4px 12px',borderRadius:'50px',background:'rgba(108,99,255,0.08)',border:'1px solid rgba(108,99,255,0.2)',color:'#a78bfa',fontSize:'11px',fontWeight:600,fontFamily:'Syne,sans-serif'}}>{c.nom}</span>
              ))}
            </div>

            {/* Variants */}
            {Object.entries(variantsByAttr).map(([attr, variants]) => (
              <div key={attr}>
                <p style={{fontSize:'12px',fontWeight:600,color:'var(--text-3)',marginBottom:'10px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>{attr}</p>
                <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                  {variants.map(v=>(
                    <button key={v.id} onClick={()=>setSelectedVariant(selectedVariant===v.id?undefined:v.id)} disabled={v.stockSupplementaire===0}
                      style={{padding:'8px 18px',borderRadius:'12px',border:`1px solid ${selectedVariant===v.id?'rgba(108,99,255,0.6)':'rgba(255,255,255,0.1)'}`,background:selectedVariant===v.id?'rgba(108,99,255,0.15)':'rgba(255,255,255,0.03)',color:selectedVariant===v.id?'#a78bfa':'var(--text-2)',cursor:v.stockSupplementaire===0?'not-allowed':'pointer',fontSize:'0.875rem',fontWeight:600,fontFamily:'Syne,sans-serif',transition:'all 0.2s',opacity:v.stockSupplementaire===0?0.35:1}}>
                      {v.valeur} {v.prixDelta>0&&`+${v.prixDelta.toFixed(0)} DT`}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Stock */}
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <Package size={15} color={product.stock>5?'#43e97b':product.stock>0?'#f5c542':'#ff4d6d'}/>
              <span style={{fontSize:'13px',color:product.stock>5?'#43e97b':product.stock>0?'#f5c542':'#ff4d6d',fontWeight:600}}>
                {product.stock>0?`${product.stock} en stock`:'Rupture de stock'}
              </span>
            </div>

            {/* Quantity + Add */}
            <div style={{display:'flex',gap:'12px',alignItems:'center'}}>
              <div style={{display:'flex',borderRadius:'14px',overflow:'hidden',border:'1px solid rgba(255,255,255,0.1)'}}>
                <button onClick={()=>setQuantity(q=>Math.max(1,q-1))} style={{width:'44px',height:'52px',background:'rgba(255,255,255,0.03)',border:'none',cursor:'pointer',color:'var(--text-2)',fontSize:'18px',transition:'background 0.15s'}} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.08)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.03)'}>−</button>
                <span style={{padding:'0 20px',lineHeight:'52px',fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1rem',color:'var(--text-1)',minWidth:'60px',textAlign:'center'}}>{quantity}</span>
                <button onClick={()=>setQuantity(q=>Math.min(product.stock,q+1))} disabled={quantity>=product.stock} style={{width:'44px',height:'52px',background:'rgba(255,255,255,0.03)',border:'none',cursor:quantity>=product.stock?'not-allowed':'pointer',color:quantity>=product.stock?'var(--text-3)':'var(--text-2)',fontSize:'18px',transition:'background 0.15s'}} onMouseEnter={e=>{if(quantity<product.stock)e.currentTarget.style.background='rgba(255,255,255,0.08)';}} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.03)'}>+</button>
              </div>
              <button onClick={handleAddToCart} disabled={product.stock===0} className="btn-primary"
                style={{flex:1,padding:'15px',justifyContent:'center',display:'flex',alignItems:'center',gap:'10px',fontSize:'0.95rem',opacity:product.stock===0?0.4:1,cursor:product.stock===0?'not-allowed':'pointer'}}>
                <ShoppingBag size={19}/> {product.stock===0?'Indisponible':'Ajouter au panier'}
              </button>
            </div>

            {/* Description */}
            {product.description && (
              <div style={{padding:'20px',borderRadius:'16px',background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)'}}>
                <p style={{fontSize:'12px',fontWeight:600,color:'var(--text-3)',marginBottom:'10px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Description</p>
                <p style={{color:'var(--text-2)',fontSize:'0.9rem',lineHeight:1.8}}>{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div style={{marginTop:'4rem',paddingTop:'3rem',borderTop:'1px solid rgba(255,255,255,0.07)'}}>
          <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.5rem',color:'var(--text-1)',marginBottom:'2rem'}}>
            Avis clients <span style={{color:'var(--text-3)',fontSize:'1rem',fontWeight:500}}>({reviewsPage?.totalElements||0})</span>
          </h2>
          <div style={{display:'grid',gap:'2rem'}} className="reviews-grid">
            {isAuthenticated && (
              <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'20px',padding:'1.5rem'}}>
                <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1rem',color:'var(--text-1)',marginBottom:'16px'}}>Laisser un avis</h3>
                <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
                  <div>
                    <p style={{fontSize:'12px',color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Votre note *</p>
                    <RatingStars note={userNote} interactive onChange={setUserNote} size={28}/>
                  </div>
                  <div>
                    <p style={{fontSize:'12px',color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Commentaire</p>
                    <textarea className="input" rows={4} placeholder="Partagez votre expérience..." value={commentaire} onChange={e=>setCommentaire(e.target.value)} style={{resize:'none'}}/>
                  </div>
                  <button onClick={handleReview} className="btn-primary" style={{alignSelf:'flex-start',padding:'10px 24px'}}>Soumettre l'avis</button>
                </div>
              </div>
            )}
            <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
              {(!reviewsPage||reviewsPage.content.length===0) && (
                <div style={{textAlign:'center',padding:'3rem',color:'var(--text-3)',fontSize:'0.9rem'}}>
                  Aucun avis pour l'instant. Soyez le premier !
                </div>
              )}
              {reviewsPage?.content.map(r=>(
                <div key={r.id} style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'16px',padding:'1.25rem',transition:'border-color 0.2s'}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.12)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'10px',flexWrap:'wrap',gap:'8px'}}>
                    <div>
                      <p style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.875rem',color:'var(--text-1)'}}>{r.customerNom}</p>
                      <RatingStars note={r.note} size={13}/>
                    </div>
                    <span style={{fontSize:'12px',color:'var(--text-3)'}}>{new Date(r.dateCreation).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {r.commentaire && <p style={{color:'var(--text-2)',fontSize:'0.875rem',lineHeight:1.7}}>{r.commentaire}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .product-detail-grid { grid-template-columns: 1fr; }
        @media (min-width: 768px) { .product-detail-grid { grid-template-columns: 1fr 1fr; } }
        .reviews-grid { grid-template-columns: 1fr; }
        @media (min-width: 768px) { .reviews-grid { grid-template-columns: 1fr 1fr; } }
      `}</style>
    </div>
  );
}
