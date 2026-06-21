'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD } from '@/lib/utils';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Check, X, ChevronRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Product { _id: string; nom: string; prix_vente: number; quantite_stock: number; categorie: string; }
interface CartItem { product: Product; quantite: number; remise_pct: number; }

export default function CaissePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [remiseGlobale, setRemiseGlobale] = useState(0);
  const [modePaiement, setModePaiement] = useState<'especes' | 'carte'>('especes');
  const [montantRecu, setMontantRecu] = useState('');
  const [view, setView] = useState<'products' | 'cart' | 'payment'>('products');
  const [loading, setLoading] = useState(false);
  const [salesLoading, setSalesLoading] = useState(false);
  const [ventes, setVentes] = useState<any[]>([]);
  const [tab, setTab] = useState<'nouvelle' | 'historique'>('nouvelle');

  const fetchProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products?actif=true&est_louable=false');
      setProducts(data.data.filter((p: Product) => p.quantite_stock > 0));
    } catch { toast.error('Erreur chargement articles'); }
  }, []);

  const fetchVentes = useCallback(async () => {
    setSalesLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await api.get(`/sales?date_debut=${today}&date_fin=${today}`);
      setVentes(data.data);
    } catch {} finally { setSalesLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { if (tab === 'historique') fetchVentes(); }, [tab, fetchVentes]);

  const filtered = products.filter(p =>
    p.nom.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product) => {
    setCart(prev => {
      const exists = prev.find(i => i.product._id === product._id);
      if (exists) {
        if (exists.quantite >= product.quantite_stock) { toast.error('Stock insuffisant'); return prev; }
        return prev.map(i => i.product._id === product._id ? { ...i, quantite: i.quantite + 1 } : i);
      }
      return [...prev, { product, quantite: 1, remise_pct: 0 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.product._id !== id) return i;
      const newQty = i.quantite + delta;
      if (newQty <= 0) return i;
      if (newQty > i.product.quantite_stock) { toast.error('Stock insuffisant'); return i; }
      return { ...i, quantite: newQty };
    }));
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.product._id !== id));

  const sousTotalBrut = cart.reduce((s, i) => s + i.product.prix_vente * i.quantite * (1 - i.remise_pct / 100), 0);
  const remiseMontant = sousTotalBrut * (remiseGlobale / 100);
  const totalFinal = sousTotalBrut - remiseMontant;
  const renduMonnaie = modePaiement === 'especes' ? Math.max(0, parseFloat(montantRecu || '0') - totalFinal) : 0;

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const payload = {
        lignes_vente: cart.map(i => ({ article_id: i.product._id, quantite: i.quantite, prix_unitaire: i.product.prix_vente, remise_pct: i.remise_pct })),
        remise_globale_pct: remiseGlobale,
        mode_paiement: modePaiement,
        montant_recu: modePaiement === 'especes' ? parseFloat(montantRecu || '0') : totalFinal,
      };
      const { data } = await api.post('/sales', payload);
      toast.success(`Vente ${data.data.numero_vente} enregistrée !`);
      setCart([]); setRemiseGlobale(0); setMontantRecu(''); setView('products');
      fetchProducts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la vente');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Caisse</h1>
        <div className="tabs">
          <button className={`tab-btn ${tab === 'nouvelle' ? 'active' : ''}`} onClick={() => setTab('nouvelle')}>Nouvelle vente</button>
          <button className={`tab-btn ${tab === 'historique' ? 'active' : ''}`} onClick={() => setTab('historique')}>Historique</button>
        </div>
      </div>

      {tab === 'historique' ? (
        <div className="page-content">
          {salesLoading ? <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}><Loader2 className="animate-spin" style={{ margin: '0 auto' }} /></div> :
            ventes.length === 0 ? <div className="empty-state"><ShoppingCart size={40} color="#334155" /><p>Aucune vente aujourd'hui</p></div> :
            ventes.map((v: any) => (
              <div key={v._id} className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <span style={{ fontWeight: 700, color: '#f1f5f9' }}>{v.numero_vente}</span>
                  <span style={{ fontWeight: 700, color: v.annulee ? '#ef4444' : '#10b981' }}>{v.annulee ? 'Annulée' : formatDZD(v.total_final)}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                  <span>{v.lignes_vente.length} article(s)</span>
                  <span>•</span>
                  <span>{v.mode_paiement === 'especes' ? '💵 Espèces' : '💳 Carte'}</span>
                  <span>•</span>
                  <span>{new Date(v.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))
          }
        </div>
      ) : (
        <>
          {view === 'products' && (
            <div style={{ padding: '0 1rem' }}>
              <div className="search-bar" style={{ marginBottom: '1rem' }}>
                <Search size={16} color="#64748b" />
                <input placeholder="Rechercher un article..." value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', paddingBottom: '100px' }}>
                {filtered.map(p => (
                  <button key={p._id} onClick={() => addToCart(p)}
                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '0.875rem', padding: '0.875rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.375rem', transition: 'all 0.15s', cursor: 'pointer' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9', lineHeight: 1.3 }}>{p.nom}</span>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: '#3b82f6' }}>{formatDZD(p.prix_vente)}</span>
                    <span style={{ fontSize: '0.7rem', color: p.quantite_stock <= 3 ? '#ef4444' : '#64748b' }}>Stock: {p.quantite_stock}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {view === 'cart' && (
            <div className="page-content">
              {cart.map(item => (
                <div key={item.product._id} className="card" style={{ gap: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f1f5f9' }}>{item.product.nom}</p>
                      <p style={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 700 }}>{formatDZD(item.product.prix_vente)}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.product._id)} style={{ background: 'none', color: '#ef4444', padding: '0.25rem', minHeight: 0 }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <button onClick={() => updateQty(item.product._id, -1)} style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, padding: 0 }}>
                        <Minus size={14} />
                      </button>
                      <span style={{ fontWeight: 700, minWidth: '1.5rem', textAlign: 'center' }}>{item.quantite}</span>
                      <button onClick={() => updateQty(item.product._id, 1)} style={{ width: '32px', height: '32px', borderRadius: '0.5rem', background: 'var(--bg-primary)', border: '1px solid var(--border)', color: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0, padding: 0 }}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <span style={{ fontWeight: 800, color: '#10b981', fontSize: '1rem' }}>
                      {formatDZD(item.product.prix_vente * item.quantite)}
                    </span>
                  </div>
                </div>
              ))}
              <div className="card">
                <div className="input-group">
                  <label className="label">Remise globale (%)</label>
                  <input type="number" min="0" max="100" value={remiseGlobale} onChange={e => setRemiseGlobale(Number(e.target.value))} />
                </div>
                <div className="divider" style={{ margin: '1rem 0' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.875rem' }}>
                    <span>Sous-total</span><span>{formatDZD(sousTotalBrut)}</span>
                  </div>
                  {remiseGlobale > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f59e0b', fontSize: '0.875rem' }}>
                    <span>Remise ({remiseGlobale}%)</span><span>-{formatDZD(remiseMontant)}</span>
                  </div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.2rem', color: '#f1f5f9', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                    <span>TOTAL</span><span style={{ color: '#3b82f6' }}>{formatDZD(totalFinal)}</span>
                  </div>
                </div>
                <button className="btn btn-primary w-full" style={{ marginTop: '1rem' }} onClick={() => setView('payment')}>
                  Passer au paiement <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {view === 'payment' && (
            <div className="page-content">
              <div className="card">
                <h3 className="modal-title" style={{ textAlign: 'left' }}>Mode de paiement</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  {[{ v: 'especes', label: 'Espèces', icon: Banknote }, { v: 'carte', label: 'Carte', icon: CreditCard }].map(({ v, label, icon: Icon }) => (
                    <button key={v} onClick={() => setModePaiement(v as any)}
                      style={{ padding: '1rem', borderRadius: '0.875rem', border: `2px solid ${modePaiement === v ? '#3b82f6' : 'var(--border)'}`, background: modePaiement === v ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: 0 }}>
                      <Icon size={28} color={modePaiement === v ? '#3b82f6' : '#64748b'} />
                      <span style={{ fontWeight: 600, fontSize: '0.875rem', color: modePaiement === v ? '#3b82f6' : '#94a3b8' }}>{label}</span>
                    </button>
                  ))}
                </div>
                <div style={{ background: 'rgba(59,130,246,0.1)', borderRadius: '1rem', padding: '1.25rem', marginBottom: '1.25rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem' }}>TOTAL À PAYER</p>
                  <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#3b82f6' }}>{formatDZD(totalFinal)}</p>
                </div>
                {modePaiement === 'especes' && (
                  <div className="input-group" style={{ marginBottom: '1rem' }}>
                    <label className="label">Montant reçu (DZD)</label>
                    <input type="number" placeholder="0" value={montantRecu} onChange={e => setMontantRecu(e.target.value)} autoFocus />
                    {parseFloat(montantRecu || '0') >= totalFinal && (
                      <div style={{ marginTop: '0.625rem', padding: '0.75rem', background: 'rgba(16,185,129,0.1)', borderRadius: '0.75rem', border: '1px solid rgba(16,185,129,0.3)', display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#10b981', fontWeight: 600 }}>Rendu monnaie</span>
                        <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.1rem' }}>{formatDZD(renduMonnaie)}</span>
                      </div>
                    )}
                  </div>
                )}
                <button className="btn btn-success w-full" onClick={handleSubmit} disabled={loading || (modePaiement === 'especes' && parseFloat(montantRecu || '0') < totalFinal)}>
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <><Check size={18} /> Valider la vente</>}
                </button>
              </div>
            </div>
          )}

          {/* Floating cart button */}
          {cart.length > 0 && view !== 'cart' && view !== 'payment' && (
            <button onClick={() => setView('cart')}
              style={{ position: 'fixed', bottom: '80px', right: '1rem', width: '60px', height: '60px', borderRadius: '50%', background: '#3b82f6', boxShadow: '0 4px 20px rgba(59,130,246,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: 'none', zIndex: 45 }}>
              <ShoppingCart size={24} color="white" />
              <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#ef4444', color: 'white', fontSize: '0.7rem', fontWeight: 800, width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cart.reduce((s, i) => s + i.quantite, 0)}
              </span>
            </button>
          )}

          {(view === 'cart' || view === 'payment') && (
            <button onClick={() => setView(view === 'payment' ? 'cart' : 'products')}
              style={{ position: 'fixed', top: '56px', left: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '0.5rem 0.875rem', color: '#94a3b8', fontWeight: 600, fontSize: '0.85rem', zIndex: 45, display: 'flex', alignItems: 'center', gap: '0.375rem', minHeight: 0 }}>
              ← Retour
            </button>
          )}
        </>
      )}
    </div>
  );
}
