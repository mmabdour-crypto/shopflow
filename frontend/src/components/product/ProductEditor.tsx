'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Category, Product, ProductPayload, ProductVariantPayload } from '@/types';
import { ArrowLeft, Plus, Save, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

type ProductFormState = {
  nom: string;
  description: string;
  prix: string;
  prixPromo: string;
  stock: string;
  imagesText: string;
  categoryIds: number[];
  actif: boolean;
};

const emptyForm: ProductFormState = {
  nom: '',
  description: '',
  prix: '',
  prixPromo: '',
  stock: '0',
  imagesText: '',
  categoryIds: [],
  actif: true,
};

function toFormState(product?: Product): ProductFormState {
  if (!product) return emptyForm;
  return {
    nom: product.nom ?? '',
    description: product.description ?? '',
    prix: String(product.prix ?? ''),
    prixPromo: product.prixPromo ? String(product.prixPromo) : '',
    stock: String(product.stock ?? 0),
    imagesText: (product.images ?? []).join('\n'),
    categoryIds: (product.categories ?? []).map((category) => category.id),
    actif: product.actif,
  };
}

function parsePayload(form: ProductFormState): ProductPayload {
  return {
    nom: form.nom.trim(),
    description: form.description.trim() || undefined,
    prix: Number(form.prix),
    prixPromo: form.prixPromo ? Number(form.prixPromo) : null,
    stock: Number(form.stock || 0),
    categoryIds: form.categoryIds,
    images: form.imagesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    actif: form.actif,
  };
}

export default function ProductEditor({ productId }: { productId?: number }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [variant, setVariant] = useState<ProductVariantPayload>({
    attribut: '',
    valeur: '',
    stockSupplementaire: 0,
    prixDelta: 0,
  });

  const isEdit = typeof productId === 'number';

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/api/categories');
      return data.data as Category[];
    },
  });

  const { data: product, isLoading: loadingProduct } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const { data } = await api.get(`/api/products/${productId}`);
      return data.data as Product;
    },
    enabled: isEdit,
  });

  useEffect(() => {
    if (product) setForm(toFormState(product));
  }, [product]);

  const saveMutation = useMutation({
    mutationFn: async (payload: ProductPayload) => {
      if (isEdit) {
        const { data } = await api.put(`/api/products/${productId}`, payload);
        return data.data as Product;
      }
      const { data } = await api.post('/api/products', payload);
      return data.data as Product;
    },
    onSuccess: (savedProduct) => {
      toast.success(isEdit ? 'Produit mis a jour' : 'Produit cree');
      qc.invalidateQueries({ queryKey: ['sellerProducts'] });
      qc.invalidateQueries({ queryKey: ['sellerDashboard'] });
      qc.invalidateQueries({ queryKey: ['product', savedProduct.id] });
      router.push('/dashboard');
    },
    onError: () => {
      toast.error('Impossible de sauvegarder le produit');
    },
  });

  const variantMutation = useMutation({
    mutationFn: async (payload: ProductVariantPayload) => {
      const { data } = await api.post(`/api/products/${productId}/variants`, payload);
      return data.data;
    },
    onSuccess: () => {
      toast.success('Variante ajoutee');
      setVariant({ attribut: '', valeur: '', stockSupplementaire: 0, prixDelta: 0 });
      qc.invalidateQueries({ queryKey: ['product', productId] });
    },
    onError: () => toast.error("Impossible d'ajouter la variante"),
  });

  const categoryList = useMemo(() => categories ?? [], [categories]);

  const handleCategoryToggle = (id: number) => {
    setForm((current) => ({
      ...current,
      categoryIds: current.categoryIds.includes(id)
        ? current.categoryIds.filter((categoryId) => categoryId !== id)
        : [...current.categoryIds, id],
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.nom.trim() || !form.prix) {
      toast.error('Le nom et le prix sont obligatoires');
      return;
    }
    saveMutation.mutate(parsePayload(form));
  };

  if (loadingProduct) {
    return (
      <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        <div className="card" style={{ height: '220px' }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.8rem' }}>
        <div>
          <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-2)', textDecoration: 'none', marginBottom: '0.9rem', fontWeight: 600 }}>
            <ArrowLeft size={16} />
            Retour au dashboard
          </Link>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--accent)', fontFamily: 'Syne,sans-serif', marginBottom: '0.45rem' }}>
            {isEdit ? 'EDITION PRODUIT' : 'NOUVEAU PRODUIT'}
          </p>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.2rem', letterSpacing: '-0.04em', color: 'var(--text-1)' }}>
            {isEdit ? form.nom || 'Modifier le produit' : 'Ajouter un produit'}
          </h1>
        </div>

        <div className="card" style={{ padding: '1rem 1.2rem', minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '14px', background: 'rgba(201,111,74,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={18} color="var(--accent)" />
            </div>
            <div>
              <p style={{ fontFamily: 'Syne,sans-serif', color: 'var(--text-1)', fontWeight: 700 }}>Conseil rapide</p>
              <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', lineHeight: 1.5 }}>Ajoute 2 a 4 images et au moins une categorie pour une fiche plus exploitable.</p>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(320px, 0.9fr)', gap: '1.4rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
          <section className="card" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Informations produit</h2>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <label>
                <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>Nom</span>
                <input className="input" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} placeholder="Ex: Sneakers urbaines" />
              </label>

              <label>
                <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>Description</span>
                <textarea className="input" rows={6} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description detaillée du produit" style={{ resize: 'vertical' }} />
              </label>
            </div>
          </section>

          <section className="card" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Tarification et stock</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <label>
                <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>Prix</span>
                <input className="input" type="number" min="0" step="0.01" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })} />
              </label>
              <label>
                <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>Prix promo</span>
                <input className="input" type="number" min="0" step="0.01" value={form.prixPromo} onChange={(e) => setForm({ ...form, prixPromo: e.target.value })} />
              </label>
              <label>
                <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>Stock</span>
                <input className="input" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </label>
            </div>
          </section>

          <section className="card" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Images</h2>
            <label>
              <span style={{ display: 'block', marginBottom: '0.45rem', color: 'var(--text-2)', fontWeight: 600 }}>URLs d'images</span>
              <textarea className="input" rows={6} value={form.imagesText} onChange={(e) => setForm({ ...form, imagesText: e.target.value })} placeholder="Une URL par ligne" style={{ resize: 'vertical' }} />
            </label>
          </section>

          {isEdit && (
            <section className="card" style={{ padding: '1.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)' }}>Variantes</h2>
                <span style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>{product?.variantes?.length ?? 0} variante(s)</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.9rem', marginBottom: '1rem' }}>
                <input className="input" placeholder="Attribut ex: Taille" value={variant.attribut} onChange={(e) => setVariant({ ...variant, attribut: e.target.value })} />
                <input className="input" placeholder="Valeur ex: XL" value={variant.valeur} onChange={(e) => setVariant({ ...variant, valeur: e.target.value })} />
                <input className="input" type="number" min="0" placeholder="Stock +" value={variant.stockSupplementaire} onChange={(e) => setVariant({ ...variant, stockSupplementaire: Number(e.target.value) })} />
                <input className="input" type="number" step="0.01" placeholder="Prix delta" value={variant.prixDelta} onChange={(e) => setVariant({ ...variant, prixDelta: Number(e.target.value) })} />
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  if (!variant.attribut.trim() || !variant.valeur.trim()) {
                    toast.error('Attribut et valeur sont obligatoires');
                    return;
                  }
                  variantMutation.mutate(variant);
                }}
                style={{ marginBottom: product?.variantes?.length ? '1rem' : 0 }}
              >
                <Plus size={16} />
                Ajouter une variante
              </button>

              {!!product?.variantes?.length && (
                <div style={{ display: 'grid', gap: '0.8rem' }}>
                  {product.variantes.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', border: '1px solid var(--border)', borderRadius: '16px', padding: '0.9rem 1rem', background: 'rgba(255,253,249,0.75)' }}>
                      <div>
                        <p style={{ fontWeight: 700, color: 'var(--text-1)' }}>{item.attribut}: {item.valeur}</p>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.2rem' }}>Stock +{item.stockSupplementaire} | Prix delta {item.prixDelta} DT</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
          <section className="card" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Categories</h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {categoryList.map((category) => (
                <label key={category.id} style={{ display: 'flex', alignItems: 'start', gap: '0.7rem', padding: '0.8rem 0.9rem', border: '1px solid var(--border)', borderRadius: '14px', background: form.categoryIds.includes(category.id) ? 'rgba(201,111,74,0.08)' : 'rgba(255,253,249,0.6)' }}>
                  <input type="checkbox" checked={form.categoryIds.includes(category.id)} onChange={() => handleCategoryToggle(category.id)} style={{ marginTop: '0.2rem' }} />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-1)' }}>{category.nom}</div>
                    {category.description && <div style={{ color: 'var(--text-3)', fontSize: '0.85rem', marginTop: '0.2rem' }}>{category.description}</div>}
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className="card" style={{ padding: '1.4rem' }}>
            <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.15rem', color: 'var(--text-1)', marginBottom: '1rem' }}>Publication</h2>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '0.9rem 1rem', border: '1px solid var(--border)', borderRadius: '16px', background: 'rgba(255,253,249,0.7)' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-1)' }}>Produit actif</div>
                <div style={{ color: 'var(--text-3)', fontSize: '0.88rem', marginTop: '0.2rem' }}>Le produit reste visible dans le catalogue.</div>
              </div>
              <input type="checkbox" checked={form.actif} onChange={(e) => setForm({ ...form, actif: e.target.checked })} />
            </label>

            <button type="submit" className="btn-primary" disabled={saveMutation.isPending} style={{ width: '100%', marginTop: '1rem' }}>
              <Save size={16} />
              {saveMutation.isPending ? 'Enregistrement...' : isEdit ? 'Mettre a jour le produit' : 'Creer le produit'}
            </button>
          </section>
        </div>
      </form>
    </div>
  );
}
