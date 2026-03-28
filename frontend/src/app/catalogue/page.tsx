'use client';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import api from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import { Product, Category, Page } from '@/types';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';

function SkeletonCard() {
  return (
    <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'20px',overflow:'hidden'}}>
      <div className="skeleton" style={{aspectRatio:'4/3'}}/>
      <div style={{padding:'1.1rem',display:'flex',flexDirection:'column',gap:'10px'}}>
        <div className="skeleton" style={{height:'10px',width:'40%'}}/>
        <div className="skeleton" style={{height:'16px',width:'80%'}}/>
        <div className="skeleton" style={{height:'30px',width:'50%',marginTop:'8px'}}/>
      </div>
    </div>
  );
}

function CatalogueContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [prixMin, setPrixMin] = useState('');
  const [prixMax, setPrixMax] = useState('');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [page, setPage] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const buildParams = () => {
    const p: Record<string,string> = {page:String(page),size:'12'};
    if(prixMin) p.prixMin=prixMin; if(prixMax) p.prixMax=prixMax;
    if(categoryId) p.categoryId=categoryId; if(sort) p.sort=sort;
    return new URLSearchParams(p).toString();
  };

  const { data: pageData, isLoading } = useQuery({
    queryKey:['products',search,prixMin,prixMax,categoryId,sort,page],
    queryFn: async () => {
      const endpoint = search ? `/api/products/search?q=${encodeURIComponent(search)}&${buildParams()}` : `/api/products?${buildParams()}`;
      const { data } = await api.get(endpoint);
      return data.data as Page<Product>;
    },
    staleTime:10_000,
  });

  const { data: categories } = useQuery({
    queryKey:['categories'],
    queryFn: async () => { const { data } = await api.get('/api/categories'); return data.data as Category[]; },
  });

  const hasFilters = search || prixMin || prixMax || categoryId || sort;
  const clearFilters = () => { setSearch(''); setPrixMin(''); setPrixMax(''); setCategoryId(''); setSort(''); setPage(0); };

  const inputStyle = {background:'var(--bg-2)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'10px',padding:'10px 14px',color:'var(--text-1)',fontFamily:'DM Sans,sans-serif',fontSize:'0.875rem',outline:'none',width:'100%',transition:'border-color 0.2s'};

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',paddingTop:'72px'}}>
      <div style={{maxWidth:'1280px',margin:'0 auto',padding:'3rem 1.5rem'}}>

        {/* Header */}
        <div style={{marginBottom:'2.5rem'}}>
          <p style={{fontSize:'11px',fontWeight:600,color:'#6c63ff',letterSpacing:'0.1em',textTransform:'uppercase',fontFamily:'Syne,sans-serif',marginBottom:'8px'}}>Explorer</p>
          <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:900,fontSize:'2.5rem',color:'var(--text-1)',letterSpacing:'-0.03em'}}>Catalogue</h1>
        </div>

        {/* Search bar */}
        <div style={{display:'flex',gap:'10px',marginBottom:'2rem'}}>
          <div style={{position:'relative',flex:1}}>
            <Search size={17} color="var(--text-3)" style={{position:'absolute',left:'14px',top:'50%',transform:'translateY(-50%)'}}/>
            <input type="text" placeholder="Rechercher un produit, une marque..."
              value={search} onChange={e=>setSearch(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&setPage(0)}
              style={{...inputStyle,paddingLeft:'44px',height:'48px',fontSize:'0.9rem'}}
              onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';e.target.style.boxShadow='0 0 0 3px rgba(108,99,255,0.1)';}}
              onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';e.target.style.boxShadow='none';}}
            />
          </div>
          <button onClick={()=>setPage(0)} className="btn-primary" style={{padding:'0 24px',height:'48px',whiteSpace:'nowrap'}}>Rechercher</button>
          <button onClick={()=>setShowFilters(!showFilters)}
            style={{height:'48px',padding:'0 16px',borderRadius:'12px',background:showFilters?'rgba(108,99,255,0.15)':'rgba(255,255,255,0.04)',border:`1px solid ${showFilters?'rgba(108,99,255,0.4)':'rgba(255,255,255,0.07)'}`,color:showFilters?'#a78bfa':'var(--text-2)',cursor:'pointer',display:'flex',alignItems:'center',gap:'8px',fontFamily:'DM Sans,sans-serif',fontSize:'0.875rem',fontWeight:500,transition:'all 0.2s'}}>
            <SlidersHorizontal size={16}/> Filtres
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div style={{background:'var(--surface)',border:'1px solid rgba(255,255,255,0.07)',borderRadius:'18px',padding:'1.5rem',marginBottom:'2rem',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:'1rem',alignItems:'end'}} className="animate-fade-in">
            <div>
              <label style={{display:'block',fontSize:'11px',fontWeight:600,color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Catégorie</label>
              <select value={categoryId} onChange={e=>{setCategoryId(e.target.value);setPage(0);}} style={{...inputStyle}}>
                <option value="">Toutes les catégories</option>
                {categories?.map(c=><option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </div>
            <div>
              <label style={{display:'block',fontSize:'11px',fontWeight:600,color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Prix min (DT)</label>
              <input type="number" placeholder="0" value={prixMin} onChange={e=>{setPrixMin(e.target.value);setPage(0);}} style={inputStyle}
                onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
            </div>
            <div>
              <label style={{display:'block',fontSize:'11px',fontWeight:600,color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Prix max (DT)</label>
              <input type="number" placeholder="∞" value={prixMax} onChange={e=>{setPrixMax(e.target.value);setPage(0);}} style={inputStyle}
                onFocus={e=>{e.target.style.borderColor='rgba(108,99,255,0.5)';}} onBlur={e=>{e.target.style.borderColor='rgba(255,255,255,0.07)';}}/>
            </div>
            <div>
              <label style={{display:'block',fontSize:'11px',fontWeight:600,color:'var(--text-3)',marginBottom:'8px',fontFamily:'Syne,sans-serif',letterSpacing:'0.05em',textTransform:'uppercase'}}>Trier par</label>
              <select value={sort} onChange={e=>{setSort(e.target.value);setPage(0);}} style={inputStyle}>
                <option value="">Nouveautés</option>
                <option value="prix_asc">Prix croissant</option>
                <option value="prix_desc">Prix décroissant</option>
                <option value="popularite">Popularité</option>
              </select>
            </div>
            {hasFilters && (
              <button onClick={clearFilters} style={{height:'42px',padding:'0 16px',borderRadius:'10px',background:'rgba(255,77,109,0.1)',border:'1px solid rgba(255,77,109,0.25)',color:'#ff4d6d',cursor:'pointer',fontFamily:'DM Sans,sans-serif',fontSize:'0.875rem',fontWeight:500,display:'flex',alignItems:'center',gap:'6px',transition:'all 0.2s'}}>
                <X size={14}/> Réinitialiser
              </button>
            )}
          </div>
        )}

        {/* Results info */}
        {pageData && (
          <p style={{fontSize:'0.85rem',color:'var(--text-3)',marginBottom:'1.5rem',fontFamily:'DM Sans,sans-serif'}}>
            <span style={{color:'var(--text-1)',fontWeight:600}}>{pageData.totalElements}</span> produit{pageData.totalElements !== 1?'s':''} trouvé{pageData.totalElements !== 1?'s':''}
          </p>
        )}

        {/* Grid */}
        {isLoading ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:'1.25rem'}}>
            {Array.from({length:12}).map((_,i)=><SkeletonCard key={i}/>)}
          </div>
        ) : pageData?.content.length === 0 ? (
          <div style={{textAlign:'center',padding:'8rem 2rem'}}>
            <div style={{fontSize:'4rem',marginBottom:'1rem'}}>🔍</div>
            <h3 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.25rem',color:'var(--text-1)',marginBottom:'8px'}}>Aucun résultat</h3>
            <p style={{color:'var(--text-3)',fontSize:'0.9rem'}}>Essayez de modifier vos filtres ou votre recherche</p>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:'1.25rem'}}>
            {pageData?.content.map(p=><ProductCard key={p.id} product={p}/>)}
          </div>
        )}

        {/* Pagination */}
        {pageData && pageData.totalPages > 1 && (
          <div style={{display:'flex',justifyContent:'center',gap:'8px',marginTop:'3rem',alignItems:'center'}}>
            <button disabled={page===0} onClick={()=>setPage(p=>p-1)}
              style={{padding:'10px 20px',borderRadius:'12px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',color:'var(--text-2)',cursor:page===0?'not-allowed':'pointer',opacity:page===0?0.4:1,fontFamily:'DM Sans,sans-serif',fontSize:'0.875rem',transition:'all 0.2s'}}>
              ← Précédent
            </button>
            {Array.from({length:Math.min(5,pageData.totalPages)}).map((_,i)=>{
              const p = Math.max(0, Math.min(page - 2 + i, pageData.totalPages - 5 + i));
              if(p >= pageData.totalPages) return null;
              return (
                <button key={p} onClick={()=>setPage(p)}
                  style={{width:'40px',height:'40px',borderRadius:'10px',border:`1px solid ${p===page?'rgba(108,99,255,0.5)':'rgba(255,255,255,0.07)'}`,background:p===page?'rgba(108,99,255,0.15)':'rgba(255,255,255,0.04)',color:p===page?'#a78bfa':'var(--text-2)',cursor:'pointer',fontFamily:'Syne,sans-serif',fontWeight:p===page?700:400,fontSize:'0.875rem',transition:'all 0.2s'}}>
                  {p+1}
                </button>
              );
            })}
            <button disabled={page>=pageData.totalPages-1} onClick={()=>setPage(p=>p+1)}
              style={{padding:'10px 20px',borderRadius:'12px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',color:'var(--text-2)',cursor:page>=pageData.totalPages-1?'not-allowed':'pointer',opacity:page>=pageData.totalPages-1?0.4:1,fontFamily:'DM Sans,sans-serif',fontSize:'0.875rem',transition:'all 0.2s'}}>
              Suivant →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CataloguePage() {
  return <Suspense><CatalogueContent/></Suspense>;
}
