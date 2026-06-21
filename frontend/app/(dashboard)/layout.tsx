'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Key, Wrench, Package, Menu, LogOut, Settings, FileBarChart, Truck
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Accueil' },
  { href: '/caisse', icon: ShoppingCart, label: 'Caisse' },
  { href: '/location', icon: Key, label: 'Location' },
  { href: '/reparations', icon: Wrench, label: 'Réparations' },
  { href: '/inventaire', icon: Package, label: 'Inventaire' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('bykrili_token');
    if (!token) { router.replace('/'); return; }
    const u = localStorage.getItem('bykrili_user');
    if (u) setUser(JSON.parse(u));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('bykrili_token');
    localStorage.removeItem('bykrili_user');
    router.replace('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Top bar - only on non-dashboard pages */}
      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'rgba(10,15,30,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#f1f5f9', letterSpacing: '-0.02em' }}>
          🚲 Bykrili
        </span>
        <button onClick={() => setMenuOpen(true)} style={{ background: 'none', padding: '0.5rem', color: '#94a3b8', borderRadius: '0.5rem', minHeight: 0 }}>
          <Menu size={22} />
        </button>
      </header>

      {/* Page content */}
      <main style={{ paddingBottom: '80px' }}>{children}</main>

      {/* Bottom Navigation */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(17,24,39,0.97)', backdropFilter: 'blur(16px)',
        borderTop: '1px solid var(--border)',
        display: 'flex', justifyContent: 'space-around', alignItems: 'center',
        height: '64px', paddingBottom: 'env(safe-area-inset-bottom)',
      }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', padding: '0.5rem', textDecoration: 'none', color: active ? '#3b82f6' : '#475569', transition: 'color 0.15s' }}>
              <div style={{ width: '2rem', height: '2rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? 'rgba(59,130,246,0.15)' : 'transparent', transition: 'background 0.15s' }}>
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              </div>
              <span style={{ fontSize: '0.6rem', fontWeight: active ? 700 : 500, letterSpacing: '0.02em' }}>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Slide-out Menu */}
      {menuOpen && (
        <div className="modal-backdrop" onClick={() => setMenuOpen(false)}>
          <div className="modal-sheet" style={{ maxHeight: '60vh' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                {user?.username?.[0]?.toUpperCase() || 'A'}
              </div>
              <div>
                <p style={{ fontWeight: 700, color: '#f1f5f9' }}>{user?.username || 'Admin'}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Administrateur</p>
              </div>
            </div>

            {[
              { href: '/fournisseurs', icon: Truck, label: 'Fournisseurs & Commandes' },
              { href: '/rapports', icon: FileBarChart, label: 'Rapports & Analyses' },
              { href: '/reglages', icon: Settings, label: 'Réglages' },
            ].map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem 0.75rem', borderRadius: '0.75rem', textDecoration: 'none', color: '#cbd5e1', transition: 'background 0.15s', marginBottom: '0.25rem' }}>
                <Icon size={20} color="#3b82f6" />
                <span style={{ fontWeight: 600 }}>{label}</span>
              </Link>
            ))}

            <div className="divider" />
            <button onClick={handleLogout} className="btn btn-danger w-full" style={{ marginTop: '0.75rem' }}>
              <LogOut size={18} /> Se déconnecter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
