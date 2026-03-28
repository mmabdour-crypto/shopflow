'use client';
import { useState } from 'react';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuthStore();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { email, motDePasse: password });
      login(data.data); toast.success('Connexion réussie !'); router.push('/');
    } catch { toast.error('Email ou mot de passe incorrect'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)', display:'flex', overflow:'hidden'}}>
      {/* Left panel */}
      <div style={{display:'none', flex:'1', background:'linear-gradient(135deg,#0d0d1a 0%,#1a0d2e 100%)', padding:'3rem', flexDirection:'column', justifyContent:'center', position:'relative', overflow:'hidden'}} className="lg:flex">
        <div style={{position:'absolute', top:'10%', right:'10%', width:'350px', height:'350px', borderRadius:'50%', background:'radial-gradient(circle,rgba(108,99,255,0.2) 0%,transparent 70%)', filter:'blur(40px)'}} />
        <div style={{position:'absolute', bottom:'10%', left:'5%', width:'300px', height:'300px', borderRadius:'50%', background:'radial-gradient(circle,rgba(255,101,132,0.15) 0%,transparent 70%)', filter:'blur(50px)'}} />
        <div style={{position:'relative', maxWidth:'400px'}}>
          <div style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'3rem'}}>
            <div style={{width:'42px',height:'42px',borderRadius:'12px',background:'linear-gradient(135deg,#6c63ff,#ff6584)',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <Zap size={22} color="white" fill="white" />
            </div>
            <span style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'1.4rem',color:'white'}}>ShopFlow</span>
          </div>
          <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2.5rem',color:'white',lineHeight:1.1,letterSpacing:'-0.03em',marginBottom:'1.5rem'}}>
            Vos achats.<br/>
            <span style={{background:'linear-gradient(135deg,#a78bfa,#ec4899)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>Réinventés.</span>
          </h2>
          <p style={{color:'rgba(255,255,255,0.4)',lineHeight:1.7,fontSize:'0.95rem'}}>Connectez-vous pour accéder à votre espace personnel, suivre vos commandes et profiter d'offres exclusives.</p>
          <div style={{marginTop:'3rem',display:'flex',flexDirection:'column',gap:'14px'}}>
            {['Catalogue de milliers de produits','Vendeurs certifiés et vérifiés','Livraison rapide en Tunisie'].map(item => (
              <div key={item} style={{display:'flex',alignItems:'center',gap:'12px'}}>
                <div style={{width:'20px',height:'20px',borderRadius:'50%',background:'rgba(108,99,255,0.2)',border:'1px solid rgba(108,99,255,0.4)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <span style={{color:'#a78bfa',fontSize:'10px',fontWeight:700}}>✓</span>
                </div>
                <span style={{color:'rgba(255,255,255,0.5)',fontSize:'0.875rem'}}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{flex:'1',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',paddingTop:'6rem'}}>
        <div style={{width:'100%',maxWidth:'420px'}}>
          <div style={{marginBottom:'2.5rem'}}>
            <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2rem',color:'var(--text-1)',letterSpacing:'-0.03em',marginBottom:'8px'}}>Connexion</h1>
            <p style={{color:'var(--text-3)',fontSize:'0.9rem'}}>Bon retour parmi nous !</p>
          </div>


          <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'16px'}}>
            <div>
              <label style={{display:'block',fontSize:'13px',fontWeight:600,color:'var(--text-2)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.02em'}}>Email</label>
              <input type="email" required className="input" placeholder="votre@email.com" value={email} onChange={e=>setEmail(e.target.value)} />
            </div>
            <div>
              <label style={{display:'block',fontSize:'13px',fontWeight:600,color:'var(--text-2)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.02em'}}>Mot de passe</label>
              <div style={{position:'relative'}}>
                <input type={showPass?'text':'password'} required className="input" style={{paddingRight:'44px'}} placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} />
                <button type="button" onClick={()=>setShowPass(!showPass)} style={{position:'absolute',right:'12px',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'var(--text-3)',padding:'4px'}}>
                  {showPass?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{width:'100%',justifyContent:'center',padding:'14px',fontSize:'0.95rem',marginTop:'8px',display:'flex',alignItems:'center',gap:'8px'}}>
              {loading?'Connexion...':<>Se connecter <ArrowRight size={17}/></>}
            </button>
          </form>

          <p style={{textAlign:'center',fontSize:'0.875rem',color:'var(--text-3)',marginTop:'1.5rem'}}>
            Pas de compte ?{' '}
            <Link href="/auth/register" style={{color:'#a78bfa',fontWeight:600,textDecoration:'none'}}
              onMouseEnter={e=>e.currentTarget.style.textDecoration='underline'}
              onMouseLeave={e=>e.currentTarget.style.textDecoration='none'}>
              S'inscrire gratuitement
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
