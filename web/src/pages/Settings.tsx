import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Avatar, { getAvatarUrl } from '../components/Avatar';

export default function Settings() {
  const navigate = useNavigate();

  // état utilisateur courant
  const [user, setUser] = useState<any>(null);

  // champs éditables
  const [name, setName] = useState('');
  const [role, setRole] = useState<'employer' | 'jobseeker'>('jobseeker');

  // avatar
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>(''); // blob url si fichier choisi

  // UI
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // charge l'user depuis localStorage
  useEffect(() => {
    const uStr = localStorage.getItem('user');
    if (!uStr) {
      navigate('/login');
      return;
    }
    const u = JSON.parse(uStr);
    setUser(u);
    setName(u.name || '');
    setRole(u.role || 'jobseeker');
    setPreview(''); // pas de preview au départ
  }, [navigate]);

  // sélection fichier -> preview
  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview('');
    }
  };

  // bouton Save changes
  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setError(null);

    try {
      let updated = user;

      // 1) Upload avatar si un fichier a été choisi
      if (file) {
        const fd = new FormData();
        fd.append('avatar', file); // le champ DOIT s'appeler "avatar"
        const { data } = await api.post('/users/me/avatar', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const u1 = data.user ?? data;
        updated = u1;
        localStorage.setItem('user', JSON.stringify(updated));
        window.dispatchEvent(new Event('auth:changed'));
        setUser(updated);
        setFile(null);
        setPreview('');
      }

      // 2) Patch profil si name/role ont changé
      if (name !== updated.name || role !== updated.role) {
        const { data } = await api.patch('/users/me', { name, role });
        const u2 = data.user ?? data;
        updated = u2;
        localStorage.setItem('user', JSON.stringify(updated));
        window.dispatchEvent(new Event('auth:changed'));
        setUser(updated);
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Save failed. Please check the server logs.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  // source de l'image affichée : preview si nouveau fichier, sinon avatar actuel
  const avatarSrc = preview || getAvatarUrl(user);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <form onSubmit={onSave} className="space-y-6">
        {/* Avatar */}
        <div className="card flex items-center gap-4">
          {/* on affiche directement l'URL sans passer par le composant pour gérer le blob: */}
          <img
            src={avatarSrc}
            alt="avatar"
            className="w-16 h-16 rounded-full object-cover border"
            onError={(e) => {
              const initials = (user?.name || user?.email || 'U')
                .split(' ')
                .map((p: string) => p[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              (e.currentTarget as HTMLImageElement).src =
                `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=E5E7EB&color=111827&size=128`;
            }}
          />
          <div>
            <div className="text-sm text-gray-600 mb-2">Profile picture</div>
            <input type="file" accept="image/*" onChange={onPickFile} />
          </div>
        </div>

        {/* Infos de base */}
        <div className="card space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Role</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="role"
                  checked={role === 'jobseeker'}
                  onChange={() => setRole('jobseeker')}
                />
                Job seeker
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="role"
                  checked={role === 'employer'}
                  onChange={() => setRole('employer')}
                />
                Employer
              </label>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button className="btn-primary disabled:opacity-60" disabled={saving} type="submit">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
