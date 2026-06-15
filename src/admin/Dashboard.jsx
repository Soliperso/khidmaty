import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useData } from '../lib/DataContext.jsx';

const URGENCY = {
  qm_urg1: '🔴 Urgent',
  qm_urg2: '🟠 Cette semaine',
  qm_urg3: '🟢 Ce mois-ci',
  qm_urg4: '🗓️ Flexible',
};
const STATUS = { new: 'Nouveau', contacted: 'Contacté', closed: 'Clôturé' };
const STATUS_ORDER = ['new', 'contacted', 'closed'];

const PRO_STATUS = { pending: 'En attente', approved: 'Approuvé', rejected: 'Rejeté' };
const PRO_STATUS_ORDER = ['pending', 'approved', 'rejected'];

const fmtDate = (iso) =>
  new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function Dashboard({ session }) {
  const { categories, wilayas } = useData();
  const [tab, setTab] = useState('leads');

  const catName = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.fr])),
    [categories]
  );
  const wilName = useMemo(
    () => Object.fromEntries(wilayas.map((w) => [w.id, w.fr])),
    [wilayas]
  );

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div className="admin-logo">
          <span className="logo-mark">K</span> Khidmaty <em>Admin</em>
        </div>
        <div className="admin-top-right">
          <span className="admin-user">{session.user.email}</span>
          <button className="admin-btn" onClick={() => supabase.auth.signOut()}>
            Déconnexion
          </button>
        </div>
      </header>

      <nav className="admin-tabs">
        <button className={tab === 'leads' ? 'active' : ''} onClick={() => setTab('leads')}>
          Demandes
        </button>
        <button className={tab === 'pros' ? 'active' : ''} onClick={() => setTab('pros')}>
          Professionnels
        </button>
      </nav>

      <main className="admin-main">
        {tab === 'leads' ? (
          <LeadsPanel catName={catName} wilName={wilName} />
        ) : (
          <ProsPanel catName={catName} wilName={wilName} />
        )}
      </main>
    </div>
  );
}

