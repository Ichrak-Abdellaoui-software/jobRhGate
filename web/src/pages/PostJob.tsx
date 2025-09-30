import { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function Step({ title, children }: any) {
  return (
    <div className="card">
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      {children}
    </div>
  );
}

const EMPLOYMENT_TYPES = ['Full Time','Part Time','Contract','Internship','Temporary'] as const;
const CURRENCIES = [
  { label: 'EUR (€)', value: 'EUR' },
  { label: 'USD ($)', value: 'USD' },
  { label: 'GBP (£)', value: 'GBP' },
  { label: 'TND', value: 'TND' },
] as const;
const PERIODS = [
  { label: '/hour',  value: 'hour'  },
  { label: '/day',   value: 'day'   },
  { label: '/week',  value: 'week'  },
  { label: '/month', value: 'month' },
  { label: '/year',  value: 'year'  },
] as const;

export default function PostJob() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    title: '',
    employmentType: 'Full Time',
    description: '',
    salary: { amount: 0, currency: 'EUR', period: 'month', negotiable: false },
    skills: [] as string[],
    tags: [] as string[],
    location: { city: '', country: '' },
  });
  const [skill, setSkill] = useState('');
  const [tag, setTag] = useState('');

  const addSkill = () => {
    if (skill.trim()) setForm((f: any) => ({ ...f, skills: [...f.skills, skill.trim()] }));
    setSkill('');
  };
  const addTag = () => {
    if (tag.trim()) setForm((f: any) => ({ ...f, tags: [...f.tags, tag.trim()] }));
    setTag('');
  };

  const buildPayload = () => {
    // Nettoyage & normalisation pour respecter le DTO côté Nest
    const payload: any = {
      title: form.title?.trim(),
      employmentType: form.employmentType,
      description: form.description?.trim(),
      skills: (form.skills || []).filter((s: string) => s.trim().length > 0),
      tags: (form.tags || []).filter((t: string) => t.trim().length > 0),
      location: undefined as any,
      salary: undefined as any,
    };

    // Location (facultative) uniquement si au moins un champ non vide
    const city = form.location?.city?.trim();
    const country = form.location?.country?.trim();
    if (city || country) payload.location = { city, country };

    // Salary (facultatif). On l’envoie seulement si montant > 0
    const amountNum = Number(form.salary?.amount);
    const currency = form.salary?.currency;
    const period = form.salary?.period;
    const negotiable = !!form.salary?.negotiable;

    if (amountNum > 0) {
      payload.salary = {
        amount: amountNum,
        currency, // doit être 'EUR' | 'USD' | 'GBP' | 'TND'
        period,   // doit être 'hour' | 'day' | 'week' | 'month' | 'year'
        negotiable,
      };
    }

    return payload;
  };

  const validateFront = (payload: any) => {
    if (!payload.title || payload.title.length < 3) {
      return 'Le titre doit contenir au moins 3 caractères.';
    }
    if (!payload.description || payload.description.length < 20) {
      return 'La description doit contenir au moins 20 caractères.';
    }
    if (!EMPLOYMENT_TYPES.includes(payload.employmentType)) {
      return 'Type d’emploi invalide.';
    }
    if (payload.salary) {
      const validCurrency = CURRENCIES.some(c => c.value === payload.salary.currency);
      const validPeriod = PERIODS.some(p => p.value === payload.salary.period);
      if (!validCurrency) return 'Devise salaire invalide.';
      if (!validPeriod) return 'Période salaire invalide.';
      if (Number.isNaN(payload.salary.amount) || payload.salary.amount <= 0) {
        return 'Montant salaire invalide.';
      }
    }
    return null;
  };

  const submit = async () => {
    setErrorMsg(null);
    const payload = buildPayload();
    const err = validateFront(payload);
    if (err) {
      setErrorMsg(err);
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/jobs', payload);
      navigate('/myjobs');
    } catch (e: any) {
      // Récupère l’erreur Nest (DTO/class-validator) si présente
      const msg = e?.response?.data?.message ?? e?.message ?? 'Une erreur est survenue';
      setErrorMsg(typeof msg === 'string' ? msg : JSON.stringify(msg, null, 2));
      console.error('POST /jobs error:', e?.response?.data ?? e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <h1 className="text-3xl font-bold">Create a Job Post</h1>

      <div className="flex gap-2 text-sm">
        {[1,2,3,4,5].map(n => (
          <div key={n} className={`px-3 py-1 rounded-full ${n===step ? 'bg-primary text-white' : 'bg-gray-100'}`}>{n}</div>
        ))}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-md bg-red-50 text-red-700 text-sm border border-red-200">
          {errorMsg}
        </div>
      )}

      {step === 1 && (
        <Step title="About">
          <input
            className="input mb-3"
            placeholder="Job Title"
            value={form.title}
            onChange={e=>setForm({...form, title: e.target.value})}
          />

          <div className="grid md:grid-cols-3 gap-3">
            {EMPLOYMENT_TYPES.map(t=>(
              <label key={t} className={`p-3 border rounded-lg cursor-pointer ${form.employmentType===t?'border-primary':''}`}>
                <input
                  type="radio"
                  name="type"
                  className="mr-2"
                  checked={form.employmentType===t}
                  onChange={()=>setForm({...form, employmentType: t})}
                />
                {t}
              </label>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <button className="btn-primary" onClick={()=>setStep(2)}>Next</button>
          </div>
        </Step>
      )}

      {step === 2 && (
        <Step title="Job Details">
          <textarea
            className="input h-40"
            placeholder="Job description (≥ 20 caractères)"
            value={form.description}
            onChange={e=>setForm({...form, description: e.target.value})}
          />

          <div className="grid md:grid-cols-3 gap-3 mt-3">
            <input
              className="input"
              type="number"
              min={0}
              placeholder="Salary amount"
              value={form.salary.amount}
              onChange={e=>setForm({...form, salary:{...form.salary, amount:Number(e.target.value)}})}
            />

            <select
              className="input"
              value={form.salary.currency}
              onChange={e=>setForm({...form, salary:{...form.salary, currency:e.target.value}})}
            >
              {CURRENCIES.map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>

            <select
              className="input"
              value={form.salary.period}
              onChange={e=>setForm({...form, salary:{...form.salary, period:e.target.value}})}
            >
              {PERIODS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.salary.negotiable}
                onChange={e=>setForm({...form, salary:{...form.salary, negotiable:e.target.checked}})}
              />
              Negotiable
            </label>
          </div>

          <div className="mt-4 flex justify-between">
            <button className="px-4 py-2 border rounded-lg" onClick={()=>setStep(1)}>Back</button>
            <button className="btn-primary" onClick={()=>setStep(3)}>Next</button>
          </div>
        </Step>
      )}

      {step === 3 && (
        <Step title="Skills & Tags">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex gap-2">
                <input className="input" placeholder="Enter a skill" value={skill} onChange={e=>setSkill(e.target.value)} />
                <button className="px-4 py-2 border rounded-lg" onClick={addSkill}>Add Skill</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.skills.map((s:string,i:number)=><span key={i} className="px-2 py-1 bg-gray-100 rounded-full text-sm">{s}</span>)}
              </div>
            </div>

            <div>
              <div className="flex gap-2">
                <input className="input" placeholder="Enter a tag" value={tag} onChange={e=>setTag(e.target.value)} />
                <button className="px-4 py-2 border rounded-lg" onClick={addTag}>Add Tag</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.map((t:string,i:number)=><span key={i} className="px-2 py-1 bg-gray-100 rounded-full text-sm">{t}</span>)}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-between">
            <button className="px-4 py-2 border rounded-lg" onClick={()=>setStep(2)}>Back</button>
            <button className="btn-primary" onClick={()=>setStep(4)}>Next</button>
          </div>
        </Step>
      )}

      {step === 4 && (
        <Step title="Location">
          <div className="grid md:grid-cols-2 gap-3">
            <input
              className="input"
              placeholder="City"
              value={form.location.city}
              onChange={e=>setForm({...form, location:{...form.location, city:e.target.value}})}
            />
            <input
              className="input"
              placeholder="Country"
              value={form.location.country}
              onChange={e=>setForm({...form, location:{...form.location, country:e.target.value}})}
            />
          </div>

          <div className="mt-4 flex justify-between">
            <button className="px-4 py-2 border rounded-lg" onClick={()=>setStep(3)}>Back</button>
            <button className="btn-primary" onClick={()=>setStep(5)}>Next</button>
          </div>
        </Step>
      )}

      {step === 5 && (
        <Step title="Summary">
          <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-auto">
            {JSON.stringify(form, null, 2)}
          </pre>
          <div className="mt-4 flex justify-between">
            <button className="px-4 py-2 border rounded-lg" onClick={()=>setStep(4)}>Back</button>
            <button className="btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </Step>
      )}
    </div>
  );
}
