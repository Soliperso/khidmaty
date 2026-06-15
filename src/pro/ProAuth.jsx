import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function ProAuth() {
  const [mode, setMode] = useState(
    new URLSearchParams(window.location.search).has('signup') ? 'signup' : 'login'
  ); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setError('Email ou mot de passe incorrect.');
        setBusy(false);
      }
      // success → ProApp's onAuthStateChange swaps in the profile editor
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        // Anyone signing up through the /pro portal is a professional.
        options: { data: { role: 'provider' } },
      });
      if (error) {
        setError(error.message);
        setBusy(false);
        return;
      }
      if (!data.session) {
        // Email confirmation is on: no session yet.
        setInfo('Compte créé ! Vérifiez votre boîte mail pour confirmer, puis connectez-vous.');
        setMode('login');
        setBusy(false);
      }
      // else confirmation is off → session exists → ProApp swaps in the editor
    }
  };

  return (
    <div className="admin-auth">
      <form className="admin-card admin-login" onSubmit={submit}>
        <a className="pro-back" href="/">
          ← Retour au site
        </a>
        <div className="admin-logo">
          <span className="logo-mark">K</span> Khidmaty <em>Pro</em>
        </div>
        <h1>{mode === 'login' ? 'Espace professionnel' : 'Devenir professionnel'}</h1>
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
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            required
          />
        </label>
        {error && <p className="admin-error">{error}</p>}
        {info && <p className="pro-info">{info}</p>}
        <button className="admin-btn admin-btn-primary" disabled={busy}>
          {busy ? '…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
        </button>
        <button
          type="button"
          className="pro-switch"
          onClick={() => {
            setMode((m) => (m === 'login' ? 'signup' : 'login'));
            setError('');
            setInfo('');
          }}
        >
          {mode === 'login'
            ? "Pas encore inscrit ? Créer un compte"
            : 'Déjà inscrit ? Se connecter'}
        </button>
      </form>
    </div>
  );
}
