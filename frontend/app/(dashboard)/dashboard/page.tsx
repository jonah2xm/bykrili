'use client';
import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { formatDZD, formatDateTime, ETAT_LOCATION_COLORS, ETAT_LOCATION_LABELS } from '@/lib/utils';
import { TrendingUp, ShoppingCart, Key, Wrench, AlertTriangle, RefreshCw, ChevronRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface DashboardData {
  ca_jour: number; ca_ventes_jour: number; ca_locations_jour: number;
  nb_ventes_jour: number; nb_locations_actives: number; locations_actives: any[];
  nb_reparations_en_cours: number; nb_alertes_stock: number; alertes_stock: any[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const { data: res } = await api.get('/reports/dashboard');
      setData(res.data);
    } catch { toast.error('Erreur chargement tableau de bord'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const now = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  if (loading) return (
    <div style={{ padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} style={{ height: '80px', borderRadius: '1rem', background: 'var(--bg-card)', animation: 'pulse 1.5s infinite' }} />
      ))}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'capitalize', marginTop: '2px' }}>{now}</p>
        </div>
        <button onClick={fetchDashboard} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '0.75rem', padding: '0.5rem', color: '#94a3b8', minHeight: 0 }}>
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="page-content">
        {/* Main KPI */}
        <div style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', borderRadius: '1.25rem', padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, marginBottom: '0.5rem' }}>CHIFFRE D'AFFAIRES DU JOUR</p>
          <p style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>{formatDZD(data?.ca_jour || 0)}</p>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>Ventes</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white' }}>{formatDZD(data?.ca_ventes_jour || 0)}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>Locations</p>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white' }}>{formatDZD(data?.ca_locations_jour || 0)}</p>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {[
            { label: 'Ventes aujourd\'hui', value: data?.nb_ventes_jour || 0, icon: ShoppingCart, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', href: '/caisse' },
            { label: 'Locations actives', value: data?.nb_locations_actives || 0, icon: Key, color: '#10b981', bg: 'rgba(16,185,129,0.15)', href: '/location' },
            { label: 'Réparations en cours', value: data?.nb_reparations_en_cours || 0, icon: Wrench, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', href: '/reparations' },
            { label: 'Alertes stock', value: data?.nb_alertes_stock || 0, icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.15)', href: '/inventaire' },
          ].map(({ label, value, icon: Icon, color, bg, href }) => (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <div className="stat-card card-hover" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.625rem', cursor: 'pointer' }}>
                <div className="stat-icon" style={{ background: bg }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1 }}>{value}</p>
                  <p style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>{label}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Active Rentals */}
        {(data?.locations_actives?.length || 0) > 0 && (
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={16} color="#10b981" /> Locations en cours
              </h3>
              <Link href="/location" style={{ fontSize: '0.75rem', color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '2px' }}>
                Voir tout <ChevronRight size={14} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data?.locations_actives?.slice(0, 3).map((loc: any) => {
                const dureeMin = Math.round((Date.now() - new Date(loc.heure_debut).getTime()) / 60000);
                const h = Math.floor(dureeMin / 60), m = dureeMin % 60;
                return (
                  <div key={loc._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0.75rem', background: 'var(--bg-primary)', borderRadius: '0.625rem' }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f1f5f9' }}>{loc.engin_id?.nom}</p>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{loc.client_id?.nom} {loc.client_id?.prenom}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge" style={{ background: 'rgba(16,185,129,0.2)', color: '#10b981' }}>
                        {h > 0 ? `${h}h${m.toString().padStart(2,'0')}` : `${m} min`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock Alerts */}
        {(data?.alertes_stock?.length || 0) > 0 && (
          <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={16} /> Alertes stock ({data?.nb_alertes_stock})
              </h3>
              <Link href="/inventaire?alerte=true" style={{ fontSize: '0.75rem', color: '#3b82f6', textDecoration: 'none' }}>Voir tout</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data?.alertes_stock?.map((p: any) => (
                <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(239,68,68,0.08)', borderRadius: '0.625rem', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#f1f5f9' }}>{p.nom}</p>
                  <span className="badge" style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>
                    Stock: {p.quantite_stock} / Seuil: {p.seuil_alerte}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
