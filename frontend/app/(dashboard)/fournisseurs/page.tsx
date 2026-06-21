'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD } from '@/lib/utils';
import { Truck, Plus, X, Loader2, Package, ChevronRight, Check } from 'lucide-react';
import { toast } from 'sonner';

const STATUT_BC: Record<string, { label: string; color: string }> = {
  en_attente: { label: 'En attente', color: 'rgba(245,158,11,0.2)' },
  recu_partiel: { label: 'Reçu partiel', color: 'rgba(59,130,246,0.2)' },
  recu_total: { label: 'Reçu total', color: 'rgba(16,185,129,0.2)' },
  annule: { label: 'Annulé', color: 'rgba(239,68,68,0.2)' },
};

export default function FournisseursPage() {
  const [tab, setTab] = useState<'fournisseurs' | 'commandes'>('fournisseurs');
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSupForm, setShowSupForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [editSup, setEditSup] = useState<any>(null);
  const [supForm, setSupForm] = useState({ nom: '', telephone: '', email: '', adresse: '' });
  const [orderForm, setOrderForm] = useState({ fournisseur_id: '', lignes: [{ article_id: '', nom_article: '', quantite_commandee: 1, prix_unitaire: '' }] });
  const [submitting, setSubmitting] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [receptionData, setReceptionData] = useState<any[]>([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sR, oR, pR] = await Promise.all([
        api.get('/suppliers'), api.get('/purchase-orders'), api.get('/products?actif=true')
      ]);
      setSuppliers(sR.data.data); setOrders(oR.data.data); setProducts(pR.data.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleSupSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      if (editSup) { await api.put(`/suppliers/${editSup._id}`, supForm); toast.success('Fournisseur mis à jour'); }
      else { await api.post('/suppliers', supForm); toast.success('Fournisseur créé'); }
      setShowSupForm(false); setEditSup(null); setSupForm({ nom: '', telephone: '', email: '', adresse: '' }); fetchAll();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSubmitting(false); }
  };

  const addLigne = () => setOrderForm(p => ({ ...p, lignes: [...p.lignes, { article_id: '', nom_article: '', quantite_commandee: 1, prix_unitaire: '' }] }));
  const removeLigne = (i: number) => setOrderForm(p => ({ ...p, lignes: p.lignes.filter((_, idx) => idx !== i) }));
  const updateLigne = (i: number, field: string, value: any) => {
    setOrderForm(p => {
      const lignes = [...p.lignes];
      lignes[i] = { ...lignes[i], [field]: value };
      if (field === 'article_id') {
        const prod = products.find((pr: any) => pr._id === value);
        if (prod) { lignes[i].nom_article = prod.nom; lignes[i].prix_unitaire = String(prod.prix_achat); }
      }
      return { ...p, lignes };
    });
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const payload = { fournisseur_id: orderForm.fournisseur_id, lignes_commande: orderForm.lignes.map(l => ({ ...l, quantite_commandee: Number(l.quantite_commandee), prix_unitaire: parseFloat(l.prix_unitaire) })) };
      const { data } = await api.post('/purchase-orders', payload);
      toast.success(`Bon ${data.data.numero_bon} créé`);
      setShowOrderForm(false); setOrderForm({ fournisseur_id: '', lignes: [{ article_id: '', nom_article: '', quantite_commandee: 1, prix_unitaire: '' }] }); fetchAll();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSubmitting(false); }
  };

  const openReception = (order: any) => {
    setSelectedOrder(order);
    setReceptionData(order.lignes_commande.map((l: any) => ({ article_id: l.article_id, qte_restante: l.quantite_commandee - l.quantite_recue, quantite_recue: 0 })));
  };

  const handleReception = async () => {
    try {
      const lignes_recues = receptionData.filter(r => r.quantite_recue > 0).map(r => ({ article_id: r.article_id, quantite_recue: r.quantite_recue }));
      await api.post(`/purchase-orders/${selectedOrder._id}/receptionner`, { lignes_recues });
      toast.success('Réception enregistrée et stock mis à jour !');
      setSelectedOrder(null); fetchAll();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Fournisseurs</h1>
        <button className="btn btn-primary" onClick={() => tab === 'fournisseurs' ? (setEditSup(null), setSupForm({ nom: '', telephone: '', email: '', adresse: '' }), setShowSupForm(true)) : setShowOrderForm(true)}
          style={{ padding: '0 1rem', minHeight: '40px', fontSize: '0.85rem' }}>
          <Plus size={16} /> {tab === 'fournisseurs' ? 'Fournisseur' : 'Bon commande'}
        </button>
      </div>
      <div style={{ padding: '0 1rem 0.75rem' }}>
        <div className="tabs">
          <button className={`tab-btn ${tab === 'fournisseurs' ? 'active' : ''}`} onClick={() => setTab('fournisseurs')}>Fournisseurs</button>
          <button className={`tab-btn ${tab === 'commandes' ? 'active' : ''}`} onClick={() => setTab('commandes')}>Bons de commande</button>
        </div>
      </div>

      {tab === 'fournisseurs' && (
        <div className="page-content">
          {loading ? <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div>
            : suppliers.length === 0 ? <div className="empty-state"><Truck size={40} color="#334155" /><p>Aucun fournisseur</p></div>
            : suppliers.map((s: any) => (
              <div key={s._id} className="list-item" style={{ justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontWeight: 700, color: '#f1f5f9' }}>{s.nom}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{s.telephone} {s.email && `• ${s.email}`}</p>
                </div>
                <button onClick={() => { setEditSup(s); setSupForm({ nom: s.nom, telephone: s.telephone, email: s.email, adresse: s.adresse }); setShowSupForm(true); }}
                  style={{ background: 'none', color: '#64748b', padding: '0.5rem', minHeight: 0 }}>
                  <ChevronRight size={18} />
                </button>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'commandes' && (
        <div className="page-content">
          {loading ? <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div>
            : orders.length === 0 ? <div className="empty-state"><Package size={40} color="#334155" /><p>Aucun bon de commande</p></div>
            : orders.map((o: any) => {
              const info = STATUT_BC[o.statut] || { label: o.statut, color: 'rgba(100,116,139,0.2)' };
              return (
                <div key={o._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: '#3b82f6' }}>{o.numero_bon}</span>
                    <span className="badge" style={{ background: info.color, color: '#f1f5f9' }}>{info.label}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem' }}>{o.fournisseur_id?.nom}</p>
                  <p style={{ fontWeight: 700, color: '#10b981', marginBottom: '0.625rem' }}>{formatDZD(o.total_commande)}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>{o.lignes_commande.length} article(s) • {new Date(o.date_commande).toLocaleDateString('fr-FR')}</p>
                  {(o.statut === 'en_attente' || o.statut === 'recu_partiel') && (
                    <button className="btn btn-success w-full" style={{ fontSize: '0.85rem', minHeight: '40px' }} onClick={() => openReception(o)}>
                      <Check size={16} /> Réceptionner la commande
                    </button>
                  )}
                </div>
              );
            })
          }
        </div>
      )}

      {/* Supplier Form */}
      {showSupForm && (
        <div className="modal-backdrop" onClick={() => setShowSupForm(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontWeight: 700, color: '#f1f5f9' }}>{editSup ? 'Modifier fournisseur' : 'Nouveau fournisseur'}</h2>
              <button onClick={() => setShowSupForm(false)} style={{ background: 'none', color: '#64748b', padding: 0, minHeight: 0 }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[['nom', 'Nom *', true], ['telephone', 'Téléphone', false], ['email', 'Email', false], ['adresse', 'Adresse', false]].map(([f, l, req]) => (
                <div key={f as string} className="input-group">
                  <label className="label">{l as string}</label>
                  <input required={req as boolean} value={(supForm as any)[f as string]} onChange={e => setSupForm(p => ({ ...p, [f as string]: e.target.value }))} placeholder={l as string} />
                </div>
              ))}
              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>{submitting ? <Loader2 size={18} className="animate-spin" /> : editSup ? 'Mettre à jour' : 'Créer'}</button>
            </form>
          </div>
        </div>
      )}

      {/* Order Form */}
      {showOrderForm && (
        <div className="modal-backdrop" onClick={() => setShowOrderForm(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontWeight: 700, color: '#f1f5f9' }}>Nouveau bon de commande</h2>
              <button onClick={() => setShowOrderForm(false)} style={{ background: 'none', color: '#64748b', padding: 0, minHeight: 0 }}><X size={20} /></button>
            </div>
            <form onSubmit={handleOrderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div className="input-group">
                <label className="label">Fournisseur *</label>
                <select required value={orderForm.fournisseur_id} onChange={e => setOrderForm(p => ({ ...p, fournisseur_id: e.target.value }))}>
                  <option value="">Sélectionner...</option>
                  {suppliers.map((s: any) => <option key={s._id} value={s._id}>{s.nom}</option>)}
                </select>
              </div>
              {orderForm.lignes.map((l, i) => (
                <div key={i} style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.875rem', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.8rem', color: '#94a3b8' }}>Article {i + 1}</span>
                    {i > 0 && <button type="button" onClick={() => removeLigne(i)} style={{ background: 'none', color: '#ef4444', padding: 0, minHeight: 0 }}><X size={14} /></button>}
                  </div>
                  <select value={l.article_id} onChange={e => updateLigne(i, 'article_id', e.target.value)} style={{ marginBottom: '0.5rem' }}>
                    <option value="">Choisir un article...</option>
                    {products.map((p: any) => <option key={p._id} value={p._id}>{p.nom}</option>)}
                  </select>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input type="number" min="1" placeholder="Qté" value={l.quantite_commandee} onChange={e => updateLigne(i, 'quantite_commandee', e.target.value)} />
                    <input type="number" min="0" placeholder="Prix unitaire DZD" value={l.prix_unitaire} onChange={e => updateLigne(i, 'prix_unitaire', e.target.value)} />
                  </div>
                </div>
              ))}
              <button type="button" onClick={addLigne} className="btn btn-ghost w-full" style={{ fontSize: '0.85rem' }}><Plus size={16} /> Ajouter un article</button>
              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>{submitting ? <Loader2 size={18} className="animate-spin" /> : 'Créer le bon de commande'}</button>
            </form>
          </div>
        </div>
      )}

      {/* Reception Modal */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>Réception — {selectedOrder.numero_bon}</h2>
            <p style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: '1.25rem' }}>Indiquez les quantités reçues</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {selectedOrder.lignes_commande.map((l: any, i: number) => {
                const restant = l.quantite_commandee - l.quantite_recue;
                return (
                  <div key={i} style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.875rem' }}>
                    <p style={{ fontWeight: 600, color: '#f1f5f9', marginBottom: '0.5rem' }}>{l.nom_article}</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>Commandé: {l.quantite_commandee} | Déjà reçu: {l.quantite_recue} | Restant: {restant}</p>
                    <input type="number" min="0" max={restant} placeholder={`Qté reçue (max ${restant})`}
                      value={receptionData[i]?.quantite_recue || ''} onChange={e => setReceptionData(prev => prev.map((r, idx) => idx === i ? { ...r, quantite_recue: parseInt(e.target.value) || 0 } : r))} />
                  </div>
                );
              })}
            </div>
            <button className="btn btn-success w-full" onClick={handleReception}><Check size={18} /> Confirmer la réception</button>
          </div>
        </div>
      )}
    </div>
  );
}
