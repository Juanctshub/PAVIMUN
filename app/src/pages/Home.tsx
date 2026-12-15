import { ChevronDown } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const Home = () => {
  useScrollReveal();

  return (
    <div className="min-h-screen">
      {/* ====== HERO — C-blanco editorial ====== */}
      <section className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden bg-pavi-paper pb-24 pt-12 lg:min-h-[calc(100svh-72px)] lg:pb-28 lg:pt-16">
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
              II Edición · Marzo 2026
            </p>

            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-pavi-navy sm:text-5xl lg:text-6xl">
              Liderazgo, <span className="text-pavi-green">diplomacia</span> y visión global.
            </h1>

            <p className="mt-6 text-base font-medium text-pavi-muted sm:text-lg">
              <span className="block sm:inline">20, 21 y 22 de marzo de 2026</span>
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
              { src: '/images/g1.jpeg', alt: 'Delegación PAVIMUN en la I Edición', pos: 'object-[center_top]' },
              { src: '/images/momentos-svpmun.webp', alt: 'Delegación PAVIMUN en SVPMUN', pos: 'object-[center_35%]' },
              { src: '/images/g3.jpeg', alt: 'Premiación de la I Edición', pos: 'object-[center_30%]' },
              { src: '/images/g4.jpeg', alt: 'Equipo PAVIMUN con la bandera del Colegio Pablo VI', pos: 'object-[center_45%]' },
            ].map((photo, i) => (
              <div
                key={photo.src}
                className="reveal group relative aspect-square overflow-hidden rounded-2xl border border-pavi-line/70 bg-white shadow-sm transition-shadow duration-500 hover:shadow-lg"
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${photo.pos}`}
                />
              </div>
            ))}
          </div>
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
                className="reveal mt-10 grid grid-cols-3 gap-4 border-t border-pavi-line/80 pt-7 sm:gap-6"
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
                <div className="border-l border-pavi-line/80 pl-4 sm:pl-6">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-pavi-muted">Presencia</dt>
                  <dd className="mt-1 text-base font-extrabold tracking-tight text-pavi-navy sm:text-2xl">
                    Circuito larense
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

      {/* ====== FOOTER INSTITUCIONAL ====== */}
      <footer className="bg-pavi-paper">
        <div className="pavi-container pb-24 pt-4 lg:pb-12">
          <div className="reveal border-t border-pavi-line/80 pt-10">
            <div className="flex flex-col items-center text-center">
              <img
                src="/brand/pavimun-mark-blue-256.webp"
                alt="PAVIMUN"
                className="h-11 w-11 object-contain"
              />
              <p className="mt-4 text-sm font-bold tracking-[0.02em] text-pavi-navy">
                PAVIMUN · II Edición
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-pavi-muted">
                U.E. Colegio Pablo VI
              </p>
              <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.14em] text-pavi-muted/80">
                Bondad · Ciencia · Paz
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-pavi-muted">
                <span>Creado por Samuel Agreda (@fotagreda)</span>
                <span aria-hidden="true" className="text-pavi-line">·</span>
                <span>
                  Navegación inspirada en{' '}
                  <a
                    href="https://rareui.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-pavi-navy underline decoration-pavi-line underline-offset-2 transition-colors hover:text-pavi-green"
                  >
                    Rare UI
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
