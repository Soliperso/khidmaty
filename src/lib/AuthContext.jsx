import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase.js';

const AuthContext = createContext({
  user: null,
  profile: null,
  role: null,
  loading: true,
  signOut: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadProfile = async (u) => {
      if (!u) {
        if (active) setProfile(null);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', u.id)
        .maybeSingle();
      if (active) setProfile(data ?? null);
    };

    const apply = async (session) => {
      const u = session?.user ?? null;
      if (active) setUser(u);
      await loadProfile(u);
      if (active) setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => apply(s));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = {
    user,
    profile,
    role: profile?.role ?? null,
    loading,
    signOut: () => supabase.auth.signOut(),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