function LeadsPanel({ catName, wilName }) {
  const [leads, setLeads] = useState(null); // null = loading
  const [filter, setFilter] = useState('all');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('quote_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      setErr(error.message);
      setLeads([]);
      return;
    }
    setErr('');
    setLeads(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id, status) => {
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
    const { error } = await supabase.from('quote_requests').update({ status }).eq('id', id);
    if (error) {
      setErr(error.message);
      load();
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Supprimer définitivement cette demande ?')) return;
    setLeads((ls) => ls.filter((l) => l.id !== id));
    const { error } = await supabase.from('quote_requests').delete().eq('id', id);
    if (error) {
      setErr(error.message);
      load();
    }
  };

  if (leads === null) return <p className="admin-muted">Chargement des demandes…</p>;

  const counts = STATUS_ORDER.reduce(
    (a, s) => ({ ...a, [s]: leads.filter((l) => l.status === s).length }),
    {}
  );
  const shown = filter === 'all' ? leads : leads.filter((l) => l.status === filter);

  return (
    <>
      <div className="admin-filters">
        <button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>
          Toutes ({leads.length})
        </button>
        {STATUS_ORDER.map((s) => (
          <button
            key={s}
            className={filter === s ? 'chip active' : 'chip'}
            onClick={() => setFilter(s)}
          >
            {STATUS[s]} ({counts[s]})
          </button>
        ))}
        <button className="admin-btn admin-refresh" onClick={load}>
          ↻ Rafraîchir
        </button>
      </div>

      {err && <p className="admin-error">{err}</p>}

      {shown.length === 0 ? (
        <p className="admin-muted">Aucune demande.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Téléphone</th>
                <th>Service</th>
                <th>Wilaya</th>
                <th>Quand</th>
                <th>Description</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.id} className={`row-${l.status}`}>
                  <td className="cell-nowrap">{fmtDate(l.created_at)}</td>
                  <td>{l.customer_name}</td>
                  <td>
                    <a href={`tel:${l.phone}`} dir="ltr">
                      {l.phone}
                    </a>
                  </td>
                  <td>{catName[l.category_id] ?? l.category_id ?? '—'}</td>
                  <td>{wilName[l.wilaya_id] ?? l.wilaya_id ?? '—'}</td>
                  <td className="cell-nowrap">{URGENCY[l.urgency] ?? l.urgency}</td>
                  <td className="cell-desc">{l.description}</td>
                  <td>
                    <select
                      value={l.status}
                      onChange={(e) => setStatus(l.id, e.target.value)}
                      className={`status-sel status-${l.status}`}
                    >
                      {STATUS_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {STATUS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="admin-icon-btn" title="Supprimer" onClick={() => remove(l.id)}>
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function ProsPanel({ catName, wilName }) {
  const [pros, setPros] = useState(null);
  const [filter, setFilter] = useState('all');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('providers')
      .select('*')
      .order('rating', { ascending: false });
    if (error) {
      setErr(error.message);
      setPros([]);
      return;
    }
    setErr('');
    setPros(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (p, status) => {
    setPros((ps) => ps.map((x) => (x.id === p.id ? { ...x, status } : x)));
    const { error } = await supabase.from('providers').update({ status }).eq('id', p.id);
    if (error) {
      setErr(error.message);
      load();
    }
  };

  const toggleVerified = async (p) => {
    const verified = !p.verified;
    setPros((ps) => ps.map((x) => (x.id === p.id ? { ...x, verified } : x)));
    const { error } = await supabase.from('providers').update({ verified }).eq('id', p.id);
    if (error) {
      setErr(error.message);
      load();
    }
  };

  if (pros === null) return <p className="admin-muted">Chargement…</p>;

  const counts = PRO_STATUS_ORDER.reduce(
    (a, s) => ({ ...a, [s]: pros.filter((p) => p.status === s).length }),
    {}
  );
  const shown = (filter === 'all' ? pros : pros.filter((p) => p.status === filter))
    .slice()
    .sort((a, b) => (b.status === 'pending') - (a.status === 'pending'));

  return (
    <>
      <div className="admin-filters">
        <button className={filter === 'all' ? 'chip active' : 'chip'} onClick={() => setFilter('all')}>
          Tous ({pros.length})
        </button>
        {PRO_STATUS_ORDER.map((s) => (
          <button key={s} className={filter === s ? 'chip active' : 'chip'} onClick={() => setFilter(s)}>
            {PRO_STATUS[s]} ({counts[s]})
          </button>
        ))}
        <button className="admin-btn admin-refresh" onClick={load}>
          ↻ Rafraîchir
        </button>
      </div>

      {err && <p className="admin-error">{err}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Métier</th>
              <th>Service</th>
              <th>Wilaya</th>
              <th>Note</th>
              <th>Statut</th>
              <th>Badge</th>
              <th>Modération</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className={p.status === 'pending' ? 'row-new' : ''}>
                <td>{p.name}</td>
                <td>{p.job_fr}</td>
                <td>{catName[p.category_id] ?? p.category_id}</td>
                <td>{wilName[p.wilaya_id] ?? p.wilaya_id}</td>
                <td className="cell-nowrap">★ {Number(p.rating).toFixed(1)}</td>
                <td>
                  <span className={`pill pill-${p.status}`}>{PRO_STATUS[p.status]}</span>
                </td>
                <td>
                  <button
                    className={`toggle ${p.verified ? 'on' : ''}`}
                    onClick={() => toggleVerified(p)}
                  >
                    {p.verified ? '✓ Vérifié' : 'Non vérifié'}
                  </button>
                </td>
                <td className="mod-actions">
                  {p.status !== 'approved' && (
                    <button className="admin-btn mod-approve" onClick={() => setStatus(p, 'approved')}>
                      Approuver
                    </button>
                  )}
                  {p.status !== 'rejected' && (
                    <button className="admin-btn mod-reject" onClick={() => setStatus(p, 'rejected')}>
                      Rejeter
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
