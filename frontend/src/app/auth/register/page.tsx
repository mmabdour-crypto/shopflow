'use client';
import { useState } from 'react';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Zap, ArrowRight, Store, ShoppingBag } from 'lucide-react';

export default function RegisterPage() {
  const { login } = useAuthStore();
  const router = useRouter();
  const [form, setForm] = useState({ prenom:'', nom:'', email:'', motDePasse:'', isSeller:false, nomBoutique:'', descriptionBoutique:'' });
  const [loading, setLoading] = useState(false);
  const update = (field: string, value: string | boolean) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.motDePasse.length < 8) { toast.error('Mot de passe trop court (min. 8 caractères)'); return; }
    if (form.isSeller && !form.nomBoutique) { toast.error('Nom de boutique requis'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/register', form);
      login(data.data); toast.success('Compte créé !'); router.push('/');
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Erreur lors de l\'inscription'); }
    finally { setLoading(false); }
  };

  const inputStyle = {background:'var(--bg-2)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'12px',padding:'12px 16px',color:'var(--text-1)',fontFamily:'DM Sans,sans-serif',fontSize:'0.9rem',outline:'none',width:'100%',transition:'all 0.2s'};
  const labelStyle = {display:'block',fontSize:'12px',fontWeight:600,color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase' as const};

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',paddingTop:'6rem'}}>
      <div style={{width:'100%',maxWidth:'480px'}}>
        {/* Logo */}
        <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'2.5rem',justifyContent:'center'}}>
          <div style={{width:'40px',height:'40px',borderRadius:'12px',background:'linear-gradient(135deg,#6c63ff,#ff6584)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Zap size={20} color="white" fill="white"/>
          </div>
          <span style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'1.3rem',color:'var(--text-1)'}}>ShopFlow</span>
        </div>

        <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'24px',padding:'2rem',boxShadow:'0 25px 80px rgba(0,0,0,0.5)'}}>
          <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'1.75rem',color:'var(--text-1)',letterSpacing:'-0.03em',marginBottom:'8px',textAlign:'center'}}>Créer un compte</h1>
          <p style={{color:'var(--text-3)',fontSize:'0.875rem',textAlign:'center',marginBottom:'1.5rem'}}>Rejoignez ShopFlow gratuitement</p>

          {/* Role selector */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'1.5rem'}}>
            {[{val:false,icon:ShoppingBag,label:'Acheteur',sub:'Acheter des produits'},{val:true,icon:Store,label:'Vendeur',sub:'Vendre mes produits'}].map(({val,icon:Icon,label,sub})=>(
              <button key={String(val)} type="button" onClick={()=>update('isSeller',val)}
                style={{padding:'14px',borderRadius:'14px',border:`1px solid ${form.isSeller===val?'rgba(108,99,255,0.5)':'rgba(255,255,255,0.07)'}`,background:form.isSeller===val?'rgba(108,99,255,0.12)':'rgba(255,255,255,0.02)',cursor:'pointer',textAlign:'left',transition:'all 0.25s'}}>
                <Icon size={20} color={form.isSeller===val?'#a78bfa':'var(--text-3)'}/>
                <p style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'0.875rem',color:form.isSeller===val?'#a78bfa':'var(--text-2)',marginTop:'8px'}}>{label}</p>
                <p style={{fontSize:'11px',color:'var(--text-3)',marginTop:'2px'}}>{sub}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'14px'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
              <div>
                <label style={labelStyle}>Prénom *</label>
                <input required className="input" placeholder="Mohamed" value={form.prenom} onChange={e=>update('prenom',e.target.value)} onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';e.target.style.boxShadow='0 0 0 3px rgba(108,99,255,0.1)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';e.target.style.boxShadow='none';}}/>
              </div>
              <div>
                <label style={labelStyle}>Nom *</label>
                <input required className="input" placeholder="Ben Ali" value={form.nom} onChange={e=>update('nom',e.target.value)} onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input type="email" required className="input" placeholder="votre@email.com" value={form.email} onChange={e=>update('email',e.target.value)} onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
            </div>
            <div>
              <label style={labelStyle}>Mot de passe *</label>
              <input type="password" required minLength={8} className="input" placeholder="Minimum 8 caractères" value={form.motDePasse} onChange={e=>update('motDePasse',e.target.value)} onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
            </div>
            {form.isSeller && (
              <>
                <div>
                  <label style={labelStyle}>Nom de la boutique *</label>
                  <input required className="input" placeholder="Ma Super Boutique" value={form.nomBoutique} onChange={e=>update('nomBoutique',e.target.value)} onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
                </div>
                <div>
                  <label style={labelStyle}>Description</label>
                  <textarea className="input" rows={3} placeholder="Décrivez votre boutique..." value={form.descriptionBoutique} onChange={e=>update('descriptionBoutique',e.target.value)} style={{resize:'none'}}/>
                </div>
              </>
            )}
            <button type="submit" disabled={loading} className="btn-primary" style={{width:'100%',justifyContent:'center',padding:'14px',fontSize:'0.95rem',marginTop:'4px',display:'flex',alignItems:'center',gap:'8px'}}>
              {loading?'Création en cours...':<>Créer mon compte <ArrowRight size={17}/></>}
            </button>
          </form>

          <p style={{textAlign:'center',fontSize:'0.85rem',color:'var(--text-3)',marginTop:'1.25rem'}}>
            Déjà un compte ?{' '}
            <Link href="/auth/login" style={{color:'#a78bfa',fontWeight:600,textDecoration:'none'}} onMouseEnter={e=>e.currentTarget.style.textDecoration='underline'} onMouseLeave={e=>e.currentTarget.style.textDecoration='none'}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
