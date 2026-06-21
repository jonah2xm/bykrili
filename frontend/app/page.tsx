'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Bike, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSetup, setIsSetup] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // If already logged in, redirect to dashboard
    const token = localStorage.getItem('bykrili_token');
    if (token) { router.replace('/dashboard'); return; }

    // Check if first-time setup needed
    api.get('/auth/me').catch(async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/setup`, { method: 'HEAD' }).catch(() => null);
        // Try to detect if no users exist by trying setup endpoint
      } catch {}
    }).finally(() => setChecking(false));
    setChecking(false);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setLoading(true);
    try {
      const endpoint = isSetup ? '/auth/setup' : '/auth/login';
      const { data } = await api.post(endpoint, { username: username.trim(), password });
      localStorage.setItem('bykrili_token', data.token);
      localStorage.setItem('bykrili_user', JSON.stringify(data.user));
      toast.success(isSetup ? 'Compte administrateur créé !' : `Bienvenue, ${data.user.username} !`);
      router.replace('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erreur de connexion';
      if (msg.includes('existe déjà')) {
        setIsSetup(false);
        toast.error('Un compte existe déjà. Connectez-vous.');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-blue-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12"
      style={{ background: 'radial-gradient(ellipse at top, #0d1f3c 0%, #0a0f1e 60%)' }}>
      
      {/* Logo */}
      <div className="flex flex-col items-center mb-10 gap-3">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', boxShadow: '0 8px 32px rgba(59,130,246,0.4)' }}>
          <Bike size={40} color="white" strokeWidth={1.8} />
        </div>
        <h1 className="text-3xl font-bold" style={{ color: '#f1f5f9' }}>Bykrili</h1>
        <p className="text-sm" style={{ color: '#64748b' }}>Gestion Vélo & Scooter</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm card" style={{ background: 'rgba(26,34,53,0.9)', backdropFilter: 'blur(12px)' }}>
        <h2 className="text-lg font-bold mb-6 text-center" style={{ color: '#f1f5f9' }}>
          {isSetup ? 'Créer le compte admin' : 'Connexion'}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="input-group">
            <label className="label">Identifiant</label>
            <div className="search-bar">
              <User size={16} color="#64748b" />
              <input
                type="text"
                placeholder="Nom d'utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="label">Mot de passe</label>
            <div className="search-bar">
              <Lock size={16} color="#64748b" />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ background: 'none', padding: 0, minHeight: 0, color: '#64748b' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full mt-2" disabled={loading}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : isSetup ? 'Créer le compte' : 'Se connecter'}
          </button>
        </form>

        <div className="divider" style={{ marginTop: '1.5rem' }} />
        <button
          onClick={() => setIsSetup(!isSetup)}
          className="w-full text-center text-sm mt-3"
          style={{ background: 'none', color: '#64748b', minHeight: 0, padding: '0.25rem' }}>
          {isSetup ? '← Retour à la connexion' : 'Première utilisation ? Créer un compte'}
        </button>
      </div>
    </div>
  );
}
