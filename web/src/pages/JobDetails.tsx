// src/jobs/JobDetails.tsx
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import Comments from '../components/Comments';

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<any>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [skills, setSkills]       = useState('');
  const [message, setMessage]     = useState('');
  const [cv, setCv]               = useState<File | null>(null);

  const [loading, setLoading]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Charge l'offre
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/jobs/${id}`);
        if (mounted) setJob(data);
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load job');
      } finally {
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  // Envoi de la candidature
  const apply = async () => {
    setError(null);

    // (petite validation côté client)
    if (!firstName.trim() && !lastName.trim()) {
      setError('Indique au moins un prénom ou un nom.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('firstName', firstName.trim());
      fd.append('lastName', lastName.trim());
      fd.append('skillsCsv', skills.trim());          // le backend transformera en array
      fd.append('message', message.trim());
      if (cv) fd.append('cv', cv);                    // 👈 CHAMP “cv” attendu par le controller

      await api.post(`/applications/apply/${id}`, fd); // Axios gère le boundary pour FormData

      // Reset du formulaire
      setFirstName('');
      setLastName('');
      setSkills('');
      setMessage('');
      setCv(null);
      if (fileInputRef.current) fileInputRef.current.value = ''; // reset visuel du champ fichier

      alert('Application sent!');
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Application failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10">Loading…</div>;
  }
  if (!job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        {error ? <div className="rounded border border-rose-200 bg-rose-50 p-3 text-rose-700">{error}</div> : 'No job found'}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      {/* Bloc Job */}
      <div className="card">
        <h1 className="text-3xl font-bold">{job.title}</h1>
        <div className="text-gray-500">
          {job.employmentType} • {job?.location?.city || '—'}, {job?.location?.country || '—'}
        </div>
        {job.description && (
          <p className="mt-4 whitespace-pre-wrap text-gray-700">{job.description}</p>
        )}
        {!!(job.skills?.length) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((s: string) => (
              <span key={s} className="px-2 py-1 rounded-full bg-gray-100 text-sm">{s}</span>
            ))}
          </div>
        )}
      </div>

      {/* Bloc Apply */}
      <div className="card">
        <h3 className="font-semibold text-lg mb-2">Apply to this job</h3>

        {error && (
          <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            className="input"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            className="input"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <input
          className="input mt-3"
          placeholder="Skills (comma separated)"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
        />

        <textarea
          className="input mt-3 h-32"
          placeholder="Message / Cover letter"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <div className="mt-3 flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setCv(e.target.files?.[0] || null)}
          />
          <button
            className="btn-primary"
            disabled={submitting}
            onClick={apply}
          >
            {submitting ? 'Sending…' : 'Send'}
          </button>
        </div>
      </div>

      {/* Commentaires */}
      <div id="comments" className="mt-10">
        <h3 className="font-semibold mb-3">Comments</h3>
        <Comments jobId={job._id} />
      </div>
    </div>
  );
}
