import { useEffect, useState } from 'react';
import { useData } from '../lib/DataContext.jsx';
import { supabase } from '../lib/supabase.js';

const URGENCY = {
  qm_urg1: '🔴 Urgent',
  qm_urg2: '🟠 Cette semaine',
  qm_urg3: '🟢 Ce mois-ci',
  qm_urg4: '🗓️ Flexible',
};

export default function ProLeads({ session }) {
  const { categories, wilayas } = useData();
  const [leads, setLeads] = useState(null); // null = loading
  const [pro, setPro] = useState(undefined); // undefined = loading, null = no profile

  useEffect(() => {
    (async () => {
      const { data: p } = await supabase
        .from('providers')
        .select('status, category_id, wilaya_id')
        .eq('owner_id', session.user.id)
        .maybeSingle();
      setPro(p ?? null);
      // RLS returns only leads matching this provider's trade + wilaya.
      const { data } = await supabase
        .from('quote_requests')
        .select('*')
        .order('created_at', { ascending: false });
      setLeads(data ?? []);
    })();
  }, [session.user.id]);

  const catName = (id) => categories.find((c) => c.id === id)?.fr ?? id ?? '—';
  const wilName = (id) => wilayas.find((w) => w.id === id)?.fr ?? id ?? '—';

  if (leads === null || pro === undefined) return <p className="admin-muted">Chargement…</p>;
  if (!pro) return <p className="admin-muted">Créez votre profil pour recevoir des demandes.</p>;
  if (pro.status !== 'approved')
    return (
      <p className="admin-muted">
        Vos demandes apparaîtront ici une fois votre profil approuvé par notre équipe.
      </p>
    );

  return (
    <>
      <p className="pro-leads-intro">
        Demandes en <strong>{catName(pro.category_id)}</strong> · {wilName(pro.wilaya_id)}
      </p>
      {leads.length === 0 ? (
        <p className="admin-muted">Aucune demande pour le moment.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Téléphone</th>
                <th>Wilaya</th>
                <th>Quand</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="cell-nowrap">
                    {new Date(l.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}
                  </td>
                  <td>{l.customer_name}</td>
                  <td>
                    <a href={`tel:${l.phone}`} dir="ltr">
                      {l.phone}
                    </a>
                  </td>
                  <td>{wilName(l.wilaya_id)}</td>
                  <td className="cell-nowrap">{URGENCY[l.urgency] ?? l.urgency}</td>
                  <td className="cell-desc">{l.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
