'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FileBarChart, TrendingUp, Loader2, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function RapportsPage() {
  const [tab, setTab] = useState<'mensuel' | 'ventes' | 'locations' | 'top'>('mensuel');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (tab === 'mensuel') res = await api.get(`/reports/mensuel?mois=${mois}&annee=${annee}`);
      else if (tab === 'ventes') {
        const today = new Date().toISOString().split('T')[0];
        res = await api.get(`/reports/ventes-journalieres?date=${dateDebut || today}`);
      }
      else if (tab === 'locations') res = await api.get(`/reports/locations${dateDebut ? `?date_debut=${dateDebut}&date_fin=${dateFin || dateDebut}` : ''}`);
      else if (tab === 'top') res = await api.get(`/reports/top-produits?limit=10${dateDebut ? `&date_debut=${dateDebut}&date_fin=${dateFin}` : ''}`);
      setData(res?.data?.data || res?.data);
    } catch { toast.error('Erreur chargement rapport'); }
    finally { setLoading(false); }
  }, [tab, mois, annee, dateDebut, dateFin]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const MOIS_LABELS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '0.625rem', padding: '0.625rem 0.875rem' }}>
        <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Jour {label}</p>
        <p style={{ color: '#3b82f6', fontWeight: 700 }}>{formatDZD(payload[0].value)}</p>
      </div>
    );
    return null;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Rapports</h1>
      </div>

      <div style={{ padding: '0 1rem 0.75rem' }}>
        <div className="tabs">
          {[['mensuel', '📊 Mensuel'], ['ventes', '🛒 Ventes jour'], ['locations', '🔑 Locations'], ['top', '🏆 Top produits']].map(([v, l]) => (
            <button key={v} className={`tab-btn ${tab === v ? 'active' : ''}`} onClick={() => setTab(v as any)}>{l}</button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ padding: '0 1rem 0.75rem' }}>
        {tab === 'mensuel' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div className="input-group">
              <label className="label">Mois</label>
              <select value={mois} onChange={e => setMois(Number(e.target.value))}>
                {MOIS_LABELS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="label">Année</label>
              <input type="number" value={annee} onChange={e => setAnnee(Number(e.target.value))} min="2024" max="2030" />
            </div>
          </div>
        ) : tab === 'ventes' ? (
          <div className="input-group">
            <label className="label">Date</label>
            <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div className="input-group"><label className="label">Du</label><input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} /></div>
            <div className="input-group"><label className="label">Au</label><input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} /></div>
          </div>
        )}
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div>
        ) : !data ? null : (

          /* MONTHLY REPORT */
          tab === 'mensuel' && data.ca_total !== undefined ? (
            <>
              <div style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', borderRadius: '1.25rem', padding: '1.5rem' }}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>CA TOTAL — {MOIS_LABELS[mois - 1]} {annee}</p>
                <p style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>{formatDZD(data.ca_total)}</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.625rem' }}>
                {[
                  { label: 'Ventes', value: data.ca_ventes, nb: data.nb_ventes, color: '#3b82f6' },
                  { label: 'Locations', value: data.ca_locations, nb: data.nb_locations, color: '#10b981' },
                  { label: 'Réparations', value: data.ca_reparations, nb: data.nb_reparations, color: '#f59e0b' },
                ].map(({ label, value, nb, color }) => (
                  <div key={label} className="card" style={{ textAlign: 'center', padding: '0.875rem' }}>
                    <p style={{ fontSize: '0.65rem', color: '#64748b', marginBottom: '0.25rem' }}>{label.toUpperCase()}</p>
                    <p style={{ fontWeight: 800, color, fontSize: '0.9rem' }}>{formatDZD(value)}</p>
                    <p style={{ fontSize: '0.7rem', color: '#475569' }}>{nb} opér.</p>
                  </div>
                ))}
              </div>
              {data.graphique?.length > 0 && (
                <div className="card">
                  <p style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '1rem', fontSize: '0.9rem' }}>Évolution journalière</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={data.graphique} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="jour" tick={{ fill: '#475569', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="total" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          ) :

          /* DAILY SALES */
          tab === 'ventes' && data.stats ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                {[
                  { label: 'Total du jour', value: data.stats.total, color: '#10b981' },
                  { label: 'Nb ventes', value: data.stats.nbVentes, color: '#3b82f6', isDzd: false },
                  { label: 'Espèces', value: data.stats.totalEspeces, color: '#f59e0b' },
                  { label: 'Carte', value: data.stats.totalCarte, color: '#8b5cf6' },
                ].map(({ label, value, color, isDzd = true }) => (
                  <div key={label} className="stat-card" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                    <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{label}</p>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{isDzd ? formatDZD(value) : value}</p>
                  </div>
                ))}
              </div>
              {Array.isArray(data.data) && data.data.filter((v: any) => !v.annulee).map((v: any) => (
                <div key={v._id} className="list-item" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.875rem' }}>{v.numero_vente}</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{v.lignes_vente.length} art. • {new Date(v.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <p style={{ fontWeight: 700, color: '#10b981' }}>{formatDZD(v.total_final)}</p>
                </div>
              ))}
            </>
          ) :

          /* LOCATIONS REPORT */
          tab === 'locations' && data.stats ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem' }}>
                {[
                  { label: 'Revenu total', value: formatDZD(data.stats.total_revenu) },
                  { label: 'Nb locations', value: data.stats.nb_locations },
                  { label: 'Durée totale', value: `${data.stats.total_duree_heures}h` },
                ].map(({ label, value }) => (
                  <div key={label} className="stat-card" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                    <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{label}</p>
                    <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>{value}</p>
                  </div>
                ))}
              </div>
              {Object.entries(data.stats.par_engin || {}).map(([nom, info]: [string, any]) => (
                <div key={nom} className="list-item" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontWeight: 600, color: '#f1f5f9' }}>{nom}</p>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{info.nb_locations} location(s)</p>
                  </div>
                  <p style={{ fontWeight: 700, color: '#10b981' }}>{formatDZD(info.revenu)}</p>
                </div>
              ))}
            </>
          ) :

          /* TOP PRODUCTS */
          tab === 'top' && Array.isArray(data) ? (
            <>
              {data.map((p: any, i: number) => (
                <div key={p._id} className="list-item" style={{ justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                    <div style={{ width: '2rem', height: '2rem', borderRadius: '0.5rem', background: i < 3 ? 'rgba(245,158,11,0.2)' : 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: i < 3 ? '#f59e0b' : '#475569', fontSize: '0.875rem', flexShrink: 0 }}>
                      #{i + 1}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.875rem' }}>{p.nom}</p>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.quantite_vendue} vendu(s)</p>
                    </div>
                  </div>
                  <p style={{ fontWeight: 700, color: '#10b981', fontSize: '0.9rem' }}>{formatDZD(p.chiffre_affaires)}</p>
                </div>
              ))}
            </>
          ) : null
        )}
      </div>
    </div>
  );
}
