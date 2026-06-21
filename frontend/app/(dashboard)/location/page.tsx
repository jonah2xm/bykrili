'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD, formatDuration, ETAT_LOCATION_COLORS, ETAT_LOCATION_LABELS } from '@/lib/utils';
import { Search, Play, Square, Clock, Bike, Loader2, Plus, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

export default function LocationPage() {
  const [engins, setEngins] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [actives, setActives] = useState<any[]>([]);
  const [tarifs, setTarifs] = useState<any[]>([]);
  const [tab, setTab] = useState<'actives' | 'demarrer' | 'historique'>('actives');
  const [histLoading, setHistLoading] = useState(false);
  const [historique, setHistorique] = useState<any[]>([]);

  // Form state
  const [selectedEngin, setSelectedEngin] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [newClientMode, setNewClientMode] = useState(false);
  const [newClient, setNewClient] = useState({ nom: '', prenom: '', numero_cin_passeport: '', telephone: '' });
  const [caution, setCaution] = useState('');
  const [clientSearch, setClientSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [cloturingId, setCloturingId] = useState('');
  const [modePaiementCloture, setModePaiementCloture] = useState('especes');

  const fetchData = useCallback(async () => {
    try {
      const [enR, clR, acR, taR] = await Promise.all([
        api.get('/products/louables'),
        api.get('/clients?search='),
        api.get('/locations/actives'),
        api.get('/settings/tarifs-location'),
      ]);
      setEngins(enR.data.data);
      setClients(clR.data.data);
      setActives(acR.data.data);
      setTarifs(taR.data.data);
    } catch { toast.error('Erreur chargement données'); }
  }, []);

  const fetchHistorique = useCallback(async () => {
    setHistLoading(true);
    try {
      const { data } = await api.get('/locations?statut=cloture&limit=30');
      setHistorique(data.data);
    } finally { setHistLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (tab === 'historique') fetchHistorique(); }, [tab, fetchHistorique]);

  const getTarifForEngin = (enginId: string) => {
    const engin = engins.find(e => e._id === enginId);
    if (!engin) return null;
    return tarifs.find(t => t.categorie === engin.categorie);
  };

  const handleDemarrer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEngin) { toast.error('Sélectionnez un engin'); return; }
    setLoading(true);
    try {
      let clientId = selectedClient;
      if (newClientMode) {
        const { data: cl } = await api.post('/clients', newClient);
        clientId = cl.data._id;
      }
      if (!clientId) { toast.error('Sélectionnez ou créez un client'); setLoading(false); return; }
      await api.post('/locations/demarrer', { engin_id: selectedEngin, client_id: clientId, caution_montant: caution ? parseFloat(caution) : undefined });
      toast.success('Location démarrée !');
      setSelectedEngin(''); setSelectedClient(''); setCaution(''); setNewClientMode(false);
      setNewClient({ nom: '', prenom: '', numero_cin_passeport: '', telephone: '' });
      setTab('actives'); fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setLoading(false); }
  };

  const handleCloturer = async (sessionId: string) => {
    setCloturingId(sessionId);
    try {
      const { data } = await api.post(`/locations/${sessionId}/cloturer`, { mode_paiement: modePaiementCloture });
      toast.success(`Location clôturée — ${formatDZD(data.data.montant_total)}`);
      fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally { setCloturingId(''); }
  };

  const disponibles = engins.filter(e => e.etat_location === 'disponible');
  const filteredClients = clients.filter(c =>
    `${c.nom} ${c.prenom} ${c.numero_cin_passeport}`.toLowerCase().includes(clientSearch.toLowerCase())
  );
  const selectedEnginTarif = selectedEngin ? getTarifForEngin(selectedEngin) : null;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Location</h1>
      </div>
      <div style={{ padding: '0 1rem 0.5rem' }}>
        <div className="tabs">
          {[['actives', `En cours (${actives.length})`], ['demarrer', '+ Démarrer'], ['historique', 'Historique']].map(([v, l]) => (
            <button key={v} className={`tab-btn ${tab === v ? 'active' : ''}`} onClick={() => setTab(v as any)}>{l}</button>
          ))}
        </div>
      </div>

      {/* ACTIVE SESSIONS */}
      {tab === 'actives' && (
        <div className="page-content">
          {actives.length === 0 ? (
            <div className="empty-state"><Bike size={40} color="#334155" /><p>Aucune location en cours</p>
              <button className="btn btn-primary" onClick={() => setTab('demarrer')}><Plus size={16} /> Démarrer une location</button>
            </div>
          ) : actives.map((loc: any) => {
            const dureeMin = Math.round((Date.now() - new Date(loc.heure_debut).getTime()) / 60000);
            const dureeFacturee = Math.ceil(dureeMin / 30) * 30;
            const montantEstime = Math.round((loc.tarif_horaire / 60) * dureeFacturee);
            return (
              <div key={loc._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.875rem' }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: '#f1f5f9' }}>{loc.engin_id?.nom}</p>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{loc.client_id?.nom} {loc.client_id?.prenom}</p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>CIN: {loc.client_id?.numero_cin_passeport}</p>
                  </div>
                  <span className="badge" style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981' }}>
                    <Clock size={12} style={{ marginRight: '3px' }} />
                    {formatDuration(dureeMin)}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem', fontSize: '0.8rem' }}>
                  <div style={{ flex: 1, background: 'var(--bg-primary)', borderRadius: '0.625rem', padding: '0.5rem', textAlign: 'center' }}>
                    <p style={{ color: '#64748b', fontSize: '0.7rem' }}>Tarif/h</p>
                    <p style={{ fontWeight: 700, color: '#f1f5f9' }}>{formatDZD(loc.tarif_horaire)}</p>
                  </div>
                  <div style={{ flex: 1, background: 'var(--bg-primary)', borderRadius: '0.625rem', padding: '0.5rem', textAlign: 'center' }}>
                    <p style={{ color: '#64748b', fontSize: '0.7rem' }}>Estimé</p>
                    <p style={{ fontWeight: 700, color: '#3b82f6' }}>{formatDZD(montantEstime)}</p>
                  </div>
                  {loc.caution_montant > 0 && <div style={{ flex: 1, background: 'var(--bg-primary)', borderRadius: '0.625rem', padding: '0.5rem', textAlign: 'center' }}>
                    <p style={{ color: '#64748b', fontSize: '0.7rem' }}>Caution</p>
                    <p style={{ fontWeight: 700, color: '#f59e0b' }}>{formatDZD(loc.caution_montant)}</p>
                  </div>}
                </div>
                <select value={modePaiementCloture} onChange={e => setModePaiementCloture(e.target.value)} style={{ marginBottom: '0.625rem' }}>
                  <option value="especes">Paiement en espèces</option>
                  <option value="carte">Paiement par carte</option>
                </select>
                <button className="btn btn-danger w-full" onClick={() => handleCloturer(loc._id)} disabled={cloturingId === loc._id}>
                  {cloturingId === loc._id ? <Loader2 size={16} className="animate-spin" /> : <><Square size={16} /> Clôturer la location</>}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* START RENTAL */}
      {tab === 'demarrer' && (
        <form onSubmit={handleDemarrer} className="page-content">
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#f1f5f9' }}>Choisir l'engin</h3>
            {disponibles.length === 0 ? (
              <p style={{ color: '#ef4444', fontSize: '0.875rem' }}>Aucun engin disponible</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {disponibles.map((e: any) => {
                  const tarif = tarifs.find(t => t.categorie === e.categorie);
                  return (
                    <button key={e._id} type="button" onClick={() => setSelectedEngin(e._id)}
                      style={{ padding: '0.875rem', borderRadius: '0.875rem', border: `2px solid ${selectedEngin === e._id ? '#3b82f6' : 'var(--border)'}`, background: selectedEngin === e._id ? 'rgba(59,130,246,0.1)' : 'var(--bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', minHeight: 0 }}>
                      <div style={{ textAlign: 'left' }}>
                        <p style={{ fontWeight: 600, color: '#f1f5f9' }}>{e.nom}</p>
                        <p style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize' }}>{e.categorie}</p>
                      </div>
                      <span style={{ fontWeight: 700, color: '#3b82f6', fontSize: '0.9rem' }}>{tarif ? formatDZD(tarif.tarif_horaire) + '/h' : 'N/A'}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedEnginTarif && (
            <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '0.875rem', padding: '0.875rem' }}>
              <p style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600 }}>Caution par défaut: {formatDZD(selectedEnginTarif.caution_montant)}</p>
            </div>
          )}

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.875rem' }}>
              <h3 style={{ fontWeight: 700, color: '#f1f5f9' }}>Client</h3>
              <button type="button" onClick={() => setNewClientMode(!newClientMode)}
                style={{ background: 'none', color: '#3b82f6', fontSize: '0.8rem', fontWeight: 600, padding: 0, minHeight: 0 }}>
                {newClientMode ? 'Client existant' : '+ Nouveau client'}
              </button>
            </div>

            {newClientMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[['nom', 'Nom'], ['prenom', 'Prénom'], ['numero_cin_passeport', 'N° CIN / Passeport *'], ['telephone', 'Téléphone']].map(([field, lbl]) => (
                  <div key={field} className="input-group">
                    <label className="label">{lbl}</label>
                    <input required={field === 'numero_cin_passeport' || field === 'nom' || field === 'prenom'}
                      value={(newClient as any)[field]} onChange={e => setNewClient(prev => ({ ...prev, [field]: e.target.value }))} placeholder={lbl} />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="search-bar" style={{ marginBottom: '0.75rem' }}>
                  <Search size={15} color="#64748b" />
                  <input placeholder="Rechercher un client..." value={clientSearch} onChange={e => setClientSearch(e.target.value)} />
                </div>
                <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {filteredClients.slice(0, 8).map((c: any) => (
                    <button key={c._id} type="button" onClick={() => setSelectedClient(c._id)}
                      style={{ padding: '0.625rem 0.75rem', borderRadius: '0.625rem', border: `1px solid ${selectedClient === c._id ? '#3b82f6' : 'var(--border)'}`, background: selectedClient === c._id ? 'rgba(59,130,246,0.1)' : 'var(--bg-primary)', textAlign: 'left', cursor: 'pointer', minHeight: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f1f5f9' }}>{c.nom} {c.prenom}</p>
                      <p style={{ fontSize: '0.7rem', color: '#64748b' }}>CIN: {c.numero_cin_passeport}</p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="card">
            <div className="input-group">
              <label className="label">Caution (DZD)</label>
              <input type="number" min="0" value={caution} onChange={e => setCaution(e.target.value)} placeholder={selectedEnginTarif ? String(selectedEnginTarif.caution_montant) : '0'} />
            </div>
          </div>

          <button type="submit" className="btn btn-success w-full" disabled={loading || !selectedEngin || (!selectedClient && !newClientMode)}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : <><Play size={18} /> Démarrer la location</>}
          </button>
        </form>
      )}

      {/* HISTORY */}
      {tab === 'historique' && (
        <div className="page-content">
          {histLoading ? <div style={{ textAlign: 'center', padding: '2rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div> :
            historique.length === 0 ? <div className="empty-state"><Clock size={40} color="#334155" /><p>Aucune location terminée</p></div> :
            historique.map((loc: any) => (
              <div key={loc._id} className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.875rem' }}>{loc.engin_id?.nom}</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{loc.client_id?.nom} {loc.client_id?.prenom}</p>
                  </div>
                  <span style={{ fontWeight: 800, color: '#10b981', fontSize: '1rem' }}>{formatDZD(loc.montant_total)}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: '#64748b' }}>
                  <span>⏱ {formatDuration(loc.duree_facturee_minutes)}</span>
                  <span>• {loc.mode_paiement === 'especes' ? '💵' : '💳'} {loc.mode_paiement}</span>
                  <span>• {new Date(loc.heure_debut).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}
