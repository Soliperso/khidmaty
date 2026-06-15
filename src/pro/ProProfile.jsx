import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useData } from '../lib/DataContext.jsx';

const STATUS_BANNER = {
  pending: {
    cls: 'pending',
    txt: 'Votre profil est en cours de validation par notre équipe. Il sera visible par les clients une fois approuvé.',
  },
  approved: {
    cls: 'approved',
    txt: 'Votre profil est en ligne et visible par les clients. ✓',
  },
  rejected: {
    cls: 'rejected',
    txt: "Votre profil n'a pas été approuvé. Vous pouvez le modifier ci-dessous ; il sera réexaminé.",
  },
};

const BLANK = {
  name: '',
  avatar_url: '',
  category_id: '',
  wilaya_id: '',
  job_fr: '',
  job_ar: '',
  about_fr: '',
  about_ar: '',
  tags_fr: '',
  tags_ar: '',
};

const AVATAR_BUCKET = 'provider-avatars';
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 Mo

export default function ProProfile({ session }) {
  const { categories, wilayas } = useData();
  const [form, setForm] = useState(null); // null = loading
  const [existing, setExisting] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('providers')
      .select('*')
      .eq('owner_id', session.user.id)
      .maybeSingle();
    if (error) {
      setErr(error.message);
      setForm(BLANK);
      return;
    }
    if (data) {
      setExisting(data);
      setForm({
        name: data.name,
        avatar_url: data.avatar_url || '',
        category_id: data.category_id,
        wilaya_id: data.wilaya_id,
        job_fr: data.job_fr,
        job_ar: data.job_ar,
        about_fr: data.about_fr,
        about_ar: data.about_ar,
        tags_fr: (data.tags_fr || []).join(', '),
        tags_ar: (data.tags_ar || []).join(', '),
      });
    } else {
      setForm(BLANK);
    }
  }, [session.user.id]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const splitTags = (s) => s.split(',').map((t) => t.trim()).filter(Boolean);

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file
    if (!file) return;
    setErr('');
    setOk('');
    if (!file.type.startsWith('image/')) {
      setErr('Veuillez choisir un fichier image (JPG ou PNG).');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErr("L'image ne doit pas dépasser 2 Mo.");
      return;
    }

    setUploading(true);
    // One file per pro, keyed by uid so the storage RLS policy matches.
    const path = `${session.user.id}/avatar`;
    const { error: upErr } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' });
    if (upErr) {
      setUploading(false);
      setErr(upErr.message);
      return;
    }
    const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
    // Cache-bust the preview so a replaced photo refreshes immediately.
    setForm((f) => ({ ...f, avatar_url: `${data.publicUrl}?t=${Date.now()}` }));
    setUploading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setErr('');
    setOk('');

    const payload = {
      name: form.name.trim(),
      avatar_url: form.avatar_url ? form.avatar_url.split('?')[0] : null,
      category_id: form.category_id,
      wilaya_id: form.wilaya_id,
      job_fr: form.job_fr.trim(),
      job_ar: form.job_ar.trim(),
      about_fr: form.about_fr.trim(),
      about_ar: form.about_ar.trim(),
      tags_fr: splitTags(form.tags_fr),
      tags_ar: splitTags(form.tags_ar),
    };
    if (!payload.avatar_url) {
      setErr('Une photo de profil est obligatoire. Veuillez en ajouter une.');
      return;
    }
    if (!payload.name || !payload.category_id || !payload.wilaya_id || !payload.job_fr) {
      setErr('Veuillez remplir au moins le nom, le service, la wilaya et le métier (FR).');
      return;
    }

    setBusy(true);
    let error;
    if (existing) {
      ({ error } = await supabase.from('providers').update(payload).eq('id', existing.id));
    } else {
      ({ error } = await supabase
        .from('providers')
        .insert({ ...payload, owner_id: session.user.id, status: 'pending' }));
    }
    setBusy(false);
    if (error) {
      setErr(error.message);
      return;
    }
    setOk('Profil enregistré.');
    load();
  };

  if (form === null) return <p className="admin-muted">Chargement…</p>;

  const status = existing?.status ?? 'pending';
  const banner = existing ? STATUS_BANNER[status] : null;

  return (
    <>
        <h1 className="pro-title">
          {existing ? 'Mon profil professionnel' : 'Créer mon profil professionnel'}
        </h1>
        {banner && <div className={`pro-banner pro-banner-${banner.cls}`}>{banner.txt}</div>}

        <form className="pro-form" onSubmit={save}>
          <div className="pro-avatar-field">
            <span className="pro-avatar-preview">
              {form.avatar_url ? (
                <img src={form.avatar_url} alt="Photo de profil" />
              ) : (
                <span className="pro-avatar-placeholder" aria-hidden="true">
                  📷
                </span>
              )}
            </span>
            <div className="pro-avatar-actions">
              <label className="admin-btn pro-avatar-btn">
                {uploading
                  ? 'Téléversement…'
                  : form.avatar_url
                  ? 'Changer la photo'
                  : 'Ajouter une photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadAvatar}
                  disabled={uploading}
                  hidden
                />
              </label>
              <span className="pro-avatar-hint">
                Photo de profil obligatoire · JPG ou PNG, max 2 Mo
              </span>
            </div>
          </div>

          <div className="pro-grid">
            <label>
              Nom / Entreprise
              <input value={form.name} onChange={set('name')} required />
            </label>
            <label>
              Service
              <select value={form.category_id} onChange={set('category_id')} required>
                <option value="">—</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Wilaya
              <select value={form.wilaya_id} onChange={set('wilaya_id')} required>
                <option value="">—</option>
                {wilayas.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.fr}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Métier (FR)
              <input value={form.job_fr} onChange={set('job_fr')} placeholder="Ex : Plombier" required />
            </label>
            <label>
              Métier (AR)
              <input dir="rtl" value={form.job_ar} onChange={set('job_ar')} placeholder="مثال: سبّاك" />
            </label>
            <label>
              Spécialités FR (virgules)
              <input value={form.tags_fr} onChange={set('tags_fr')} placeholder="Fuites, Sanitaire" />
            </label>
            <label>
              Spécialités AR (virgules)
              <input dir="rtl" value={form.tags_ar} onChange={set('tags_ar')} placeholder="تسربات، صحيات" />
            </label>
          </div>

          <label>
            À propos (FR)
            <textarea rows={4} value={form.about_fr} onChange={set('about_fr')} />
          </label>
          <label>
            À propos (AR)
            <textarea rows={4} dir="rtl" value={form.about_ar} onChange={set('about_ar')} />
          </label>

          {err && <p className="admin-error">{err}</p>}
          {ok && <p className="pro-info">{ok}</p>}

          <button className="admin-btn admin-btn-primary pro-save" disabled={busy || uploading}>
            {busy
              ? 'Enregistrement…'
              : existing
              ? 'Mettre à jour'
              : 'Soumettre pour validation'}
          </button>
        </form>
    </>
  );
}
