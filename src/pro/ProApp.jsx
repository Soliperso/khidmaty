import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import ProAuth from './ProAuth.jsx';
import ProDashboard from './ProDashboard.jsx';
import '../admin/admin.css';
import './pro.css';

export default function ProApp() {
  const [session, setSession] = useState(undefined); // undefined = resolving

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="admin-boot">Chargement…</div>;
  return session ? <ProDashboard session={session} /> : <ProAuth />;
}
