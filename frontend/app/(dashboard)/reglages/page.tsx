'use client';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD } from '@/lib/utils';
import { Settings, Save, Loader2, Lock, Bike } from 'lucide-react';
import { toast } from 'sonner';

export default function ReglagesPage() {
  const [tarifs, setTarifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [editTarif, setEditTarif] = useState<Record<string, any>>({});
  const [pwdForm, setPwdForm] = useState({ ancien: '', nouveau: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const fetchTarifs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/settings/tarifs-location');
      setTarifs(data.data);
      const map: Record<string, any> = {};
      data.data.forEach((t: any) => { map[t.categorie] = { tarif_horaire: t.tarif_horaire, caution_montant: t.caution_montant }; });
      setEditTarif(map);
    } catch { toast.error('Erreur chargement tarifs'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTarifs(); }, [fetchTarifs]);

  const handleSaveTarif = async (categorie: string) => {
    setSaving(categorie);
    try {
      await api.post('/settings/tarifs-location', { categorie, ...editTarif[categorie] });
      toast.success(`Tarif ${categorie} mis à jour`);
      fetchTarifs();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(''); }
  };

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdForm.nouveau !== pwdForm.confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (pwdForm.nouveau.length < 6) { toast.error('Minimum 6 caractères'); return; }
    setPwdLoading(true);
    try {
      await api.put('/auth/change-password', { ancienMotDePasse: pwdForm.ancien, nouveauMotDePasse: pwdForm.nouveau });
      toast.success('Mot de passe modifié avec succès');
      setPwdForm({ ancien: '', nouveau: '', confirm: '' });
      setShowPwd(false);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setPwdLoading(false); }
  };

  const CAT_ICONS: Record<string, string> = { velo: '🚲', scooter: '🛵' };
  const CAT_LABELS: Record<string, string> = { velo: 'Vélo', scooter: 'Scooter / E-scooter' };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Réglages</h1>
      </div>

      <div className="page-content">
        {/* Rental Rates */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
            <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)', width: '2.25rem', height: '2.25rem' }}>
              <Bike size={18} color="#3b82f6" />
            </div>
            <h2 style={{ fontWeight: 700, fontSize: '1rem', color: '#f1f5f9' }}>Tarifs de location</h2>
          </div>

          {loading ? <div style={{ textAlign: 'center', padding: '1.5rem' }}><Loader2 className="animate-spin" style={{ color: '#3b82f6', margin: '0 auto' }} /></div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {['velo', 'scooter'].map(cat => (
                <div key={cat} style={{ background: 'var(--bg-primary)', borderRadius: '0.875rem', padding: '1rem' }}>
                  <p style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '0.875rem', fontSize: '0.95rem' }}>
                    {CAT_ICONS[cat]} {CAT_LABELS[cat]}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', marginBottom: '0.875rem' }}>
                    <div className="input-group">
                      <label className="label">Tarif horaire (DZD)</label>
                      <input type="number" min="0" value={editTarif[cat]?.tarif_horaire || ''}
                        onChange={e => setEditTarif(p => ({ ...p, [cat]: { ...p[cat], tarif_horaire: Number(e.target.value) } }))} />
                    </div>
                    <div className="input-group">
                      <label className="label">Caution (DZD)</label>
                      <input type="number" min="0" value={editTarif[cat]?.caution_montant || ''}
                        onChange={e => setEditTarif(p => ({ ...p, [cat]: { ...p[cat], caution_montant: Number(e.target.value) } }))} />
                    </div>
                  </div>
                  <button className="btn btn-primary w-full" style={{ fontSize: '0.85rem', minHeight: '42px' }}
                    onClick={() => handleSaveTarif(cat)} disabled={saving === cat}>
                    {saving === cat ? <Loader2 size={16} className="animate-spin" /> : <><Save size={16} /> Sauvegarder</>}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current tariffs summary */}
        {tarifs.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.875rem' }}>TARIFS EN VIGUEUR</h3>
            {tarifs.map((t: any) => (
              <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.625rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{CAT_ICONS[t.categorie]} {CAT_LABELS[t.categorie]}</span>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 700, color: '#3b82f6', fontSize: '0.9rem' }}>{formatDZD(t.tarif_horaire)}/h</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Caution: {formatDZD(t.caution_montant)}</p>
                </div>
              </div>
            ))}
            <p style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.75rem' }}>
              ℹ️ Arrondi: tranches de 30 min (ex: 1h05 → facturé 1h30)
            </p>
          </div>
        )}

        {/* Change Password */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showPwd ? '1.25rem' : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)', width: '2.25rem', height: '2.25rem' }}>
                <Lock size={18} color="#f59e0b" />
              </div>
              <h2 style={{ fontWeight: 700, fontSize: '1rem', color: '#f1f5f9' }}>Sécurité</h2>
            </div>
            <button onClick={() => setShowPwd(!showPwd)} className="btn btn-ghost" style={{ padding: '0.375rem 0.875rem', minHeight: '36px', fontSize: '0.8rem' }}>
              {showPwd ? 'Annuler' : 'Changer le mot de passe'}
            </button>
          </div>
          {showPwd && (
            <form onSubmit={handleChangePwd} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {[['ancien', 'Ancien mot de passe'], ['nouveau', 'Nouveau mot de passe'], ['confirm', 'Confirmer le nouveau']].map(([field, label]) => (
                <div key={field} className="input-group">
                  <label className="label">{label}</label>
                  <input type="password" required value={(pwdForm as any)[field]} onChange={e => setPwdForm(p => ({ ...p, [field]: e.target.value }))} placeholder={label} />
                </div>
              ))}
              <button type="submit" className="btn btn-primary w-full" disabled={pwdLoading}>
                {pwdLoading ? <Loader2 size={18} className="animate-spin" /> : <><Save size={16} /> Changer le mot de passe</>}
              </button>
            </form>
          )}
        </div>

        {/* App info */}
        <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#334155' }}>
          <p style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>🚲 Bykrili v1.0</p>
          <p style={{ fontSize: '0.75rem' }}>Système de gestion Vélo & Scooter</p>
          <p style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>Document confidentiel — usage interne</p>
        </div>
      </div>
    </div>
  );
}
