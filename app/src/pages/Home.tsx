import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Dna, Gavel, Instagram, Search, Vote, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMITES } from '../data/comites';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { INSCRIPCIONES_PATH, INSTAGRAM_URL, SECTION_NAV } from '../lib/routes';

type FooterPanel = 'explorar' | 'edicion' | null;

const ICONOS_COMITE: Record<string, LucideIcon> = {
  corte: Gavel,
  unesco: Dna,
  oea: Vote,
  investigacion: Search,
};

const Home = () => {
  useScrollReveal();
  const [footerPanel, setFooterPanel] = useState<FooterPanel>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerPanel) return;
    const onPointerDown = (event: PointerEvent) => {
      if (footerRef.current && !footerRef.current.contains(event.target as Node)) {
        setFooterPanel(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFooterPanel(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [footerPanel]);

  const toggleFooterPanel = (panel: Exclude<FooterPanel, null>) => {
    setFooterPanel((current) => (current === panel ? null : panel));
  };

  return (
    <div className="min-h-screen">
      {/* ====== HERO — C-blanco editorial ====== */}
      <section className="relative flex min-h-[640px] items-center overflow-hidden bg-pavi-paper pb-20 pt-10 lg:min-h-[calc(100svh-72px)] lg:pb-28 lg:pt-16">
        {/* Fondo: fotos reales de la I Edición alrededor del contenido */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <figure className="absolute left-[2%] top-[5%] hidden w-[250px] -rotate-[4deg] xl:block 2xl:left-[5%] 2xl:w-[320px]">
            <div className="rounded-xl border border-pavi-line/80 bg-white p-2 shadow-[0_28px_60px_rgba(11,16,51,0.16)]">
              <img
                src="/images/g1.jpeg"
                alt=""
                className="aspect-[4/5] w-full rounded-lg object-cover object-[center_32%]"
              />
            </div>
          </figure>

          <figure className="absolute bottom-[5%] left-[5%] hidden w-[260px] rotate-[2.5deg] xl:block 2xl:left-[9%] 2xl:w-[320px]">
            <div className="rounded-xl border border-pavi-line/80 bg-white p-2 shadow-[0_24px_50px_rgba(11,16,51,0.12)]">
              <img
                src="/images/momentos-svpmun.webp"
                alt=""
                className="aspect-[4/3] w-full rounded-lg object-cover object-[center_32%]"
              />
            </div>
          </figure>

          <figure className="absolute right-[2%] top-[6%] hidden w-[250px] rotate-[4deg] xl:block 2xl:right-[5%] 2xl:w-[320px]">
            <div className="rounded-xl border border-pavi-line/80 bg-white p-2 shadow-[0_28px_60px_rgba(11,16,51,0.16)]">
              <img
                src="/images/g3.jpeg"
                alt=""
                className="aspect-[4/3] w-full rounded-lg object-cover object-[center_28%]"
              />
            </div>
          </figure>

          <figure className="absolute bottom-[5%] right-[5%] hidden w-[260px] -rotate-[2.5deg] xl:block 2xl:right-[9%] 2xl:w-[320px]">
            <div className="rounded-xl border border-pavi-line/80 bg-white p-2 shadow-[0_24px_50px_rgba(11,16,51,0.12)]">
              <img
                src="/images/g4.jpeg"
                alt=""
                className="aspect-[4/3] w-full rounded-lg object-cover object-[center_42%]"
              />
            </div>
          </figure>

          {/* Fundido superior e inferior hacia el papel */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-pavi-paper via-pavi-paper/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-pavi-paper via-pavi-paper/60 to-transparent" />
        </div>

        <div className="pavi-container relative z-10 w-full">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            {/* Estilo del navbar: píldora clara + verde esmeralda */}
            <p className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
              II Edición · Abril 2027
            </p>

            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-pavi-navy sm:text-5xl lg:text-6xl">
              Liderazgo, <span className="text-pavi-green">diplomacia</span> y visión global.
            </h1>

            <p className="mt-6 text-base font-medium text-pavi-muted sm:text-lg">
              <span className="block sm:inline">2, 3 y 4 de abril de 2027</span>
              <span className="hidden sm:inline"> · </span>
              <span className="block sm:inline">Colegio Pablo VI · Barquisimeto</span>
            </p>

            <p className="mt-3 max-w-xl text-sm italic text-pavi-muted/80">
              «Los hombres del mañana serán lo que se haga con los jóvenes de hoy»
            </p>

            {/* En móvil/tablet las fotos van como tira bajo el texto */}
            <div className="mt-9 grid w-full max-w-md grid-cols-4 gap-2.5 xl:hidden" aria-hidden="true">
              {['/images/g1.jpeg', '/images/g2.jpeg', '/images/g3.jpeg', '/images/g4.jpeg'].map((src) => (
                <div
                  key={src}
                  className="rounded-lg border border-pavi-line/80 bg-white p-1 shadow-[0_10px_24px_rgba(11,16,51,0.08)]"
                >
                  <img src={src} alt="" className="aspect-square w-full rounded-md object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Indicador de scroll (enlace interno a la siguiente sección) */}
        <a
          href="#momentos"
          className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-pavi-muted transition-colors hover:text-pavi-green focus-visible:outline-none"
        >
          Descubre PAVIMUN
          <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
        </a>
      </section>

      {/* ====== PHOTO GALLERY STRIP ====== */}
      <section id="momentos" className="relative scroll-mt-20 overflow-hidden bg-pavi-paper py-16 md:py-20">
        <div className="pavi-container">
          <div className="reveal mb-10 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
              <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
              Momentos PAVIMUN
            </span>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {[
              { src: '/images/g1.jpeg', alt: 'Delegación PAVIMUN en la I Edición', pos: 'object-[center_top]', w: 960, h: 1280 },
              { src: '/images/momentos-svpmun.webp', alt: 'Delegación PAVIMUN en SVPMUN', pos: 'object-[center_35%]', w: 1080, h: 986 },
              { src: '/images/g3.jpeg', alt: 'Premiación de la I Edición', pos: 'object-[center_30%]', w: 1080, h: 810 },
              { src: '/images/g4.jpeg', alt: 'Equipo PAVIMUN con la bandera del Colegio Pablo VI', pos: 'object-[center_45%]', w: 1280, h: 960 },
            ].map((photo, i) => (
              <div
                key={photo.src}
                className="reveal group relative aspect-square overflow-hidden rounded-2xl border border-pavi-line/70 bg-white shadow-sm transition-shadow duration-500 hover:shadow-lg"
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.w}
                  height={photo.h}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${photo.pos}`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== COMITÉS (avance de la II Edición) ====== */}
      <section
        id="comites"
        className="relative scroll-mt-24 border-t border-pavi-line/60 bg-pavi-paper py-16 md:py-20"
      >
        <div className="pavi-container">
          <div className="reveal mx-auto flex max-w-5xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
                <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
                Comités · II Edición
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-pavi-navy md:text-5xl">
                Ocho espacios para <span className="text-pavi-green">debatir</span>.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-pavi-muted">
                De un juicio en Chicago a la Revolución Francesa: estos son algunos de los comités y
                cámaras que se reúnen del 2 al 4 de abril de 2027.
              </p>
            </div>
            <Link
              to="/comites"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-pavi-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-pavi-navy-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green md:self-auto"
            >
              Ver todos los comités
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMITES.slice(0, 4).map((comite, i) => {
              const Icono = ICONOS_COMITE[comite.id] ?? Gavel;
              return (
                <Link
                  key={comite.id}
                  to="/comites"
                  className="reveal group flex h-full flex-col rounded-2xl border border-pavi-line/80 bg-white p-5 shadow-[0_14px_36px_rgba(11,16,51,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-pavi-green/40 hover:shadow-[0_22px_50px_rgba(11,16,51,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pavi-green"
                  style={{ transitionDelay: `${i * 0.06}s` }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pavi-navy/5 text-pavi-navy transition-colors duration-300 group-hover:bg-pavi-green group-hover:text-white">
                      <Icono className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-pavi-green/20 bg-pavi-green/[0.06] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-pavi-green">
                      {comite.etiqueta}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold tracking-tight text-pavi-navy">
                    {comite.nombre}
                  </h3>
                  <p className="mt-2 text-[13px] font-semibold leading-snug text-pavi-ink/90">
                    {comite.tema}
                  </p>
                </Link>
              );
            })}
          </div>

          <p className="reveal mx-auto mt-6 max-w-5xl text-[12px] font-medium leading-relaxed text-pavi-muted">
            Crisis se divide en Cámara A (Jacobinos) y Cámara B (Girondinos).{' '}
            <Link
              to="/comites"
              className="font-bold text-pavi-green underline decoration-pavi-green/30 underline-offset-2 transition-colors hover:decoration-pavi-green"
            >
              Conoce los 8 comités →
            </Link>
          </p>
        </div>
      </section>

      {/* ====== ¿QUIÉNES SOMOS? ====== */}
      <section
        id="quienes-somos"
        className="relative scroll-mt-24 border-t border-pavi-line/60 bg-pavi-paper py-20 md:py-28"
      >
        <div className="pavi-container">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-12 lg:gap-16">
            {/* Texto */}
            <div className="lg:col-span-7">
              <div className="reveal">
                <span className="inline-flex items-center gap-2 rounded-full border border-pavi-green/25 bg-white/85 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green shadow-[0_8px_24px_rgba(11,16,51,0.05)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-pavi-green" aria-hidden="true" />
                  Nuestra Historia
                </span>
              </div>

              <h2
                className="reveal mt-5 text-4xl font-extrabold tracking-[-0.03em] text-pavi-navy md:text-5xl lg:text-6xl"
                style={{ transitionDelay: '0.05s' }}
              >
                ¿Quiénes <span className="text-pavi-green">somos</span>?
              </h2>

              <div className="reveal mt-7 space-y-5" style={{ transitionDelay: '0.1s' }}>
                <p className="text-base leading-[1.85] text-pavi-ink/90 md:text-lg">
                  El Modelo de Naciones Unidas (MUN) en el Colegio Pablo VI, denominado{' '}
                  <strong className="font-bold text-pavi-navy">PAVIMUN</strong>, surgió como una iniciativa de la
                  Directora Profesora Nancy Viscido y la Sub-Directora Licenciada Hermana Liuha Ching en el año
                  escolar 2023/2024.
                </p>
                <p className="text-base leading-[1.85] text-pavi-muted md:text-lg">
                  Inicialmente se seleccionaron a 6 estudiantes para dar inicio al proyecto. Desde entonces, se han
                  incorporado más representantes, con ahora PAVIMUN formando parte recurrente del circuito larense.
                </p>
              </div>

              {/* Datos clave */}
              <dl
                className="reveal mt-10 grid grid-cols-2 gap-4 border-t border-pavi-line/80 pt-7 sm:gap-6"
                style={{ transitionDelay: '0.15s' }}
              >
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-pavi-muted">Origen</dt>
                  <dd className="mt-1 text-base font-extrabold tracking-tight text-pavi-navy sm:text-2xl">
                    2023/2024
                  </dd>
                </div>
                <div className="border-l border-pavi-line/80 pl-4 sm:pl-6">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-pavi-muted">
                    Fundadores
                  </dt>
                  <dd className="mt-1 text-base font-extrabold tracking-tight text-pavi-green sm:text-2xl">
                    6 estudiantes
                  </dd>
                </div>
              </dl>
            </div>

            {/* Fotos: ayer y hoy */}
            <div className="reveal-right lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <figure className="overflow-hidden rounded-2xl border border-pavi-line/80 bg-white p-2 shadow-[0_24px_60px_rgba(11,16,51,0.12)]">
                  <img
                    src="/images/grupo-jovenes.jpg"
                    alt="Primeros delegados de PAVIMUN"
                    width={717}
                    height={341}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-xl object-cover"
                  />
                  <figcaption className="flex items-center justify-between gap-3 px-2 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-pavi-muted">
                    Primeros delegados de PAVIMUN
                    <span className="text-pavi-green">Origen</span>
                  </figcaption>
                </figure>

                <figure className="relative mt-5 ml-auto mr-1 w-[68%] rotate-[2deg] overflow-hidden rounded-2xl border border-pavi-line/80 bg-white p-2 shadow-[0_20px_50px_rgba(11,16,51,0.16)] sm:w-[58%]">
                  <img
                    src="/images/momentos-svpmun.webp"
                    alt="Delegación PAVIMUN en SVPMUN"
                    width={1080}
                    height={986}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full rounded-xl object-cover object-[center_30%]"
                  />
                  <figcaption className="flex items-center justify-between gap-2 px-2 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-pavi-muted">
                    Delegación PAVIMUN
                    <span className="text-pavi-green">Hoy</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== FOOTER — FRANJA NAVY COMPACTA ====== */}
      <footer ref={footerRef} className="relative bg-pavi-navy-deep text-white">
        <div className="pavi-container pb-20 pt-8 md:pb-8">
          <div className="reveal flex flex-col items-center gap-5 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <Link
              to="/"
              aria-label="PAVIMUN — Inicio"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none"
            >
              <img
                src="/brand/pavimun-mark-white-512.webp"
                alt=""
                className="h-10 w-10 object-contain"
              />
              <span className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-tight">PAVIMUN</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-pavi-yellow">
                  II Edición · Abril 2027
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleFooterPanel('explorar')}
                aria-expanded={footerPanel === 'explorar'}
                aria-controls="footer-panel"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none ${
                  footerPanel === 'explorar'
                    ? 'bg-white/10 text-white'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                Explorar
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    footerPanel === 'explorar' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => toggleFooterPanel('edicion')}
                aria-expanded={footerPanel === 'edicion'}
                aria-controls="footer-panel"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none ${
                  footerPanel === 'edicion'
                    ? 'bg-white/10 text-white'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                La edición
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    footerPanel === 'edicion' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de PAVIMUN"
                className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none"
              >
                <Instagram className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-2 border-t border-white/10 pt-4 text-center md:flex-row md:items-center md:justify-between md:pr-14 md:text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              U.E. Colegio Pablo VI · Bondad · Ciencia · Paz
            </p>
            <p className="text-[11px] text-white/55">
              Creado por Samuel Agreda (@fotagreda) · Navegación inspirada en{' '}
              <a
                href="https://rareui.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white/80 underline decoration-white/30 underline-offset-2 transition-colors hover:text-white"
              >
                Rare UI
              </a>{' '}
              · © 2027 PAVIMUN
            </p>
          </div>
        </div>

        {/* Panel flotante: se abre sobre el contenido sin cambiar la altura del footer */}
        {footerPanel && (
          <div
            id="footer-panel"
            role="region"
            aria-label={footerPanel === 'explorar' ? 'Explorar' : 'La edición'}
            className="absolute bottom-full left-1/2 z-40 mb-3 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-pavi-line/80 bg-pavi-paper p-5 text-left text-pavi-ink shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
          >
            {footerPanel === 'explorar' ? (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green">
                  Explorar
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-semibold text-pavi-navy">
                  {SECTION_NAV.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setFooterPanel(null)}
                        className="transition-colors hover:text-pavi-green"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      to={INSCRIPCIONES_PATH}
                      onClick={() => setFooterPanel(null)}
                      className="transition-colors hover:text-pavi-green"
                    >
                      Inscripciones
                    </Link>
                  </li>
                  <li>
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setFooterPanel(null)}
                      className="inline-flex items-center gap-1 transition-colors hover:text-pavi-green"
                    >
                      Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-pavi-green">
                  La edición
                </p>
                <p className="mt-2 text-xl font-extrabold tracking-tight text-pavi-navy">
                  2, 3 y 4 de abril de 2027
                </p>
                <p className="mt-2 text-sm text-pavi-muted">
                  Modelo de Naciones Unidas · Colegio Pablo VI
                </p>
                <p className="mt-1 text-sm text-pavi-muted">Barquisimeto, Venezuela</p>
              </>
            )}
          </div>
        )}
      </footer>
    </div>
  );
};

export default Home;
