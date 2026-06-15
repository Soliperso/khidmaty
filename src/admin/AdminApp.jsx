import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import LoginForm from './LoginForm.jsx';
import Dashboard from './Dashboard.jsx';
import './admin.css';

export default function AdminApp() {
  // phase: 'loading' | 'noauth' | 'denied' | 'ok'
  const [state, setState] = useState({ phase: 'loading', session: null });

  useEffect(() => {
    let active = true;

    const resolve = async (session) => {
      if (!session) {
        if (active) setState({ phase: 'noauth', session: null });
        return;
      }
      // A session isn't enough — confirm this user is actually an admin.
      const { data, error } = await supabase.rpc('is_admin');
      if (!active) return;
      setState({ phase: !error && data === true ? 'ok' : 'denied', session });
    };

    supabase.auth.getSession().then(({ data }) => resolve(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => resolve(s ?? null));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (state.phase === 'loading') return <div className="admin-boot">Chargement…</div>;
  if (state.phase === 'ok') return <Dashboard session={state.session} />;
  if (state.phase === 'denied') {
    return (
      <div className="admin-auth">
        <div className="admin-card admin-login">
          <div className="admin-logo">
            <span className="logo-mark">K</span> Khidmaty <em>Admin</em>
          </div>
          <h1>Accès refusé</h1>
          <p className="admin-muted">Ce compte n'a pas les droits d'administration.</p>
          <button className="admin-btn admin-btn-primary" onClick={() => supabase.auth.signOut()}>
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }
  return <LoginForm />;
}
