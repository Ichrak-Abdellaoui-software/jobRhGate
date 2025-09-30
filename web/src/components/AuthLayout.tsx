import { Link } from 'react-router-dom';

type Props = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export default function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Blobs décoratives */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-gradient-to-tr from-indigo-300/60 to-purple-300/60 blur-3xl animate-spin-slow" />
        <div className="absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-gradient-to-tr from-cyan-300/60 to-teal-300/60 blur-3xl animate-spin-slower" />
      </div>

      {/* Conteneur */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo / titre */}
          <Link to="/" className="mx-auto mb-6 flex w-max items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-100 text-xl">🎯</span>
            <span className="text-xl font-bold tracking-tight text-gray-800">JobFindr</span>
          </Link>

          {/* Card (glass) */}
          <div className="group relative rounded-2xl border border-white/60 bg-white/70 p-6 shadow-xl backdrop-blur-md transition-all hover:shadow-2xl">
            {/* anneau lumineux au hover */}
            <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-r from-indigo-400/40 via-fuchsia-400/40 to-cyan-400/40 opacity-0 blur transition-opacity duration-300 group-hover:opacity-100" />
            <h1 className="mb-1 text-2xl font-semibold text-gray-900">{title}</h1>
            {subtitle && <p className="mb-5 text-sm text-gray-600">{subtitle}</p>}

            <div className="space-y-3">{children}</div>
          </div>

          {footer && <div className="mt-4 text-center text-sm text-gray-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
