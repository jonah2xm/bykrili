'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { STATUT_REPAIR_LABELS, STATUT_REPAIR_COLORS, formatDZD } from '@/lib/utils';
import { Wrench, Plus, Search, ChevronRight, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

const STATUTS = ['en_attente', 'en_cours', 'termine', 'annule'];

export default function ReparationsPage() {
  const [repairs, setRepairs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [form, setForm] = useState({ nom_client_externe: '', telephone_client: '', description_vehicule: '', description_panne: '', main_oeuvre_montant: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [updatingStatut, setUpdatingStatut] = useState('');

  const fetchRepairs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatut) params.append('statut', filterStatut);
      if (search) params.append('search', search);
      const { data } = await api.get(`/repairs?${params}`);
      setRepairs(data.data);
    } catch { toast.error('Erreur chargement réparations'); }
    finally { setLoading(false); }
  }, [filterStatut, search]);

  useEffect(() => { fetchRepairs(); }, [fetchRepairs]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/repairs', { ...form, main_oeuvre_montant: parseFloat(form.main_oeuvre_montant || '0') });
      toast.success('Ordre de réparation créé !');
      setShowForm(false);
      setForm({ nom_client_externe: '', telephone_client: '', description_vehicule: '', description_panne: '', main_oeuvre_montant: '', notes: '' });
      fetchRepairs();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setSubmitting(false); }
  };

  const handleUpdateStatut = async (id: string, statut: string) => {
    setUpdatingStatut(id);
    try {
      await api.patch(`/repairs/${id}/statut`, { statut });
      toast.success(`Statut mis à jour: ${STATUT_REPAIR_LABELS[statut]}`);
      fetchRepairs();
      if (selected?._id === id) setSelected({ ...selected, statut });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setUpdatingStatut(''); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Réparations</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)} style={{ padding: '0 1rem', minHeight: '40px', fontSize: '0.85rem' }}>
          <Plus size={16} /> Nouveau
        </button>
      </div>

      <div style={{ padding: '0 1rem 0.75rem' }}>
        <div className="search-bar" style={{ marginBottom: '0.75rem' }}>
          <Search size={15} color="#64748b" />
          <input placeholder="Rechercher ordre, client, véhicule..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tabs">
          <button className={`tab-btn ${!filterStatut ? 'active' : ''}`} onClick={() => setFilterStatut('')}>Tous</button>
          {STATUTS.map(s => (
            <button key={s} className={`tab-btn ${filterStatut === s ? 'active' : ''}`} onClick={() => setFilterStatut(s)}>
              {STATUT_REPAIR_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div>
        ) : repairs.length === 0 ? (
          <div className="empty-state"><Wrench size={40} color="#334155" /><p>Aucune réparation trouvée</p></div>
        ) : repairs.map((r: any) => (
          <button key={r._id} onClick={() => setSelected(r)} style={{ width: '100%', background: 'none', border: 'none', padding: 0 }}>
            <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem', width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#3b82f6' }}>{r.numero_ordre}</span>
                  <span className="badge" style={{ ...Object.fromEntries(STATUT_REPAIR_COLORS[r.statut]?.split(' ').map((c: string) => [c.startsWith('bg-') ? 'background' : 'color', c]) || []) }}>
                    {STATUT_REPAIR_LABELS[r.statut]}
                  </span>
                </div>
                <ChevronRight size={16} color="#475569" />
              </div>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f1f5f9' }}>{r.nom_client_externe || `${r.client_id?.nom} ${r.client_id?.prenom}`}</p>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{r.description_vehicule}</p>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(r.date_entree).toLocaleDateString('fr-FR')}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#f1f5f9' }}>Nouvel ordre de réparation</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', color: '#64748b', padding: '0.25rem', minHeight: 0 }}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[
                ['nom_client_externe', 'Nom du client *', 'text', true],
                ['telephone_client', 'Téléphone', 'tel', false],
                ['description_vehicule', 'Description véhicule * (marque, modèle, couleur)', 'text', true],
                ['description_panne', 'Description de la panne *', 'text', true],
                ['main_oeuvre_montant', 'Main d\'œuvre (DZD)', 'number', false],
                ['notes', 'Notes internes', 'text', false],
              ].map(([field, label, type, required]) => (
                <div key={field as string} className="input-group">
                  <label className="label">{label as string}</label>
                  <input type={type as string} required={required as boolean} value={(form as any)[field as string]}
                    onChange={e => setForm(prev => ({ ...prev, [field as string]: e.target.value }))} placeholder={label as string} />
                </div>
              ))}
              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Créer l\'ordre'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontWeight: 700, color: '#3b82f6' }}>{selected.numero_ordre}</h2>
              <button onClick={() => setSelected(null)} style={{ background: 'none', color: '#64748b', padding: '0.25rem', minHeight: 0 }}><X size={20} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.875rem' }}>
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>CLIENT</p>
                <p style={{ fontWeight: 600, color: '#f1f5f9' }}>{selected.nom_client_externe || `${selected.client_id?.nom} ${selected.client_id?.prenom}`}</p>
                {selected.telephone_client && <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{selected.telephone_client}</p>}
              </div>
              <div style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.875rem' }}>
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>VÉHICULE</p>
                <p style={{ fontWeight: 600, color: '#f1f5f9' }}>{selected.description_vehicule}</p>
              </div>
              <div style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.875rem' }}>
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>PANNE</p>
                <p style={{ color: '#f1f5f9' }}>{selected.description_panne}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.75rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.7rem', color: '#64748b' }}>Main d'œuvre</p>
                  <p style={{ fontWeight: 700, color: '#f1f5f9' }}>{formatDZD(selected.main_oeuvre_montant)}</p>
                </div>
                <div style={{ background: 'var(--bg-primary)', borderRadius: '0.75rem', padding: '0.75rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.7rem', color: '#64748b' }}>Total facturé</p>
                  <p style={{ fontWeight: 700, color: '#10b981' }}>{formatDZD(selected.total_facture)}</p>
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginBottom: '0.625rem' }}>CHANGER LE STATUT</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {STATUTS.filter(s => s !== selected.statut).map(s => (
                <button key={s} onClick={() => handleUpdateStatut(selected._id, s)} disabled={updatingStatut === selected._id}
                  className="btn btn-ghost" style={{ fontSize: '0.8rem', minHeight: '44px' }}>
                  {updatingStatut === selected._id ? <Loader2 size={14} className="animate-spin" /> : STATUT_REPAIR_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
