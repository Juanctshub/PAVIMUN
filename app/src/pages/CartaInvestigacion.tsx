import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Fingerprint,
  Headphones,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  Search,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Invitacion } from '../data/invitaciones';
import { setMediaSessionMetadata } from '../lib/mediaSession';

const BASE = '/invitaciones/investigacion';
const VIDEO = `${BASE}/expediente-1959.mp4`;
const POSTER = `${BASE}/expediente-1959-poster.jpg`;
const MUSICA = `${BASE}/noche-oscura.mp3`;
const MUSIC_VOLUME = 0.65;
/** La música sube despacio mientras la carta aparece. */
const MUSIC_FADE_MS = 9000;

/** Frases que aparecen sobre la cinta mientras corre el video (en silencio). */
const LINEAS_CINTA = [
  { desde: 0, texto: '1 de febrero de 1959. Ladera 1079. −27 °C.' },
  { desde: 6.5, texto: 'Nueve expedicionarios. Una tienda cortada desde dentro.' },
  { desde: 13, texto: 'Las huellas se alejan hacia el bosque. Sin abrigo.' },
  { desde: 19.5, texto: 'Lo que pasó esa noche nunca se explicó.' },
] as const;

const FIRMAS = [
  { nombre: 'Oriana Bernal', cargo: 'Secretaria General', img: `${BASE}/firma-oriana.webp` },
  { nombre: 'Samuel Agreda', cargo: 'Secretario Académico', img: `${BASE}/firma-samuel.webp` },
];

const CRONOLOGIA = [
  {
    fecha: '01 FEB 1959',
    texto: 'El grupo de Ígor Dyatlov instala su última tienda en la ladera 1079, camino al monte Holatchahl.',
  },
  {
    fecha: '02 FEB 1959',
    texto: 'La tienda aparece vacía y cortada desde el interior. Las huellas se alejan hacia el bosque.',
  },
  {
    fecha: '26 FEB — 04 MAY 1959',
    texto: 'Los cuerpos son hallados en el bosque y en la hondonada. Las causas siguen sin consenso.',
  },
  {
    fecha: 'ABRIL 2027',
    texto: 'El expediente se reabre en PAVIMUN II Edición: la mesa reconstruye la noche desde cero.',
  },
] as const;

const COPOS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  tam: 2 + (i % 4),
  dur: 8 + (i % 6) * 1.8,
  delay: -((i * 1.7) % 11),
  op: 0.22 + (i % 5) * 0.11,
}));

const PAPEL: CSSProperties = {
  background:
    'radial-gradient(ellipse at 18% 0%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%), radial-gradient(ellipse at 88% 100%, rgba(72,48,22,.38), rgba(72,48,22,0) 58%), linear-gradient(180deg, #d8ceb5 0%, #c9bc9f 100%)',
};

// ---------------------------------------------------------------- ambiente

