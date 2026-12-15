import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EDITION_LABEL, INSCRIPCIONES_PATH } from '../lib/routes';

type ProximamenteProps = {
  title: string;
  description: string;
};

/** Secciones de la II Edición en construcción (se reemplazan por las páginas reales). */
export default function Proximamente({ title, description }: ProximamenteProps) {
  return (
    <section className="relative flex min-h-[calc(100vh-64px)] items-center justify-center overflow-hidden bg-pavi-paper py-20 text-pavi-ink lg:min-h-[calc(100vh-72px)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(#1a2164 1px, transparent 1px), linear-gradient(90deg, #1a2164 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div className="pavi-container relative z-10 max-w-3xl">
        <div className="rounded-3xl border border-pavi-line bg-white/80 p-8 shadow-[0_24px_60px_rgba(11,16,51,0.08)] backdrop-blur-sm md:p-14">
          <div className="mb-8 flex items-center gap-4">
            <img
              src="/brand/pavimun-mark-blue-512.webp"
              alt=""
              className="h-14 w-14 object-contain"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green">
                {EDITION_LABEL}
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-pavi-muted">
                Próximamente
              </p>
            </div>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-pavi-navy md:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-pavi-muted md:text-lg">
            {description}
          </p>

          <div className="mt-8 h-px w-full bg-gradient-to-r from-pavi-line via-pavi-line to-transparent" />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl border border-pavi-line bg-white px-5 py-3 text-sm font-semibold text-pavi-navy transition-colors hover:border-pavi-navy/30"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver al inicio
            </Link>
            <Link
              to={INSCRIPCIONES_PATH}
              className="inline-flex items-center gap-2 rounded-xl bg-pavi-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-pavi-navy-deep"
            >
              Inscripciones
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
