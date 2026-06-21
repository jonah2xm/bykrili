'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD, CATEGORIE_LABELS, ETAT_LOCATION_COLORS, ETAT_LOCATION_LABELS } from '@/lib/utils';
import { Package, Plus, Search, AlertTriangle, Loader2, X, Edit2, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = ['velo', 'scooter', 'piece', 'accessoire'];

const emptyForm = { nom: '', description: '', categorie: 'piece', prix_vente: '', prix_achat: '', quantite_stock: '', seuil_alerte: '5', est_louable: false, code_barre: '' };

export default function InventairePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('');
  const [filterAlert, setFilterAlert] = useState(false);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [adjustModal, setAdjustModal] = useState<any | null>(null);
  const [adjustData, setAdjustData] = useState({ type: 'entree', quantite: '', motif: '' });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ actif: 'true' });
      if (filterCat) params.append('categorie', filterCat);
      if (filterAlert) params.append('alerte_stock', 'true');
      if (search) params.append('search', search);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data);
    } catch { toast.error('Erreur chargement inventaire'); }
    finally { setLoading(false); }
  }, [filterCat, filterAlert, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openEdit = (p: any) => { setEditProduct(p); setForm({ ...p, prix_vente: String(p.prix_vente), prix_achat: String(p.prix_achat), quantite_stock: String(p.quantite_stock), seuil_alerte: String(p.seuil_alerte) }); setShowForm(true); };
  const openCreate = () => { setEditProduct(null); setForm(emptyForm); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, prix_vente: parseFloat(form.prix_vente), prix_achat: parseFloat(form.prix_achat), quantite_stock: parseInt(form.quantite_stock), seuil_alerte: parseInt(form.seuil_alerte) };
      if (editProduct) {
        await api.put(`/products/${editProduct._id}`, payload);
        toast.success('Article mis à jour');
      } else {
        await api.post('/products', payload);
        toast.success('Article créé');
      }
      setShowForm(false); fetchProducts();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSubmitting(false); }
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/products/${adjustModal._id}/ajustement-stock`, { ...adjustData, quantite: parseInt(adjustData.quantite) });
      toast.success('Stock ajusté');
      setAdjustModal(null); fetchProducts();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const handleArchive = async (id: string) => {
    if (!confirm('Archiver cet article ?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Article archivé'); fetchProducts();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventaire</h1>
        <button className="btn btn-primary" onClick={openCreate} style={{ padding: '0 1rem', minHeight: '40px', fontSize: '0.85rem' }}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      <div style={{ padding: '0 1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
        <div className="search-bar">
          <Search size={15} color="#64748b" />
          <input placeholder="Rechercher un article..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          <button className={`tab-btn ${!filterCat && !filterAlert ? 'active' : ''}`} onClick={() => { setFilterCat(''); setFilterAlert(false); }}>Tous</button>
          {CATEGORIES.map(c => (
            <button key={c} className={`tab-btn ${filterCat === c ? 'active' : ''}`} onClick={() => { setFilterCat(c); setFilterAlert(false); }}>
              {CATEGORIE_LABELS[c]}
            </button>
          ))}
          <button className={`tab-btn ${filterAlert ? 'active' : ''}`} onClick={() => { setFilterAlert(!filterAlert); setFilterCat(''); }}
            style={filterAlert ? { background: 'rgba(239,68,68,0.2)', color: '#ef4444', borderColor: '#ef4444' } : {}}>
            <AlertTriangle size={12} /> Alertes
          </button>
        </div>
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div>
        ) : products.length === 0 ? (
          <div className="empty-state"><Package size={40} color="#334155" /><p>Aucun article trouvé</p></div>
        ) : products.map((p: any) => {
          const isAlert = p.quantite_stock <= p.seuil_alerte;
          return (
            <div key={p._id} className="card" style={isAlert ? { borderColor: 'rgba(239,68,68,0.4)' } : {}}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: '#f1f5f9' }}>{p.nom}</p>
                    {isAlert && <AlertTriangle size={14} color="#ef4444" />}
                    {p.est_louable && <span className="badge" style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981', fontSize: '0.65rem' }}>Louable</span>}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{CATEGORIE_LABELS[p.categorie]}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.375rem' }}>
                  <button onClick={() => openEdit(p)} style={{ background: 'none', color: '#64748b', padding: '0.375rem', minHeight: 0, borderRadius: '0.5rem' }}><Edit2 size={15} /></button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ background: 'var(--bg-primary)', borderRadius: '0.5rem', padding: '0.5rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.65rem', color: '#64748b' }}>VENTE</p>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#10b981' }}>{formatDZD(p.prix_vente)}</p>
                </div>
                <div style={{ background: 'var(--bg-primary)', borderRadius: '0.5rem', padding: '0.5rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.65rem', color: '#64748b' }}>STOCK</p>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, color: isAlert ? '#ef4444' : '#f1f5f9' }}>{p.quantite_stock}</p>
                </div>
                <div style={{ background: 'var(--bg-primary)', borderRadius: '0.5rem', padding: '0.5rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.65rem', color: '#64748b' }}>SEUIL</p>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b' }}>{p.seuil_alerte}</p>
                </div>
              </div>
              {p.est_louable && (
                <div style={{ marginBottom: '0.625rem' }}>
                  <span className="badge" style={{ ...(ETAT_LOCATION_COLORS[p.etat_location]?.split(' ').reduce((acc: any, cls: string) => { if (cls.startsWith('bg-')) acc.background = cls.replace('bg-', '').replace('/20', ''); else if (cls.startsWith('text-')) acc.color = cls; return acc; }, {})) }}>
                    {ETAT_LOCATION_LABELS[p.etat_location]}
                  </span>
                </div>
              )}
              <button onClick={() => setAdjustModal(p)} className="btn btn-ghost w-full" style={{ fontSize: '0.8rem', minHeight: '36px' }}>
                Ajuster le stock
              </button>
            </div>
          );
        })}
      </div>

      {/* Create/Edit Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontWeight: 700, color: '#f1f5f9' }}>{editProduct ? 'Modifier l\'article' : 'Nouvel article'}</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', color: '#64748b', padding: '0.25rem', minHeight: 0 }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="input-group"><label className="label">Nom *</label><input required value={form.nom} onChange={e => setForm((p: any) => ({ ...p, nom: e.target.value }))} placeholder="Nom de l'article" /></div>
              <div className="input-group">
                <label className="label">Catégorie *</label>
                <select value={form.categorie} onChange={e => setForm((p: any) => ({ ...p, categorie: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORIE_LABELS[c]}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="input-group"><label className="label">Prix vente (DZD) *</label><input type="number" required min="0" value={form.prix_vente} onChange={e => setForm((p: any) => ({ ...p, prix_vente: e.target.value }))} /></div>
                <div className="input-group"><label className="label">Prix achat (DZD) *</label><input type="number" required min="0" value={form.prix_achat} onChange={e => setForm((p: any) => ({ ...p, prix_achat: e.target.value }))} /></div>
                <div className="input-group"><label className="label">Stock initial</label><input type="number" min="0" value={form.quantite_stock} onChange={e => setForm((p: any) => ({ ...p, quantite_stock: e.target.value }))} /></div>
                <div className="input-group"><label className="label">Seuil alerte</label><input type="number" min="0" value={form.seuil_alerte} onChange={e => setForm((p: any) => ({ ...p, seuil_alerte: e.target.value }))} /></div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: '0.75rem' }}>
                <input type="checkbox" id="louable" checked={form.est_louable} onChange={e => setForm((p: any) => ({ ...p, est_louable: e.target.checked }))} style={{ width: '18px', height: '18px', accentColor: '#3b82f6' }} />
                <label htmlFor="louable" style={{ color: '#f1f5f9', fontWeight: 600, fontSize: '0.875rem' }}>Disponible à la location</label>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : editProduct ? 'Mettre à jour' : 'Créer'}
                </button>
                {editProduct && <button type="button" onClick={() => handleArchive(editProduct._id)} className="btn btn-danger" style={{ padding: '0 1rem' }}>Archiver</button>}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjust Modal */}
      {adjustModal && (
        <div className="modal-backdrop" onClick={() => setAdjustModal(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>Ajustement stock</h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>{adjustModal.nom} — Stock actuel: <strong style={{ color: '#3b82f6' }}>{adjustModal.quantite_stock}</strong></p>
            <form onSubmit={handleAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="input-group">
                <label className="label">Type de mouvement</label>
                <select value={adjustData.type} onChange={e => setAdjustData(p => ({ ...p, type: e.target.value }))}>
                  <option value="entree">Entrée (réception fournisseur, retour)</option>
                  <option value="sortie">Sortie (perte, casse, vol)</option>
                  <option value="ajustement">Ajustement direct (inventaire)</option>
                </select>
              </div>
              <div className="input-group">
                <label className="label">{adjustData.type === 'ajustement' ? 'Nouveau stock total' : 'Quantité'}</label>
                <input type="number" required min="0" value={adjustData.quantite} onChange={e => setAdjustData(p => ({ ...p, quantite: e.target.value }))} />
              </div>
              <div className="input-group">
                <label className="label">Motif *</label>
                <input required value={adjustData.motif} onChange={e => setAdjustData(p => ({ ...p, motif: e.target.value }))} placeholder="Ex: Livraison fournisseur, Inventaire..." />
              </div>
              <button type="submit" className="btn btn-primary w-full">Confirmer l'ajustement</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