function Nieve({ cantidad = 18 }: { cantidad?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {COPOS.slice(0, cantidad).map((c, i) => (
        <span
          key={i}
          className="nieve-caida absolute top-0 rounded-full bg-[#dff3fb]"
          style={{
            left: `${c.left}%`,
            width: c.tam,
            height: c.tam,
            opacity: c.op,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- arranque

/**
 * Pantalla de carga: la cinta espera el gesto de "REPRODUCIR" para sonar.
 * El video corre con su audio original, grande y centrado; la música empieza
 * a subir cuando termina la grabación (o al abrir el expediente) y sigue
 * creciendo durante el umbral y la carta.
 */
function GateTension({
  onOpen,
  onEmpezar,
  onFinGrabacion,
  reducir,
}: {
  onOpen: () => void;
  onEmpezar: () => void;
  onFinGrabacion: () => void;
  reducir: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [empezado, setEmpezado] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const [silenciado, setSilenciado] = useState(false);
  const finAvisado = useRef(false);

  const terminar = useCallback(() => {
    setTerminado(true);
    videoRef.current?.pause();
    if (!finAvisado.current) {
      finAvisado.current = true;
      onFinGrabacion();
    }
  }, [onFinGrabacion]);

  useEffect(() => {
    if (reducir) onOpen();
  }, [reducir, onOpen]);

  // Red de seguridad: si la cinta no carga o no arranca, el botón aparece igual.
  useEffect(() => {
    if (reducir) return;
    const id = window.setTimeout(terminar, 36000);
    return () => window.clearTimeout(id);
  }, [reducir, terminar]);

  const alTiempo = useCallback(() => {
    const v = videoRef.current;
    if (v) setTiempo(v.currentTime);
  }, []);

  const comenzar = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    v.currentTime = 0;
    setTiempo(0);
    setSilenciado(false);
    setEmpezado(true);
    onEmpezar();
    void v.play().catch(() => {
      // Si el navegador bloquea el sonido, la cinta arranca muda y se avisa.
      v.muted = true;
      setSilenciado(true);
      void v.play().catch(() => undefined);
    });
  }, [onEmpezar]);

  const activarSonido = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    void v.play().catch(() => undefined);
    setSilenciado(false);
  }, []);

  const abrirExpediente = useCallback(() => {
    videoRef.current?.pause();
    onOpen();
  }, [onOpen]);

  const lineaIdx = LINEAS_CINTA.reduce((acc, l, i) => (tiempo >= l.desde ? i : acc), 0);
  const timecode = `00:00:${String(Math.floor(tiempo)).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black text-[#d9d2bf]"
      aria-busy={!terminado}
    >
      <p role="status" className="sr-only">
        Cargando la invitación.
      </p>

      {/* fondo: el póster ampliado y desenfocado llena la pantalla */}
      <img
        src={POSTER}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(24,70,44,.34) 0%, rgba(0,0,0,.92) 76%)',
        }}
      />
      <div aria-hidden className="film-lineas pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative flex h-full flex-col">
        {empezado && !terminado && (
          <div className="flex w-full items-center justify-between gap-3 px-5 pt-6">
            <div className="flex items-center gap-2.5">
              <img src="/brand/pavimun-mark-yellow-512.webp" alt="PAVIMUN" className="h-5 w-auto" />
              <span className="whitespace-nowrap font-mono text-[9px] tracking-[0.22em] text-white/50">
                II EDICIÓN
                <span className="hidden sm:inline"> · ARCHIVO PRIVADO</span>
              </span>
            </div>
            <p className="flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[9px] tracking-[0.22em] text-[#c9644f]">
              <span className="rec-punto h-1.5 w-1.5 rounded-full bg-[#ff5240]" aria-hidden />
              REC · CINTA 01
            </p>
          </div>
        )}

        {/* video gigante, desbordando los bordes del móvil */}
        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          <div className="relative w-[138%] max-w-[76rem] shrink-0 sm:w-full">
            <video
              ref={videoRef}
              src={VIDEO}
              poster={POSTER}
              muted={!empezado}
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              onTimeUpdate={alTiempo}
              onEnded={terminar}
              onError={terminar}
              aria-label="Grabación recuperada del expediente: dos personas bajo luz verde en una tienda"
              className="cinta-inestable block aspect-video w-full bg-black object-cover"
            />

            {empezado && !terminado && (
              <>
                <div
                  aria-hidden
                  className="film-lineas pointer-events-none absolute inset-0 opacity-55"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(0,0,0,0) 36%, rgba(0,0,0,.78) 100%)',
                  }}
                />
                <span
                  aria-hidden
                  className="absolute left-[calc(13.77%_+_0.75rem)] top-3 h-4 w-4 border-l border-t border-[#9fc7a8]/60 sm:left-3"
                />
                <span
                  aria-hidden
                  className="absolute right-[calc(13.77%_+_0.75rem)] top-3 h-4 w-4 border-r border-t border-[#9fc7a8]/60 sm:right-3"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 left-[calc(13.77%_+_0.75rem)] h-4 w-4 border-b border-l border-[#9fc7a8]/60 sm:left-3"
                />
                <span
                  aria-hidden
                  className="absolute bottom-3 right-[calc(13.77%_+_0.75rem)] h-4 w-4 border-b border-r border-[#9fc7a8]/60 sm:right-3"
                />

                <p className="absolute left-[calc(13.77%_+_1.25rem)] top-4 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] text-[#b6e3c1]/85 sm:left-5">
                  <span className="rec-punto h-1.5 w-1.5 rounded-full bg-[#ff5240]" aria-hidden />
                  REC
                </p>
                <p className="absolute right-[calc(13.77%_+_1.25rem)] top-4 font-mono text-[9px] tracking-[0.18em] text-[#b6e3c1]/75 sm:right-5">
                  01·02·1959 · −27 °C
                </p>
                <p className="absolute bottom-4 left-[calc(13.77%_+_1.25rem)] font-mono text-[10px] tabular-nums tracking-[0.18em] text-[#b6e3c1]/80 sm:left-5">
                  {timecode}
                </p>
                <p className="absolute bottom-4 right-[calc(13.77%_+_1.25rem)] font-mono text-[9px] tracking-[0.18em] text-[#b6e3c1]/70 sm:right-5">
                  SIN CORTES
                </p>
              </>
            )}
          </div>
        </div>

        {empezado && !terminado && (
          <>
            {/* frases del caso: aparecen solas mientras corre la cinta */}
            <div className="relative z-10 mx-auto w-full max-w-[42rem] px-6 pb-1 text-center">
              <p
                key={lineaIdx}
                className="linea-cinta mx-auto max-w-[26ch] font-serif text-[clamp(1.2rem,5vw,1.7rem)] font-semibold italic leading-snug text-[#e9e2cf]"
              >
                {LINEAS_CINTA[lineaIdx].texto}
              </p>
              <p className="mt-3 font-mono text-[9px] tracking-[0.24em] text-[#b8a77c]/55">
                EXPEDIENTE 1959 · PASO DYATLOV
              </p>
            </div>

            <div className="flex justify-center px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                onClick={abrirExpediente}
                className="inline-flex min-h-11 items-center gap-2 px-4 font-mono text-[10px] tracking-[0.24em] text-white/40 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
              >
                SALTAR INTRODUCCIÓN
                <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          </>
        )}
      </div>

      {/* pantalla previa: la cinta espera el gesto para sonar */}
      {!empezado && !terminado && (
        <div className="absolute inset-0 z-20 flex flex-col bg-black/95">
          <div className="flex w-full items-center justify-between gap-3 px-5 pt-6">
            <div className="flex items-center gap-2.5">
              <img src="/brand/pavimun-mark-yellow-512.webp" alt="PAVIMUN" className="h-5 w-auto" />
              <span className="whitespace-nowrap font-mono text-[9px] tracking-[0.22em] text-white/50">
                II EDICIÓN
                <span className="hidden sm:inline"> · ARCHIVO PRIVADO</span>
              </span>
            </div>
            <p className="shrink-0 whitespace-nowrap font-mono text-[9px] tracking-[0.22em] text-[#b8a77c]/60">
              CINTA 01
            </p>
          </div>
          <div aria-hidden className="film-lineas pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="font-mono text-[9px] tracking-[0.3em] text-[#c9644f]">
              EXPEDIENTE 1959 · GRABACIÓN RECUPERADA
            </p>
            <p className="mt-5 font-serif text-[clamp(2.1rem,9vw,3.6rem)] font-bold leading-[1.03] text-[#e9e2cf]">
              Paso Dyatlov
            </p>
            <p className="mt-3 font-mono text-[10px] tracking-[0.2em] text-[#b8a77c]/70">
              CINTA 01 · 01·02·1959 · −27 °C
            </p>
            <button
              type="button"
              onClick={comenzar}
              className="group mt-10 inline-flex min-h-14 items-center gap-3 border border-[#c9644f]/80 bg-[#8f2a1f]/25 px-7 py-4 font-mono text-[11px] font-bold tracking-[0.24em] text-[#f1e9d5] transition-colors hover:bg-[#8f2a1f]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden />
              REPRODUCIR CINTA
            </button>
            <p className="mt-5 inline-flex items-center gap-2 font-mono text-[9px] tracking-[0.16em] text-white/40">
              <Headphones className="h-3.5 w-3.5" aria-hidden />
              USE AUDÍFONOS · SONIDO ORIGINAL DE LA CINTA
            </p>
          </div>
        </div>
      )}

      {empezado && !terminado && silenciado && (
        <button
          type="button"
          onClick={activarSonido}
          className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 mx-auto w-max border border-[#e0b84c]/70 bg-black/80 px-4 py-3 font-mono text-[10px] tracking-[0.2em] text-[#e0b84c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
        >
          TOCA PARA ACTIVAR EL SONIDO
        </button>
      )}

      {terminado && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black px-6 text-center">
          <p className="font-mono text-[10px] font-semibold tracking-[0.34em] text-[#d0705c]">
            SEÑAL PERDIDA
          </p>
          <p className="mt-5 max-w-[20ch] font-serif text-[clamp(1.9rem,8vw,3.4rem)] font-bold leading-[1.08] text-[#e9e2cf]">
            Nadie sabe qué pasó esa noche.
          </p>
          <p className="mt-5 font-mono text-[9px] tracking-[0.22em] text-white/40">
            NO HAY TESTIGOS. SÓLO ESTA GRABACIÓN.
          </p>
          <button
            type="button"
            onClick={abrirExpediente}
            className="group mt-10 inline-flex min-h-12 items-center gap-3 border border-[#c9644f]/80 bg-[#8f2a1f]/25 px-6 py-3 font-mono text-[11px] font-bold tracking-[0.24em] text-[#f1e9d5] transition-colors hover:bg-[#8f2a1f]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
          >
            ABRIR EL EXPEDIENTE
            <ChevronRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            />
          </button>
          <p className="mt-3 font-mono text-[9px] tracking-[0.18em] text-white/35">
            LA MÚSICA SIGUE SUBIENDO
          </p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- secciones

function Expediente() {
  return (
    <section
      id="expediente"
      aria-labelledby="t-expediente"
      className="relative scroll-mt-16 bg-[#0a0c0a] px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[46rem]">
        <article
          className="relative border border-[#7d6c4c]/50 p-5 shadow-[0_34px_90px_rgba(0,0,0,.7)] sm:p-10"
          style={PAPEL}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(60,40,15,.42)]"
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <p className="tipo-maquina text-[10px] font-bold uppercase tracking-[0.26em] text-[#4a3f2c]">
                01 · El expediente
              </p>
              <span
                aria-hidden
                className="shrink-0 -rotate-3 border-2 border-[#8f2a1f]/80 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#8f2a1f]/90"
              >
                Confidencial
              </span>
            </div>

            <h2
              id="t-expediente"
              className="mt-5 font-serif text-[clamp(1.9rem,7vw,3rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#1b1a17] [text-wrap:balance]"
            >
              Siete expedicionarios. Una noche sin respuesta.
            </h2>

            <div className="tipo-maquina mt-6 space-y-5 text-[13.5px] leading-[1.9] text-[#25221b] sm:text-[14.5px]">
              <p>
                La noche del 1 al 2 de febrero de 1959, un grupo de estudiantes y egresados del
                Instituto Politécnico de los Urales acampó en la ladera 1079, camino al monte
                Holatchahl. Semanas después, la tienda apareció vacía y cortada desde el interior;
                las huellas se alejaban hacia el bosque. El caso sigue abierto.
              </p>
              <p>
                En esta mesa usted no dicta sentencia: conduce la reconstrucción de los hechos.
                Ordenar la evidencia, cuestionar los testimonios y separar lo comprobable de lo
                posible es el trabajo.
              </p>
            </div>

            <figure className="relative mt-8 rotate-[-0.8deg] border border-black/10 bg-[#e6ddc7] p-2 pb-3 shadow-[0_14px_34px_rgba(30,20,8,.35)]">
              <span
                aria-hidden
                className="absolute -left-3 -top-3 h-6 w-16 -rotate-6 bg-[#b9aa84]/70 shadow-sm"
              />
              <span
                aria-hidden
                className="absolute -right-3 -top-3 h-6 w-16 rotate-6 bg-[#b9aa84]/70 shadow-sm"
              />
              <img
                src={`${BASE}/retratos.webp`}
                alt="Retratos de los nueve expedicionarios: Lyudmila Dubinina, Yuri Krivonischenko, Rustem Slobodin, Aleksander Kolevatov, Semyon Zolotaryov, Yuri Doroshenko, Zinaida Kolmogorova, Ígor Dyatlov y Nikolay Thibeaux-Brignolle"
                loading="lazy"
                className="block w-full sepia-[.18] contrast-[1.03]"
              />
              <figcaption className="tipo-maquina mt-2.5 px-1 text-[10px] tracking-[0.08em] text-[#4a4335]">
                Los nueve de la expedición · enero de 1959
              </figcaption>
            </figure>

            <ul className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                { Icono: Fingerprint, texto: 'Evidencia física' },
                { Icono: Search, texto: 'Testimonios' },
                { Icono: Snowflake, texto: 'Hipótesis' },
              ].map(({ Icono, texto }) => (
                <li
                  key={texto}
                  className="flex items-center gap-3 border border-[#1b1a17]/35 bg-[#e2d9c2]/60 px-4 py-3"
                >
                  <Icono className="h-4 w-4 shrink-0 text-[#8f2a1f]" aria-hidden />
                  <span className="tipo-maquina text-[12px] font-bold text-[#1b1a17]">{texto}</span>
                </li>
              ))}
            </ul>

            <p className="mt-8 font-serif text-[18px] font-bold italic leading-snug text-[#6d241b]">
              Por eso pensamos en usted.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

function Comite() {
  return (
    <section
      aria-labelledby="t-comite"
      className="relative overflow-hidden border-t border-[#b8a77c]/10 bg-[#0a0c0a] px-5 py-16 sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 18% 0%, rgba(42,66,48,.25) 0%, rgba(10,12,10,0) 55%)',
        }}
      />
      <div className="relative mx-auto w-full max-w-[46rem]">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#b8a77c]">
          02 · El comité
        </p>
        <h2
          id="t-comite"
          className="mt-4 font-serif text-[clamp(1.8rem,7vw,2.8rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#e9e2cf]"
        >
          Comité de Investigación.
        </h2>
        <p className="mt-5 text-[15px] leading-[1.8] text-[#cfc8b6] sm:text-[17px]">
          Durante tres días, la mesa reconstruye el incidente del paso Dyatlov: qué se sabe, qué se
          supone y qué falta por demostrar. Los delegados trabajan el caso como un expediente vivo,
          con documentos, peritajes y preguntas incómodas.
        </p>

        <div className="mt-8 grid grid-cols-5 items-end gap-3 sm:gap-5">
          <figure className="relative col-span-3 rotate-[-1deg] border border-[#b8a77c]/25 bg-[#0f130f] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,.6)]">
            <span
              aria-hidden
              className="absolute -left-2 -top-2 h-5 w-12 -rotate-6 bg-[#b8a77c]/50 shadow-sm"
            />
            <img
              src={`${BASE}/grupo.webp`}
              alt="Los nueve expedicionarios posan en la nieve durante la ruta"
              loading="lazy"
              className="block aspect-[16/9] w-full object-cover opacity-90 grayscale contrast-[1.05] sepia-[.3]"
            />
            <figcaption className="tipo-maquina mt-2 px-1 text-[9px] tracking-[0.1em] text-[#b8a77c]/70">
              Los nueve · 1959
            </figcaption>
          </figure>
          <figure className="relative col-span-2 rotate-[1.5deg] border border-[#b8a77c]/25 bg-[#0f130f] p-1.5 shadow-[0_18px_40px_rgba(0,0,0,.6)]">
            <span
              aria-hidden
              className="absolute -right-2 -top-2 h-5 w-12 rotate-6 bg-[#b8a77c]/50 shadow-sm"
            />
            <img
              src={`${BASE}/tienda.webp`}
              alt="La tienda de campaña cubierta de nieve en la ladera"
              loading="lazy"
              className="block aspect-[16/9] w-full object-cover opacity-90 grayscale contrast-[1.05] sepia-[.35]"
            />
            <figcaption className="tipo-maquina mt-2 px-1 text-[9px] tracking-[0.1em] text-[#b8a77c]/70">
              La tienda · hallazgo
            </figcaption>
          </figure>
        </div>

        <ol className="mt-9 border-l border-[#b8a77c]/25">
          {CRONOLOGIA.map((hito) => (
            <li key={hito.fecha} className="relative pb-6 pl-5 last:pb-0">
              <span
                aria-hidden
                className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#a33427] ring-4 ring-[#0a0c0a]"
              />
              <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#c9a24a]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {hito.fecha}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#cfc8b6]">{hito.texto}</p>
            </li>
          ))}
        </ol>

        <div className="relative mt-8 overflow-hidden border border-[#b8a77c]/25 bg-[#101511] p-5 sm:p-6">
          <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-[#8f2a1f]" />
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.26em] text-[#c9644f]">
            La pregunta de la mesa
          </p>
          <p className="mt-3 font-serif text-[20px] font-bold leading-snug text-[#f1ead9] sm:text-[23px]">
            ¿Qué ocurrió en la ladera 1079 durante la noche del 1 al 2 de febrero de 1959?
          </p>
          <p className="tipo-maquina mt-4 text-[9.5px] leading-relaxed tracking-[0.12em] text-[#b8a77c]/70">
            HECHOS COMPROBADOS · HIPÓTESIS · VACÍOS DEL EXPEDIENTE
          </p>
        </div>
      </div>
    </section>
  );
}

function Invitacion({ data }: { data: Invitacion }) {
  const parrafos = [
    `En nombre del equipo que conforma la dirección de PAVIMUN, es un placer invitarle formalmente a formar parte de nuestra Mesa Directiva en esta segunda edición como ${data.cargo} del Comité de Investigación.`,
    'Le agradecemos el tiempo que nos ha dedicado y su disposición para acompañar a nuestra comunidad académica. Quedamos atentos a su respuesta.',
  ];

  return (
    <section
      id="invitacion"
      aria-labelledby="t-invitacion"
      className="relative scroll-mt-16 bg-[#0a0c0a] px-4 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[46rem]">
        <article
          className="relative border border-[#7d6c4c]/50 p-5 shadow-[0_34px_90px_rgba(0,0,0,.7)] sm:p-10"
          style={PAPEL}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(60,40,15,.42)]"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-3 border-b-2 border-double border-[#1b1a17]/40 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#4a3f2c]">
              <span>PAVIMUN · Mesa Directiva</span>
              <span>II Edición</span>
            </div>

            <p className="tipo-maquina mt-5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#4a3f2c]">
              03 · La invitación
            </p>
            <h2
              id="t-invitacion"
              className="mt-3 font-serif text-[clamp(1.8rem,7vw,2.8rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#1b1a17]"
            >
              La invitación.
            </h2>

            <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-[#1b1a17]/30 bg-[#1b1a17]/30 sm:grid-cols-2">
              {[
                { Icono: CalendarDays, etiqueta: 'Fecha', valor: data.fecha },
                { Icono: MapPin, etiqueta: 'Sede', valor: `${data.ciudad} · Colegio Pablo VI` },
                { Icono: Building2, etiqueta: 'Evento', valor: data.evento },
                {
                  Icono: Search,
                  etiqueta: 'Comité',
                  valor: 'Investigación · Incidente del paso Dyatlov',
                },
              ].map(({ Icono, etiqueta, valor }) => (
                <div key={etiqueta} className="flex items-start gap-3 bg-[#d2c6aa] px-4 py-3">
                  <Icono className="mt-0.5 h-4 w-4 shrink-0 text-[#6d241b]" aria-hidden />
                  <div>
                    <dt className="tipo-maquina text-[9px] font-bold uppercase tracking-[0.18em] text-[#4a3f2c]">
                      {etiqueta}
                    </dt>
                    <dd className="tipo-maquina mt-1 text-[12px] font-bold leading-snug text-[#1b1a17]">
                      {valor}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="tipo-maquina mt-6 space-y-5 text-[13.5px] leading-[1.9] text-[#25221b] sm:text-[14.5px]">
              {parrafos.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div>

            <p className="mt-8 font-serif text-[22px] italic leading-snug text-[#1b1a17] sm:text-[26px]">
              Lo esperamos en la mesa.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#1b1a17]/30 pt-8 sm:grid-cols-2 sm:gap-12">
              {FIRMAS.map((f) => (
                <div key={f.nombre}>
                  <div className="flex h-14 items-end sm:h-16">
                    <img
                      src={f.img}
                      alt=""
                      loading="lazy"
                      style={{ filter: 'sepia(0.28)' }}
                      className="h-12 w-auto object-contain object-left sm:h-14"
                    />
                  </div>
                  <div className="mt-3 border-t border-[#1b1a17]/30 pt-3">
                    <p className="text-[14px] font-bold text-[#1b1a17] sm:text-[15px]">{f.nombre}</p>
                    <p className="tipo-maquina mt-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#4a3f2c]">
                      {f.cargo} · PAVIMUN
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

function Decision({ data, reducir }: { data: Invitacion; reducir: boolean }) {
  const [abierto, setAbierto] = useState<'aceptar' | 'info' | null>(null);

  const opciones = [
    {
      id: 'aceptar' as const,
      titulo: 'Cuenten conmigo',
      detalle: 'Confirmo y el equipo me escribe con los siguientes pasos.',
      url: `https://wa.me/${data.rsvp[0]}?text=${encodeURIComponent(data.mensajeAceptar)}`,
      icono: <Check className="h-5 w-5" aria-hidden />,
      canal: '+58 412-150 4444',
    },
    {
      id: 'info' as const,
      titulo: 'Quiero hablarlo antes',
      detalle: 'Tengo un par de preguntas antes de decidir.',
      url: `https://wa.me/${data.rsvp[1]}?text=${encodeURIComponent(data.mensajeInfo)}`,
      icono: <MessageCircle className="h-5 w-5" aria-hidden />,
      canal: '+58 412-293 7583',
    },
  ];

  const activo = opciones.find((o) => o.id === abierto);

  return (
    <section
      id="respuesta"
      aria-labelledby="t-respuesta"
      className="relative scroll-mt-16 overflow-hidden border-t border-[#b8a77c]/10 bg-[#070908] px-5 py-16 text-[#e9e2cf] sm:px-8 sm:py-24"
    >
      <img
        src={`${BASE}/grupo.webp`}
        alt=""
        aria-hidden
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 grayscale contrast-110 sepia-[.35]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070908]/82 via-[#070908]/72 to-[#070908]/96"
      />
      {!reducir && <Nieve cantidad={12} />}

      <div className="relative mx-auto w-full max-w-[42rem]">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c9a24a]">
          04 · La respuesta
        </p>
        <h2
          id="t-respuesta"
          className="mt-4 font-serif text-[clamp(1.9rem,7.4vw,3rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[#f1ead9]"
        >
          ¿Se suma a la investigación?
        </h2>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-[#cfc8b6] sm:text-[15px]">
          Se abre WhatsApp con el mensaje ya escrito. Solo falta enviarlo.
        </p>

        <div className="mt-8 space-y-3">
          {opciones.map((o) => (
            <a
              key={o.id}
              href={o.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-describedby={`ayuda-${o.id}`}
              onClick={() => setAbierto(o.id)}
              className="group flex min-h-[72px] items-center gap-4 border border-[#b8a77c]/30 bg-[#0d110d]/80 px-4 py-4 transition-colors duration-200 hover:border-[#e0b84c] hover:bg-[#141a14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070908] sm:px-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#a33427]/70 text-[#e0b84c]">
                {o.icono}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold tracking-tight text-[#f1ead9]">
                  {o.titulo}
                </span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-[#b8b09c]">
                  {o.detalle}
                </span>
                <span className="sr-only">— se abre WhatsApp en una pestaña nueva</span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-[#b8a77c]/60 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#e0b84c]"
                aria-hidden
              />
            </a>
          ))}
        </div>

        <p id="ayuda-aceptar" className="sr-only">
          Abre WhatsApp con el mensaje ya redactado. Si no se abre, escriba al +58 412-150 4444.
        </p>
        <p id="ayuda-info" className="sr-only">
          Abre WhatsApp con el mensaje ya redactado. Si no se abre, escriba al +58 412-293 7583.
        </p>

        <p role="status" className="mt-4 min-h-[2.5rem] text-[12px] leading-relaxed text-[#cfc8b6]">
          {activo ? (
            <>
              Se abrió WhatsApp con el mensaje escrito. Si no abrió, escriba al{' '}
              <a
                href={`tel:+${activo.id === 'aceptar' ? data.rsvp[0] : data.rsvp[1]}`}
                className="inline-flex min-h-11 items-center font-semibold underline decoration-[#e0b84c]/60 underline-offset-4"
              >
                {activo.canal}
              </a>
              .
            </>
          ) : null}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#b8a77c]/20 pt-5">
          <p className="font-mono text-[9.5px] leading-relaxed tracking-[0.14em] text-[#b8a77c]/70">
            {data.evento} · Colegio Pablo VI
            <br />
            {data.ciudad}
          </p>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1 px-2 text-[11px] font-semibold tracking-[0.18em] text-[#cfc8b6] transition-colors hover:text-[#e0b84c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
          >
            PAVIMUN
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- pantalla

export default function CartaInvestigacion({
  data,
  reducir,
}: {
  data: Invitacion;
  reducir: boolean;
}) {
  const [abierta, setAbierta] = useState(false);
  const [gateVisible, setGateVisible] = useState(true);
  const [umbralMounted, setUmbralMounted] = useState(false);
  const [umbralVisible, setUmbralVisible] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const audioOk = useRef(false);

  const detenerFade = useCallback(() => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (el: HTMLAudioElement, target: number, ms: number) => {
      detenerFade();
      const steps = Math.max(1, Math.round(ms / 60));
      const delta = (target - el.volume) / steps;
      let step = 0;
      fadeRef.current = window.setInterval(() => {
        step += 1;
        el.volume = Math.min(1, Math.max(0, el.volume + delta));
        if (step >= steps) {
          el.volume = target;
          detenerFade();
        }
      }, 60);
    },
    [detenerFade],
  );

  // La música arranca en silencio junto a la cinta (desbloqueada por el clic de reproducir).
  const prepararMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;
    audio.volume = 0;
    audio.currentTime = 0;
    void audio
      .play()
      .then(() => {
        audioOk.current = true;
      })
      .catch(() => {
        audioOk.current = false;
      });
  }, []);

  // Sube la música poco a poco; si ya está subiendo, no reinicia el fundido.
  const empezarMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audioOk.current && !audio.paused) {
      if (fadeRef.current === null && audio.volume < 0.05) {
        fadeTo(audio, MUSIC_VOLUME, MUSIC_FADE_MS);
      }
      setMusicOn(true);
      return;
    }
    audio.volume = 0;
    audio.currentTime = 0;
    void audio
      .play()
      .then(() => {
        audioOk.current = true;
        fadeTo(audio, MUSIC_VOLUME, MUSIC_FADE_MS);
        setMusicOn(true);
      })
      .catch(() => setMusicOn(false));
  }, [fadeTo]);

  // Tarjeta de reproducción del sistema: emblema grande, sin fondo.
  useEffect(() => {
    setMediaSessionMetadata('Expediente 1959 · PAVIMUN', 'Comité de Investigación');
  }, []);

  // Privacidad, idioma y título.
  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, noarchive';

    const ref = document.createElement('meta');
    ref.name = 'referrer';
    ref.content = 'no-referrer';

    document.head.append(robots, ref);

    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    document.title = 'Invitación privada · PAVIMUN';
    document.documentElement.lang = 'es-VE';

    return () => {
      robots.remove();
      ref.remove();
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
    };
  }, []);

  // Bloqueo del scroll mientras corre la grabación y el umbral negro.
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    if (abierta && !umbralMounted) {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    } else {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [abierta, umbralMounted]);

  // Si el navegador bloqueó el audio (p. ej. con movimiento reducido),
  // el primer gesto dentro de la carta lo enciende.
  useEffect(() => {
    if (!abierta) return;
    const gesto = () => {
      if (!audioOk.current) empezarMusica();
    };
    const opts = { passive: true } as const;
    window.addEventListener('pointerdown', gesto, opts);
    window.addEventListener('keydown', gesto, opts);
    window.addEventListener('touchstart', gesto, opts);
    return () => {
      window.removeEventListener('pointerdown', gesto);
      window.removeEventListener('keydown', gesto);
      window.removeEventListener('touchstart', gesto);
    };
  }, [abierta, empezarMusica]);

  const abrir = useCallback(() => {
    setAbierta(true);
    // Corte a negro: una frase sostiene la pantalla mientras la música sigue subiendo.
    if (!reducir) {
      setUmbralMounted(true);
      setUmbralVisible(true);
    }
    empezarMusica();
  }, [empezarMusica, reducir]);

  // La pantalla del gate se apaga rápido; debajo ya está el umbral negro.
  useEffect(() => {
    if (!abierta) return;
    const id = window.setTimeout(() => setGateVisible(false), reducir ? 0 : 500);
    return () => window.clearTimeout(id);
  }, [abierta, reducir]);

  // El umbral se mantiene ~3 s y luego se disuelve lento sobre la carta.
  useEffect(() => {
    if (!umbralMounted) return;
    const t1 = window.setTimeout(() => setUmbralVisible(false), 3000);
    const t2 = window.setTimeout(() => setUmbralMounted(false), 4200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [umbralMounted]);

  useEffect(() => {
    if (abierta && !umbralMounted) tituloRef.current?.focus({ preventScroll: true });
  }, [abierta, umbralMounted]);

  const alternarMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (!audioOk.current) {
        audio.volume = 0;
        audio.currentTime = 0;
      }
      void audio
        .play()
        .then(() => {
          audioOk.current = true;
          fadeTo(audio, MUSIC_VOLUME, 2500);
          setMusicOn(true);
        })
        .catch(() => setMusicOn(false));
    } else {
      detenerFade();
      audio.pause();
      setMusicOn(false);
    }
  }, [detenerFade, fadeTo]);

  useEffect(
    () => () => {
      detenerFade();
      audioRef.current?.pause();
    },
    [detenerFade],
  );

  const irA = useCallback(
    (id: string) => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
    },
    [reducir],
  );

  const [primerNombre, ...restoNombre] = data.nombre.split(' ');
  const apellido = restoNombre.join(' ');

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-[#0a0c0a] text-[#e9e2cf]">
      <audio ref={audioRef} src={MUSICA} preload="none" loop />

      {gateVisible && (
        <div
          className={`fixed inset-0 z-50 bg-black transition-opacity duration-500 ease-out ${
            abierta ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <GateTension
            onOpen={abrir}
            onEmpezar={prepararMusica}
            onFinGrabacion={empezarMusica}
            reducir={reducir}
          />
        </div>
      )}

      {umbralMounted && (
        <div
          aria-hidden={!umbralVisible}
          className={`fixed inset-0 z-[45] flex items-center justify-center bg-black px-8 text-center transition-opacity duration-1000 ease-out ${
            umbralVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <div aria-hidden className="film-lineas pointer-events-none absolute inset-0 opacity-25" />
          <div className="umbral-texto relative">
            <p className="font-mono text-[9px] tracking-[0.3em] text-[#c9644f]">PASO DYATLOV · 1959</p>
            <p className="mx-auto mt-4 max-w-[22ch] font-serif text-[clamp(1.7rem,7vw,2.9rem)] font-bold italic leading-snug text-[#e9e2cf]">
              Nadie sabe qué pasó esa noche.
            </p>
          </div>
        </div>
      )}

      {abierta && (
        <div className="carta-noche relative min-h-[100dvh]">
          <a
            href="#expediente"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#f5d50f] focus:px-4 focus:py-3 focus:text-[13px] focus:font-bold focus:text-[#0b1033]"
          >
            Saltar a la invitación
          </a>

          <header className="fixed inset-x-0 top-0 z-40 border-b border-[#b8a77c]/15 bg-[#0a0c0a]/88 backdrop-blur">
            <div className="mx-auto flex max-w-[42rem] items-center justify-between gap-3 px-5 py-2.5">
              <div className="flex items-center gap-2.5">
                <img src="/brand/pavimun-mark-yellow-512.webp" alt="PAVIMUN" className="h-6 w-auto" />
                <span className="text-[9px] font-semibold tracking-[0.24em] text-[#d9d2bf]/70">
                  II EDICIÓN
                </span>
                <span aria-hidden className="hidden h-3 w-px bg-[#b8a77c]/25 sm:block" />
                <span className="hidden font-mono text-[9px] tracking-[0.18em] text-[#b8a77c]/70 sm:inline">
                  EXP. 1959
                </span>
              </div>
              <button
                type="button"
                onClick={alternarMusica}
                aria-pressed={musicOn}
                className="inline-flex h-11 w-11 items-center justify-center border border-[#b8a77c]/30 bg-black/30 text-[#d9d2bf]/80 transition-colors hover:border-[#e0b84c] hover:text-[#e0b84c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
              >
                {musicOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden />
                )}
                <span className="sr-only">Música de la invitación</span>
              </button>
            </div>
          </header>

          <section
            aria-labelledby="t-portada"
            className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0a0c0a] px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-24 text-[#e9e2cf] sm:px-8"
          >
            <img
              src={`${BASE}/fotografo.webp`}
              alt=""
              aria-hidden
              className="foto-inquieta pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_32%] opacity-50 grayscale contrast-110 brightness-75 sepia-[.3]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(10,12,10,.88) 0%, rgba(10,12,10,.60) 42%, rgba(10,12,10,.97) 100%)',
              }}
            />
            <div aria-hidden className="film-lineas pointer-events-none absolute inset-0 opacity-20" />
            <div aria-hidden className="vignette pointer-events-none absolute inset-0" />
            {!reducir && <Nieve cantidad={16} />}

            <div className="relative mx-auto w-full max-w-[42rem]">
              <p className="carta-reveal inline-flex items-center gap-2 border border-[#a33427]/80 px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#d0705c]">
                <Lock className="h-3 w-3" aria-hidden />
                Invitación privada · Mesa Directiva
              </p>
              <p
                className="carta-reveal mt-5 font-mono text-[10px] uppercase tracking-[0.24em] text-[#b8a77c]"
                style={{ animationDelay: '0.04s' }}
              >
                Expediente 1079 · Paso Dyatlov, Urales · 1959
              </p>

              <h1
                id="t-portada"
                ref={tituloRef}
                tabIndex={-1}
                style={{ animationDelay: '0.08s' }}
                className="carta-reveal mt-4 break-words text-[clamp(2.75rem,12vw,6rem)] font-black leading-[0.94] tracking-[-0.04em] [text-wrap:balance] focus:outline-none"
              >
                <span className="sr-only">Invitación privada para {data.nombre}</span>
                <span className="block text-[#f1ead9]" aria-hidden>
                  {primerNombre}
                </span>
                <span className="block text-[#b8a77c]/80" aria-hidden>
                  {apellido}
                </span>
              </h1>

              <div
                className="carta-reveal mt-8 max-w-md border-l-2 border-[#a33427] pl-4"
                style={{ animationDelay: '0.16s' }}
              >
                <p className="text-[15px] font-bold text-[#f1ead9] sm:text-[16px]">
                  {data.cargo} · Comité de Investigación
                </p>
                <p className="mt-1 text-[13px] text-[#cfc8b6]">Incidente del paso Dyatlov</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px] tracking-[0.12em] text-[#b8b09c]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#c9a24a]" aria-hidden />
                    {data.ciudad}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#c9a24a]" aria-hidden />
                    {data.fecha}
                  </span>
                </p>
              </div>

              <dl
                aria-hidden
                style={{ animationDelay: '0.24s' }}
                className="carta-reveal mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-[#b8a77c]/20 pt-5"
              >
                {[
                  ['07', 'expedicionarios'],
                  ['01', 'noche sin respuesta'],
                  ['1079', 'ladera · Urales'],
                ].map(([dato, etiqueta]) => (
                  <div key={etiqueta}>
                    <dt className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#b8a77c]/75">
                      {etiqueta}
                    </dt>
                    <dd className="mt-1 font-mono text-[20px] font-bold leading-none text-[#f1ead9] sm:text-[24px]">
                      {dato}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="carta-reveal relative mx-auto mt-10 flex w-full max-w-[42rem] items-end justify-between gap-4 sm:mt-0"
              style={{ animationDelay: '0.32s' }}
            >
              <button
                type="button"
                onClick={() => irA('expediente')}
                className="group inline-flex min-h-12 items-center gap-2 px-1 font-mono text-[10.5px] font-bold tracking-[0.22em] text-[#d9d2bf]/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e0b84c]"
              >
                VER EL EXPEDIENTE
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden
                />
              </button>
              <p className="text-right font-mono text-[9px] leading-relaxed tracking-[0.18em] text-[#b8a77c]/70">
                {data.evento}
                <br />
                COLEGIO PABLO VI
              </p>
            </div>
          </section>

          <Expediente />
          <Comite />
          <Invitacion data={data} />
          <Decision data={data} reducir={reducir} />
        </div>
      )}
    </div>
  );
}
