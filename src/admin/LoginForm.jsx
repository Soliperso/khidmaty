import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    // On success, AdminApp's onAuthStateChange swaps in the dashboard.
    if (error) {
      setError('Identifiants invalides.');
      setBusy(false);
    }
  };

  return (
    <div className="admin-auth">
      <form className="admin-card admin-login" onSubmit={onSubmit}>
        <div className="admin-logo">
          <span className="logo-mark">K</span> Khidmaty <em>Admin</em>
        </div>
        <h1>Connexion</h1>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button className="admin-btn admin-btn-primary" disabled={busy}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
