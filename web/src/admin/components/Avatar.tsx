export function Avatar({ src, name, size=40 }: {src?:string; name?:string; size?:number}) {
    const initials = (name||'A').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
    if (src) {
      return <img src={src} alt={name} className="rounded-full object-cover" style={{width:size,height:size}}/>;
    }
    return (
      <div
        className="rounded-full grid place-content-center text-white font-semibold"
        style={{width:size,height:size, background:'linear-gradient(135deg,#7c3aed,#6366f1)'}}
      >
        {initials}
      </div>
    );
  }
  export const apiBase =
  (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';

export function toAbsoluteUrl(u?: string | null) {
  if (!u) return '';
  return u.startsWith('http') ? u : `${apiBase}${u}`;
}
