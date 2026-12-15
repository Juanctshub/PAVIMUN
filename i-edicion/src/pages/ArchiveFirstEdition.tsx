import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clipboard,
  Gavel,
  History,
  Image as ImageIcon,
  Instagram,
  MapPin,
  Newspaper,
  Radiation,
  Radio,
  Search,
  Shield,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { MAIN_SITE_URL } from '../lib/routes';

const INSTAGRAM_URL = 'https://www.instagram.com/pavimun_/';

type ComiteArchivo = {
  path: string;
  label: string;
  tag: string;
  descripcion: string;
  Icono: LucideIcon;
};

const COMITES_ARCHIVO: readonly ComiteArchivo[] = [
  {
    path: '/i-edicion/corte',
    label: 'Corte',
    tag: 'Judicial',
    descripcion: 'Debate jurídico y análisis de pruebas ante el tribunal.',
    Icono: Gavel,
  },
  {
    path: '/i-edicion/investigacion',
    label: 'Investigación',
    tag: 'Especial',
    descripcion: 'Reconstrucción de un caso a partir de evidencia y testimonios.',
    Icono: Search,
  },
  {
    path: '/i-edicion/crisis',
    label: 'Crisis',
    tag: 'Alta tensión',
    descripcion: 'Una crisis en tiempo real y decisiones bajo presión.',
    Icono: AlertTriangle,
  },
  {
    path: '/i-edicion/cia',
    label: 'CIA',
    tag: 'Inteligencia',
    descripcion: 'Inteligencia, ética y seguridad en el tablero internacional.',
    Icono: Shield,
  },
  {
    path: '/i-edicion/consejo-seguridad',
    label: 'Consejo de Seguridad',
    tag: 'Urgencia',
    descripcion: 'Respuesta internacional ante conflictos y amenazas a la paz.',
    Icono: Radio,
  },
  {
    path: '/i-edicion/oiea',
    label: 'OIEA',
    tag: 'Atómico',
    descripcion: 'Energía nuclear, salvaguardias y regulación atómica.',
    Icono: Radiation,
  },
  {
    path: '/i-edicion/prensa',
    label: 'Prensa',
    tag: 'Comunicación',
    descripcion: 'Cobertura periodística, entrevistas y publicaciones del modelo.',
    Icono: Newspaper,
  },
];

const ARCHIVO_ITEMS: ReadonlyArray<{
  path: string;
  label: string;
  descripcion: string;
  Icono: LucideIcon;
}> = [
  {
    path: '/i-edicion/staff',
    label: 'Staff Organizador',
    descripcion: 'El equipo que lideró la primera edición.',
    Icono: Users,
  },
  {
    path: '/i-edicion/matrices',
    label: 'Matrices',
    descripcion: 'Asignaciones oficiales de países y cargos.',
    Icono: Clipboard,
  },
  {
    path: '/i-edicion/inscripciones',
    label: 'Inscripciones',
    descripcion: 'Formatos y registros históricos.',
    Icono: UserPlus,
  },
  {
    path: '/i-edicion/reglamentos',
    label: 'Reglamentos',
    descripcion: 'Normativas y protocolos académicos.',
    Icono: BookOpen,
  },
  {
    path: '/i-edicion/baremos',
    label: 'Baremos',
    descripcion: 'Criterios de evaluación de excelencia.',
    Icono: Award,
  },
  {
    path: '/i-edicion/galeria',
    label: 'Galería',
    descripcion: 'Momentos capturados en alta resolución.',
    Icono: ImageIcon,
  },
];

