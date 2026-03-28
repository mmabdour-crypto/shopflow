'use client';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import { Order } from '@/types';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Package, ChevronRight, ArrowUpRight } from 'lucide-react';

export default function CommandesPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  useEffect(() => { if (!isAuthenticated) router.push('/auth/login'); }, [isAuthenticated, router]);

  const { data, isLoading, refetch } = useQuery({
    queryKey:['myOrders'],
    queryFn: async () => { const { data } = await api.get('/api/orders/my?size=20'); return data.data.content as Order[]; },
    enabled: isAuthenticated,
  });

  const handleCancel = async (id: number) => {
    if (!confirm('Annuler cette commande ?')) return;
    try { await api.put(`/api/orders/${id}/cancel`); toast.success('Commande annulée'); refetch(); }
    catch (e: any) { toast.error(e?.response?.data?.message || 'Impossible d\'annuler'); }
  };

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px'}}>
      <div style={{maxWidth:'900px',margin:'0 auto',padding:'3rem 1.5rem'}}>
        <div style={{marginBottom:'2.5rem'}}>
          <p style={{fontSize:'11px',fontWeight:600,color:'#6c63ff',letterSpacing:'0.1em',textTransform:'uppercase',fontFamily:'Syne,sans-serif',marginBottom:'8px'}}>Historique</p>
          <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2.2rem',color:'var(--text-1)',letterSpacing:'-0.03em'}}>Mes commandes</h1>
        </div>

        {isLoading ? (
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {[1,2,3].map(i=><div key={i} className="skeleton" style={{height:'120px',borderRadius:'18px'}}/>)}
          </div>
        ) : !data || data.length === 0 ? (
          <div style={{textAlign:'center',padding:'6rem 2rem',background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'24px'}}>
            <div style={{width:'80px',height:'80px',borderRadius:'50%',background:'rgba(108,99,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1.5rem'}}>
              <Package size={32} color="rgba(108,99,255,0.5)"/>
            </div>
            <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.2rem',color:'var(--text-1)',marginBottom:'8px'}}>Aucune commande</h3>
            <p style={{color:'var(--text-3)',fontSize:'0.9rem',marginBottom:'1.5rem'}}>Vos commandes apparaîtront ici</p>
            <Link href="/catalogue" className="btn-primary" style={{textDecoration:'none',display:'inline-flex',alignItems:'center',gap:'8px'}}>
              Explorer le catalogue
            </Link>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {data.map(order => (
              <div key={order.id} style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'18px',padding:'1.5rem',transition:'all 0.25s'}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.12)';e.currentTarget.style.boxShadow='0 8px 30px rgba(0,0,0,0.3)';}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.07)';e.currentTarget.style.boxShadow='none';}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:'1rem',flexWrap:'wrap'}}>
                  <div>
                    <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'6px',flexWrap:'wrap'}}>
                      <span style={{fontFamily:'monospace',fontWeight:700,fontSize:'0.9rem',color:'#a78bfa'}}>{order.numeroCommande}</span>
                      <OrderStatusBadge status={order.statut}/>
                      {order.isNew && <span style={{padding:'2px 8px',borderRadius:'20px',fontSize:'10px',fontWeight:700,background:'rgba(108,99,255,0.15)',color:'#6c63ff',border:'1px solid rgba(108,99,255,0.3)',fontFamily:'Syne,sans-serif'}}>NOUVEAU</span>}
                    </div>
                    <p style={{fontSize:'0.8rem',color:'var(--text-3)'}}>{new Date(order.dateCommande).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</p>
                    <p style={{fontSize:'0.875rem',color:'var(--text-2)',marginTop:'4px'}}>
                      {order.lignes.length} article{order.lignes.length>1?'s':''} · <span style={{fontFamily:'Syne,sans-serif',fontWeight:800,color:'var(--text-1)'}}>{order.totalTTC.toFixed(2)} DT</span>
                    </p>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'8px',flexWrap:'wrap'}}>
                    {(order.statut==='PENDING'||order.statut==='PAID') && (
                      <button onClick={()=>handleCancel(order.id)}
                        style={{padding:'7px 14px',borderRadius:'10px',background:'rgba(255,77,109,0.08)',border:'1px solid rgba(255,77,109,0.2)',color:'#ff4d6d',cursor:'pointer',fontSize:'12px',fontWeight:600,fontFamily:'Syne,sans-serif',transition:'all 0.2s'}}
                        onMouseEnter={e=>e.currentTarget.style.background='rgba(255,77,109,0.18)'}
                        onMouseLeave={e=>e.currentTarget.style.background='rgba(255,77,109,0.08)'}>
                        Annuler
                      </button>
                    )}
                    <Link href={`/commandes/${order.id}`}
                      style={{display:'flex',alignItems:'center',gap:'6px',padding:'7px 14px',borderRadius:'10px',background:'rgba(108,99,255,0.1)',border:'1px solid rgba(108,99,255,0.25)',color:'#a78bfa',textDecoration:'none',fontSize:'12px',fontWeight:600,fontFamily:'Syne,sans-serif',transition:'all 0.2s'}}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(108,99,255,0.2)'}
                      onMouseLeave={e=>e.currentTarget.style.background='rgba(108,99,255,0.1)'}>
                      Détails <ArrowUpRight size={13}/>
                    </Link>
                  </div>
                </div>
                {/* Product thumbnails */}
                <div style={{display:'flex',gap:'8px',marginTop:'14px',overflow:'hidden'}}>
                  {order.lignes.slice(0,5).map(item=>(
                    <div key={item.id} style={{width:'44px',height:'44px',borderRadius:'10px',overflow:'hidden',background:'var(--bg-2)',flexShrink:0}}>
                      <img src={item.productImage||'https://via.placeholder.com/44/16161f/6c63ff?text=?'} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                    </div>
                  ))}
                  {order.lignes.length>5 && (
                    <div style={{width:'44px',height:'44px',borderRadius:'10px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'11px',color:'var(--text-3)',fontWeight:600,flexShrink:0}}>
                      +{order.lignes.length-5}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
