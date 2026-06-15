import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import ProProfile from './ProProfile.jsx';
import ProLeads from './ProLeads.jsx';

export default function ProDashboard({ session }) {
  const [tab, setTab] = useState('profile');

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div className="admin-logo">
          <span className="logo-mark">K</span> Khidmaty <em>Pro</em>
        </div>
        <div className="admin-top-right">
          <span className="admin-user">{session.user.email}</span>
          <button className="admin-btn" onClick={() => supabase.auth.signOut()}>
            Déconnexion
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>
          Mon profil
        </button>
        <button className={tab === 'leads' ? 'active' : ''} onClick={() => setTab('leads')}>
          Demandes reçues
        </button>
      </nav>

      <main className="admin-main pro-main">
        {tab === 'profile' ? <ProProfile session={session} /> : <ProLeads session={session} />}
      </main>
    </div>
  );
}
