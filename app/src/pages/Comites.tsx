import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Dna,
  Flame,
  Gavel,
  Landmark,
  MapPin,
  Newspaper,
  Search,
  TrendingDown,
  Vote,
  type LucideIcon,
} from 'lucide-react';
import { COMITES } from '../data/comites';
import { I_EDICION_URL, INSTAGRAM_URL } from '../lib/routes';

const ICONOS: Record<string, LucideIcon> = {
  corte: Gavel,
  unesco: Dna,
  oea: Vote,
  investigacion: Search,
  bis: TrendingDown,
  prensa: Newspaper,
  'crisis-a': Flame,
  'crisis-b': Landmark,
};

/** Página pública de comités de la II Edición. */
export default function Comites() {
  return (
    <div className="bg-pavi-paper text-pavi-ink">
      {/* Encabezado */}
      <section className="relative overflow-hidden border-b border-pavi-line/60 bg-pavi-paper">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(#1a2164 1px, transparent 1px), linear-gradient(90deg, #1a2164 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-pavi-green/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 bottom-0 h-[320px] w-[320px] rounded-full bg-pavi-yellow/15 blur-3xl"
        />

        <div className="pavi-container relative max-w-6xl py-14 md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
            <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
            Comités · II Edición
          </span>

          <h1 className="mt-6 max-w-3xl text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-pavi-navy sm:text-5xl lg:text-6xl">
            Ocho espacios.{' '}
            <span className="text-pavi-green">Una sola mesa de debate.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-pavi-muted md:text-lg">
            Comités y cámaras de la PAVIMUN II Edición. Cada uno tiene un tema, un formato y un reto
            distinto; todos se reúnen del 2 al 4 de abril de 2027 en el Colegio Pablo VI,
            Barquisimeto.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-semibold text-pavi-navy">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-pavi-green" aria-hidden="true" />
              2, 3 y 4 de abril de 2027
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-pavi-green" aria-hidden="true" />
              Colegio Pablo VI · Barquisimeto
            </span>
          </div>
        </div>
      </section>

      {/* Listado */}
      <section aria-label="Comités de la II Edición" className="bg-pavi-paper py-12 md:py-16">
        <div className="pavi-container max-w-6xl">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {COMITES.map((comite, i) => {
              const Icono = ICONOS[comite.id] ?? Gavel;
              return (
                <article
                  key={comite.id}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-pavi-line/80 bg-white p-6 shadow-[0_18px_44px_rgba(11,16,51,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-pavi-green/40 hover:shadow-[0_26px_60px_rgba(11,16,51,0.12)] sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pavi-navy text-white shadow-[0_10px_24px_rgba(26,33,100,0.25)] transition-colors duration-300 group-hover:bg-pavi-green">
                      <Icono className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-pavi-muted/70">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-pavi-green/25 bg-pavi-green/[0.06] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-pavi-green">
                      {comite.etiqueta}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-pavi-muted/80">
                      {comite.tipo}
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.025em] text-pavi-navy sm:text-[27px]">
                    {comite.nombre}
                  </h2>

                  <div className="mt-4 border-l-2 border-pavi-yellow pl-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-pavi-muted">
                      Tema
                    </p>
                    <p className="mt-1 text-[15px] font-bold leading-snug text-pavi-ink">
                      {comite.tema}
                    </p>
                  </div>

                  <p className="mt-4 text-[14px] leading-[1.75] text-pavi-muted">
                    {comite.descripcion}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-8 text-[12px] leading-relaxed text-pavi-muted">
            La mesa directiva de cada comité se anunciará próximamente.
          </p>
        </div>
      </section>

      {/* Cierre */}
      <section className="bg-pavi-paper pb-20 md:pb-28">
        <div className="pavi-container max-w-6xl">
          <div className="relative overflow-hidden rounded-3xl bg-pavi-navy px-6 py-9 text-white shadow-[0_28px_70px_rgba(11,16,51,0.22)] sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-pavi-green/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-pavi-yellow/15 blur-3xl"
            />
            <div className="relative">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pavi-yellow">
                II Edición · 2, 3 y 4 de abril de 2027
              </p>
              <h2 className="mt-3 max-w-2xl text-balance text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                ¿Listo para <span className="text-pavi-yellow">debatir</span>?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
                La convocatoria y el formulario de inscripción se publicarán en esta web. Mientras
                tanto, puedes recorrer el archivo de la I Edición o escribirnos por Instagram.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={I_EDICION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pavi-yellow px-5 py-3 text-sm font-bold text-pavi-navy-deep transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Conocer la I Edición
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
                >
                  Instagram
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white/75 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Volver al inicio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