const ArchiveFirstEdition = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-pavi-paper text-pavi-ink">
      {/* ====== PORTADA DEL ARCHIVO ====== */}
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

        <div className="pavi-container relative py-12 md:py-16 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Archivo histórico · I Edición
              </span>

              <h1 className="mt-6 text-balance text-[clamp(2.9rem,9vw,5.2rem)] font-black leading-[0.96] tracking-[-0.04em] text-pavi-navy">
                PAVIMUN
                <span className="mt-1 block text-pavi-green">I Edición</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-[1.8] text-pavi-muted md:text-lg">
                El origen de PAVIMUN: los comités, las mesas directivas, los documentos y los
                momentos que marcaron la primera edición.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-semibold text-pavi-navy">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-pavi-green" aria-hidden="true" />
                  20, 21 y 22 de marzo
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-pavi-green" aria-hidden="true" />
                  Colegio Pablo VI · Barquisimeto
                </span>
                <span className="inline-flex items-center gap-2">
                  <Award className="h-4 w-4 text-pavi-green" aria-hidden="true" />
                  7 comités
                </span>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#comites"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-pavi-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-pavi-navy-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green"
                >
                  Explorar comités
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={`${MAIN_SITE_URL}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-pavi-line bg-white px-5 py-3 text-sm font-semibold text-pavi-navy transition-colors hover:border-pavi-navy/30 hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green"
                >
                  Ir a la II Edición
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Afiches del archivo */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto flex w-full max-w-md items-center justify-center py-6 sm:py-8">
                <figure className="relative z-10 w-[58%] -rotate-2 rounded-2xl border border-pavi-line/80 bg-white p-2 shadow-[0_28px_60px_rgba(11,16,51,0.16)]">
                  <img
                    src="/images/edicion-banner.jpg"
                    alt="Afiche oficial de la I Edición de PAVIMUN"
                    width={964}
                    height={1208}
                    className="aspect-[4/5] w-full rounded-xl object-cover object-top"
                  />
                </figure>
                <figure className="absolute right-0 top-2 z-20 w-[40%] rotate-3 rounded-xl border border-pavi-line/80 bg-white p-1.5 shadow-[0_18px_44px_rgba(11,16,51,0.16)]">
                  <img
                    src="/images/save-the-date.jpg"
                    alt="Save the date de la I Edición: 20, 21 y 22 de marzo"
                    width={976}
                    height={1220}
                    loading="lazy"
                    className="aspect-[4/5] w-full rounded-lg object-cover object-top"
                  />
                </figure>
                <figure className="absolute bottom-0 left-0 z-20 hidden w-[36%] -rotate-6 rounded-xl border border-pavi-line/80 bg-white p-1.5 shadow-[0_18px_44px_rgba(11,16,51,0.14)] sm:block">
                  <img
                    src="/images/quienes-somos-card.jpg"
                    alt="Tarjeta de la I Edición: ¿Quiénes somos?"
                    width={924}
                    height={1115}
                    loading="lazy"
                    className="aspect-[4/5] w-full rounded-lg object-cover object-top"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== COMITÉS DE LA I EDICIÓN ====== */}
      <section id="comites" className="scroll-mt-24 bg-pavi-paper py-14 md:py-20">
        <div className="pavi-container">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
                <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
                Comités · I Edición
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-pavi-navy md:text-5xl">
                Siete comités, <span className="text-pavi-green">una primera vez</span>.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-pavi-muted">
                Cada comité conserva su página con contexto, documentos y mesa directiva. Entra y
                recorre lo que fue la primera edición.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
              {COMITES_ARCHIVO.map(({ path, label, tag, descripcion, Icono }) => (
                <Link
                  key={path}
                  to={path}
                  className="group flex h-full flex-col rounded-2xl border border-pavi-line/80 bg-white p-5 shadow-[0_14px_36px_rgba(11,16,51,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-pavi-green/40 hover:shadow-[0_22px_50px_rgba(11,16,51,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pavi-navy/5 text-pavi-navy transition-colors duration-300 group-hover:bg-pavi-green group-hover:text-white">
                      <Icono className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-pavi-green/20 bg-pavi-green/[0.06] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-pavi-green">
                      {tag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold tracking-tight text-pavi-navy">
                    {label}
                  </h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-pavi-muted">
                    {descripcion}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-pavi-green">
                    Ver comité
                    <ChevronRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====== LEGADO Y DOCUMENTOS ====== */}
      <section className="border-t border-pavi-line/60 bg-pavi-paper py-14 md:py-20">
        <div className="pavi-container">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
                <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
                Legado
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-pavi-navy md:text-5xl">
                Todo el archivo, <span className="text-pavi-green">a mano</span>.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-pavi-muted">
                Staff, matrices, reglamentos, baremos y galería: los documentos que conservan la
                memoria de la I Edición.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
              {ARCHIVO_ITEMS.map(({ path, label, descripcion, Icono }) => (
                <Link
                  key={path}
                  to={path}
                  className="group flex items-center gap-4 rounded-2xl border border-pavi-line/80 bg-white p-5 shadow-[0_12px_32px_rgba(11,16,51,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-pavi-green/40 hover:shadow-[0_20px_44px_rgba(11,16,51,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pavi-green/[0.08] text-pavi-green transition-colors duration-300 group-hover:bg-pavi-green group-hover:text-white">
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-extrabold tracking-tight text-pavi-navy">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-pavi-muted">
                      {descripcion}
                    </span>
                  </span>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-pavi-muted/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-pavi-green"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====== CTA: II EDICIÓN ====== */}
      <section className="bg-pavi-paper pb-16 pt-2 md:pb-24">
        <div className="pavi-container">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-pavi-navy px-6 py-9 text-white shadow-[0_28px_70px_rgba(11,16,51,0.22)] sm:px-10 sm:py-12">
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
                La historia continúa
              </p>
              <h2 className="mt-3 max-w-2xl text-balance text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                Esto fue la I Edición. <span className="text-pavi-yellow">Viene la II.</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
                La PAVIMUN II Edición se celebra del 2 al 4 de abril de 2027 en el Colegio Pablo VI,
                Barquisimeto. Ya puedes conocer sus comités y temas.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`${MAIN_SITE_URL}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pavi-yellow px-5 py-3 text-sm font-bold text-pavi-navy-deep transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Ir a la II Edición
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={`${MAIN_SITE_URL}/comites`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
                >
                  Comités 2027
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <footer className="bg-pavi-navy-deep text-white">
        <div className="pavi-container pb-20 pt-8 md:pb-8">
          <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <Link
              to="/i-edicion"
              aria-label="PAVIMUN I Edición — Inicio del archivo"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
            >
              <img
                src="/brand/pavimun-mark-white-512.webp"
                alt=""
                className="h-10 w-10 object-contain"
              />
              <span className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-tight">PAVIMUN</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-pavi-yellow">
                  Archivo · I Edición
                </span>
              </span>
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={`${MAIN_SITE_URL}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
              >
                II Edición 2027
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de PAVIMUN"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-yellow"
              >
                <Instagram className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-2 border-t border-white/10 pt-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              U.E. Colegio Pablo VI · Bondad · Ciencia · Paz
            </p>
            <p className="text-[11px] text-white/55">
              Diseño por Samuel Agreda (@fotagreda) · © 2026 PAVIMUN
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ArchiveFirstEdition;
