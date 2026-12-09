import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  Check,
  ChevronRight,
  FileText,
  Lock,
  MessageCircle,
  Printer,
  Volume2,
  VolumeX,
  Video,
  VideoOff,
} from 'lucide-react';
import { INVITACIONES_POR_HASH, type Invitacion } from '../data/invitaciones';

const BASE = '/invitaciones/bis';
/** La música entra ~3 s antes del primer coro (0:56,8). */
const MUSIC_START = 53.5;
const MUSIC_FADE_MS = 4200;
const MUSIC_VOLUME = 0.5;
const VIDEO_VOLUME = 0.22;

/** Cierres reales del Dow Jones durante el colapso de 2008. */
const VELAS = [
  { o: 11630, c: 11421 },
  { o: 11421, c: 10917 },
  { o: 10917, c: 11059 },
  { o: 11059, c: 10609 },
  { o: 10609, c: 11020 },
  { o: 11020, c: 10850 },
  { o: 10850, c: 11143 },
  { o: 11143, c: 10365 },
  { o: 10365, c: 10831 },
  { o: 10831, c: 9955 },
  { o: 9955, c: 8451 },
  { o: 8451, c: 8990 },
  { o: 8990, c: 8378 },
  { o: 8378, c: 7552 },
];

const FIRMAS = [
  { nombre: 'Oriana Bernal', cargo: 'Secretaria General', img: `${BASE}/firma-oriana.webp` },
  { nombre: 'Samuel Agreda', cargo: 'Secretario Académico', img: null },
];

// ---------------------------------------------------------------- utilidades

function useSha256Hex(value: string): string | null {
  const [hash, setHash] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        const bytes = new TextEncoder().encode(value.trim().toLowerCase());
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (alive) setHash(hex);
      } catch {
        if (alive) setHash('');
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [value]);
  return hash;
}

// ---------------------------------------------------------------- arranque

type Fase = 'apagado' | 'arranque' | 'programa' | 'caida' | 'suelo' | 'tv';

const TIEMPOS: ReadonlyArray<[Fase, number]> = [
  ['arranque', 500],
  ['programa', 1650],
  ['caida', 3150],
  ['suelo', 3700],
  ['tv', 4350],
];

function Vela({ v, i }: { v: { o: number; c: number }; i: number }) {
  const x = 8 + i * 13;
  const y = (n: number) => 88 - ((n - 7300) / 4400) * 72;
  const alto = Math.max(2.5, Math.abs(y(v.o) - y(v.c)));
  const arriba = Math.min(y(v.o), y(v.c));
  const sube = v.c >= v.o;
  const color = sube ? '#43a047' : '#e53935';
  return (
    <g opacity={0.95} style={{ color }}>
      <line x1={x + 2.5} x2={x + 2.5} y1={arriba - 3} y2={arriba + alto + 3} stroke={color} strokeWidth="0.8" opacity="0.7" />
      <rect x={x} y={arriba} width="5" height={alto} fill={color} rx="0.5" />
    </g>
  );
}

function Gate({ onDone, reducir }: { onDone: () => void; reducir: boolean }) {
  const [fase, setFase] = useState<Fase>(reducir ? 'tv' : 'apagado');
  const ids = useRef<number[]>([]);

  useEffect(() => {
    if (reducir) {
      const id = window.setTimeout(onDone, 120);
      return () => window.clearTimeout(id);
    }
    ids.current = TIEMPOS.map(([f, ms]) => window.setTimeout(() => setFase(f), ms));
    return () => ids.current.forEach((id) => window.clearTimeout(id));
  }, [onDone, reducir]);

  const saltar = () => {
    if (fase === 'tv') return;
    ids.current.forEach((id) => window.clearTimeout(id));
    setFase('tv');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black">
      <motion.div
        className="relative flex h-full w-full items-end justify-center"
        animate={fase === 'tv' ? { scaleY: [1, 0.012, 0.012], scaleX: [1, 1, 0.004], opacity: [1, 1, 0] } : {}}
        transition={{ duration: 0.62, times: [0, 0.58, 1], ease: 'easeIn' }}
        onAnimationComplete={() => {
          if (fase === 'tv') onDone();
        }}
        style={{ transformOrigin: 'center' }}
      >
        {/* luz de la habitación */}
        <motion.div
          className="pointer-events-none absolute inset-0"
          animate={{ opacity: fase === 'apagado' ? 0 : fase === 'suelo' ? 0.2 : 1 }}
          transition={{ duration: 0.6 }}
          style={{
            background:
              'radial-gradient(60% 34% at 50% 26%, rgba(70,90,140,.20), transparent 70%), radial-gradient(90% 60% at 50% 100%, rgba(20,26,40,.9), #000 72%)',
          }}
          aria-hidden
        />

        {/* laptop */}
        <motion.div
          className="relative mb-[9vh] w-[min(84vw,540px)]"
          animate={
            fase === 'suelo'
              ? { y: '72vh', rotate: 11, opacity: 0.7 }
              : fase === 'caida'
                ? { x: [0, -3, 3, -2, 2, 0] }
                : {}
          }
          transition={
            fase === 'suelo'
              ? { duration: 0.55, ease: [0.55, 0, 1, 1] }
              : { duration: 0.32, repeat: 0 }
          }
        >
          {/* tapa */}
          <div
            className="relative mx-auto aspect-[16/10] w-full rounded-t-[10px] border-x-[6px] border-t-[6px] border-[#22262f] bg-[#05070b] shadow-[0_30px_80px_rgba(0,0,0,.9)]"
          >
            <div className="absolute inset-0 overflow-hidden rounded-t-[4px]">
              {/* encendido */}
              <motion.div
                className="absolute inset-0 bg-white"
                animate={{ opacity: fase === 'apagado' ? 0 : fase === 'arranque' ? [0, 0.9, 0] : 0 }}
                transition={{ duration: 0.55, times: [0, 0.18, 1] }}
                aria-hidden
              />

              {/* arranque del sistema */}
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center gap-2.5"
                animate={{ opacity: fase === 'arranque' ? 1 : 0 }}
                transition={{ duration: 0.2 }}
                aria-hidden
              >
                <p className="text-[5.5px] tracking-[0.42em] text-white/45 sm:text-[7px]">PAVIMUN OS</p>
                <div className="h-[2px] w-[40%] bg-white/10">
                  <motion.div
                    className="h-full bg-[#EFDB28]"
                    initial={{ width: 0 }}
                    animate={{ width: fase === 'arranque' ? '100%' : 0 }}
                    transition={{ duration: 1.05, ease: 'linear' }}
                  />
                </div>
              </motion.div>

              <motion.div
                className="absolute inset-0"
                animate={{ opacity: fase === 'apagado' || fase === 'arranque' ? 0 : 1 }}
                transition={{ duration: 0.25 }}
                aria-hidden
              >
                {/* barra del sistema */}
                <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0a0e15] px-2 py-[5px]">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
                    <span className="ml-1.5 text-[5px] font-medium tracking-[0.14em] text-white/35 sm:text-[6px]">
                      BIS TERMINAL
                    </span>
                  </div>
                  <span className="text-[5px] tabular-nums tracking-[0.12em] text-white/30 sm:text-[6px]">15:28:04</span>
                </div>

                {/* programa de trading */}
                <div className="flex h-[calc(100%-18px)]">
                  <div className="relative flex-1 overflow-hidden">
                    <svg viewBox="0 0 200 100" className="h-full w-full" preserveAspectRatio="none" aria-hidden>
                      <defs>
                        <linearGradient id="gateArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#43a047" stopOpacity="0.22" />
                          <stop offset="100%" stopColor="#43a047" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[24, 44, 64].map((y) => (
                        <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="rgba(255,255,255,.05)" strokeWidth="0.5" />
                      ))}
                      {VELAS.map((v, i) => (
                        <Vela key={i} v={v} i={i} />
                      ))}
                    </svg>
                    <motion.div
                      className="absolute inset-x-0 top-0 h-full"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: fase === 'caida' || fase === 'suelo' ? 0.18 : 0 }}
                      transition={{ duration: 0.3 }}
                      style={{ background: 'linear-gradient(180deg, transparent, rgba(229,57,53,.85))' }}
                      aria-hidden
                    />
                    <div className="absolute left-2 top-1.5 text-[5px] tracking-[0.18em] text-white/35 sm:text-[6px]">
                      DJIA · 1D
                    </div>
                    <motion.div
                      className="absolute right-2 top-1.5 text-right"
                      animate={{ opacity: fase === 'caida' || fase === 'suelo' ? 1 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="text-[9px] font-bold tabular-nums text-[#ff6b6b] sm:text-[11px]">7.552</p>
                      <p className="text-[5px] tabular-nums tracking-[0.1em] text-[#ff6b6b]/80 sm:text-[6px]">−33,8%</p>
                    </motion.div>
                  </div>

                  <div className="hidden w-[42px] shrink-0 flex-col gap-[3px] border-l border-white/[0.06] bg-[#080b11] px-1.5 py-2 sm:flex">
                    {[
                      ['DJIA', '7.552', false],
                      ['VIX', '80,86', true],
                      ['LEH', '0,00', false],
                      ['AIG', '1,35', false],
                      ['TED', '4,58', true],
                    ].map(([k, v, up]) => (
                      <div key={k as string} className="flex items-center justify-between gap-1">
                        <span className="text-[5px] tracking-[0.1em] text-white/30">{k as string}</span>
                        <span className={`text-[5px] tabular-nums ${up ? 'text-[#43a047]' : 'text-white/55'}`}>
                          {v as string}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ticker inferior */}
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 overflow-hidden border-t border-white/[0.06] bg-[#070a10] px-2 py-[3px]">
                  {['DJIA −33,8%', 'LEHMAN QUIEBRA', 'AIG −60,8%', 'BEAR STEARNS −99%', 'VIX 80,86'].map((t) => (
                    <span key={t} className="whitespace-nowrap text-[4.5px] tracking-[0.14em] text-[#ff6b6b]/70 sm:text-[5.5px]">
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>

          {/* base */}
          <div className="relative mx-auto h-[9px] w-[112%] max-w-none -translate-x-[5.4%] rounded-b-[6px] bg-gradient-to-b from-[#2c313b] to-[#151920]">
            <div className="absolute left-1/2 top-1 h-[2px] w-[16%] -translate-x-1/2 rounded-full bg-black/60" />
          </div>

          {/* polvo al caer */}
          <motion.div
            className="pointer-events-none absolute -bottom-6 left-1/2 h-24 w-[120%] -translate-x-1/2"
            animate={{ opacity: fase === 'suelo' ? [0, 0.5, 0] : 0 }}
            transition={{ duration: 0.9 }}
            style={{ background: 'radial-gradient(closest-side, rgba(160,170,190,.20), transparent)' }}
            aria-hidden
          />
        </motion.div>

        {/* línea del CRT */}
        <motion.div
          className="pointer-events-none absolute left-0 top-1/2 h-[2px] w-full bg-white"
          animate={fase === 'tv' ? { opacity: [0, 1, 0.9, 0], scaleX: [1, 1, 0.004, 0.001] } : { opacity: 0 }}
          transition={{ duration: 0.62, times: [0, 0.3, 0.72, 1], ease: 'easeIn' }}
          aria-hidden
        />

        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white blur-[2px]"
          animate={fase === 'tv' ? { opacity: [0, 0, 1, 0], scale: [0.2, 0.2, 1.4, 0.1] } : { opacity: 0 }}
          transition={{ duration: 0.62, times: [0, 0.6, 0.78, 1] }}
          aria-hidden
        />
      </motion.div>

      <button
        type="button"
        onClick={saltar}
        className="absolute inset-0 z-10 cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EFDB28]"
        aria-label="Saltar la animación de entrada"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-between px-5 text-[8px] tracking-[0.28em] text-white/25">
        <span>PAVIMUN · II EDICIÓN</span>
        <span className="text-white/45">{fase === 'tv' ? 'ENTRANDO' : 'SALTAR ›'}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- carta

const Carta = ({
  data,
  onPrint,
  onDecidir,
}: {
  data: Invitacion;
  onPrint: () => void;
  onDecidir: () => void;
}) => {
  const parrafos = [
    'Es un placer saludarle, en nombre de todo el equipo que conforma la dirección de PAVIMUN, para invitarle formalmente a formar parte de nuestra Mesa Directiva en esta segunda edición.',
    'El éxito de una simulación diplomática depende, sobre todo, de quién está al frente guiando las discusiones. No basta con conocer el reglamento: hace falta criterio, imparcialidad y buen manejo de grupo. Por eso pensamos en usted. Su perfil encaja con el lugar que queremos darle en la mesa de esta edición.',
    'En esta edición, el comité BIS reconstruye la crisis financiera de 2008: quiebras que arrastraron mercados enteros, rescates decididos contra reloj y un tablero donde cada movimiento mueve millones. Su presencia será determinante para que los delegados negocien con altura y distingan entre el pánico y la estrategia.',
    'Le agradecemos el tiempo que nos ha dedicado y su disposición para acompañar el crecimiento de nuestra comunidad académica. Quedamos atentos a su respuesta, y ojalá podamos contar con usted.',
  ];

  return (
    <div>
      <article className="print-letter inv-paper relative overflow-hidden px-5 py-8 text-[#141c2e] shadow-[0_40px_100px_-30px_rgba(11,18,32,.45)] sm:px-14 sm:py-14">
        <div className="relative flex items-start justify-between gap-4 border-b border-[#141c2e]/15 pb-5">
          <div className="flex items-center gap-3">
            <img src={`${BASE}/logo-pavimun.webp`} alt="PAVIMUN" className="h-9 w-auto sm:h-11" />
            <div className="leading-tight">
              <p className="text-[10px] font-black tracking-[0.3em] sm:text-[11px]">PAVIMUN</p>
              <p className="text-[7px] tracking-[0.18em] text-[#141c2e]/55 sm:text-[8px]">
                MODELO DE NACIONES UNIDAS
              </p>
            </div>
          </div>
          <div className="text-right text-[7.5px] leading-relaxed tracking-[0.14em] text-[#141c2e]/55 sm:text-[9px]">
            <p className="font-bold text-[#141c2e]/75">CARTA N.º 014</p>
            <p>II EDICIÓN · COMITÉ {data.comiteCodigo}</p>
            <p className="text-[#8a1c1c]/75">CONFIDENCIAL</p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-col gap-3 text-[11px] leading-relaxed sm:flex-row sm:items-start sm:justify-between sm:text-xs">
          <div>
            <p className="font-bold">{data.nombre}</p>
            <p>{data.cargo}</p>
            <p className="text-[#141c2e]/70">{data.comite}</p>
            <p className="mt-2 tracking-[0.05em]">{data.evento}, presente.</p>
          </div>
          <p className="shrink-0 tracking-[0.08em] text-[#141c2e]/60 sm:text-right">
            {data.ciudad}, {data.fecha}
          </p>
        </div>

        <div className="relative mt-7">
          <p className="text-[8px] font-bold tracking-[0.3em] text-[#141c2e]/45">ASUNTO</p>
          <h3 className="mt-1 text-[12px] font-bold tracking-[0.06em] sm:text-[13px]">
            INVITACIÓN A FORMAR PARTE DE LA MESA DIRECTIVA
          </h3>
        </div>

        <p className="relative mt-6 text-[14px] sm:text-base" style={{ fontFamily: "'Spectral', serif" }}>
          Estimado Santiago:
        </p>

        <div
          className="relative mt-3 space-y-4 text-justify text-[13px] leading-[1.85] sm:text-[14px]"
          style={{ fontFamily: "'Spectral', serif" }}
        >
          {parrafos.map((t, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              {t}
            </motion.p>
          ))}
        </div>

        <p className="relative mt-7 text-[13px] sm:text-[14px]" style={{ fontFamily: "'Spectral', serif" }}>
          Cordialmente,
        </p>

        <div className="relative mt-4 grid gap-7 sm:grid-cols-2 sm:gap-12">
          {FIRMAS.map((f) => (
            <div key={f.nombre}>
              <div className="flex h-14 items-end sm:h-16">
                {f.img ? (
                  <img
                    src={f.img}
                    alt={`Firma de ${f.nombre}`}
                    loading="lazy"
                    className="h-12 w-auto object-contain object-left sm:h-14"
                  />
                ) : (
                  <span
                    className="origin-left text-[25px] italic leading-none text-[#141c2e]/80 sm:text-[30px]"
                    style={{ fontFamily: "'Spectral', serif", transform: 'rotate(-2deg)' }}
                  >
                    {f.nombre}
                  </span>
                )}
              </div>
              <div className="mt-2 border-t border-[#141c2e]/35 pt-2">
                <p className="text-[10.5px] font-bold tracking-wide sm:text-[11px]">{f.nombre}</p>
                <p className="text-[8px] tracking-[0.12em] text-[#141c2e]/55 sm:text-[9px]">
                  {f.cargo} · PAVIMUN
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-9 flex flex-wrap items-center justify-between gap-2 border-t border-[#141c2e]/15 pt-3 text-[8px] tracking-[0.16em] text-[#141c2e]/50">
          <span>{data.comite}</span>
          <span>PAVIMUN II Edición · {data.ciudad}</span>
        </div>
      </article>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onDecidir}
          className="group inline-flex flex-1 items-center justify-between gap-3 bg-[#1a237e] px-5 py-4 text-left text-white transition-[transform,background-color] duration-200 hover:bg-[#151c63] active:scale-[.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a237e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f2eee4]"
        >
          <span>
            <span className="block text-[8px] font-bold tracking-[0.3em] text-white/60">RESPONDER</span>
            <span className="mt-0.5 block text-[12px] font-black tracking-[0.14em]">ACEPTAR LA INVITACIÓN</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center justify-center gap-2 border border-[#141c2e]/25 px-5 py-4 text-[10px] font-bold tracking-[0.18em] text-[#141c2e]/70 transition-colors duration-200 hover:border-[#141c2e]/60 hover:text-[#141c2e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a237e]"
        >
          <Printer className="h-4 w-4" aria-hidden />
          GUARDAR PDF
        </button>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- decisión

function Decision({ data, onPrint }: { data: Invitacion; onPrint: () => void }) {
  const [abierto, setAbierto] = useState<'aceptar' | 'info' | null>(null);

  const opciones = [
    {
      id: 'aceptar' as const,
      titulo: 'Acepto el cargo',
      detalle: 'Confirmo mi participación en la mesa directiva del BIS.',
      url: `https://wa.me/${data.rsvp[0]}?text=${encodeURIComponent(data.mensajeAceptar)}`,
      icono: <Check className="h-5 w-5" aria-hidden />,
      canal: '+58 412-150 4444',
    },
    {
      id: 'info' as const,
      titulo: 'Quiero hablarlo antes',
      detalle: 'Prefiero resolver un par de cosas con el equipo.',
      url: `https://wa.me/${data.rsvp[1]}?text=${encodeURIComponent(data.mensajeInfo)}`,
      icono: <MessageCircle className="h-5 w-5" aria-hidden />,
      canal: '+58 412-293 7583',
    },
  ];

  return (
    <section className="relative bg-[#0b1220] px-5 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-2xl">
        <p className="text-[9px] tracking-[0.38em] text-[#EFDB28]">RESPUESTA</p>
        <h2 className="mt-3 text-[clamp(1.9rem,7vw,3rem)] font-black leading-[1.02] tracking-tight">
          ¿Acepta el asiento?
        </h2>
        <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/55">
          La respuesta se envía por WhatsApp, con el mensaje ya redactado. Solo hay que darle enviar.
        </p>

        <div className="mt-8 space-y-2.5">
          {opciones.map((o) => (
            <a
              key={o.id}
              href={o.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setAbierto(o.id)}
              className="group flex items-center gap-4 border border-white/12 bg-white/[0.03] px-4 py-4 transition-colors duration-200 hover:border-[#EFDB28]/50 hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] sm:px-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 text-[#EFDB28]">
                {o.icono}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold tracking-tight text-white">{o.titulo}</span>
                <span className="mt-0.5 block text-[10.5px] leading-relaxed text-white/40">{o.detalle}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-white/25 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#EFDB28]" aria-hidden />
            </a>
          ))}
        </div>

        <p
          className={`mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-white/35 transition-opacity duration-300 ${
            abierto ? 'opacity-100' : 'opacity-0'
          }`}
          aria-live="polite"
        >
          <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          {abierto
            ? 'Se abrió WhatsApp con el mensaje escrito. Si no abrió, escríbanos al ' +
              opciones.find((o) => o.id === abierto)?.canal +
              '.'
            : ''}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[9px] tracking-[0.16em] text-white/30">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden />
            GUARDAR LA CARTA
          </button>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3" aria-hidden />
            ENLACE PRIVADO
          </span>
          <Link to="/" className="ml-auto inline-flex items-center gap-1 text-white/45 transition-colors hover:text-white">
            PAVIMUN
            <ChevronRight className="h-3 w-3" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- pantalla

export default function CartaInvitacion() {
  const { token = '' } = useParams();
  const reducir = useReducedMotion() ?? false;
  const hash = useSha256Hex(token);
  const data = hash ? INVITACIONES_POR_HASH[hash] : undefined;

  const [abierta, setAbierta] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [videoSound, setVideoSound] = useState(true);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRef = useRef<number | null>(null);
  const audioIniciado = useRef(false);

  const fadeTo = useCallback((el: HTMLAudioElement, target: number, ms: number) => {
    if (fadeRef.current !== null) window.clearInterval(fadeRef.current);
    const steps = Math.max(1, Math.round(ms / 60));
    const delta = (target - el.volume) / steps;
    let step = 0;
    fadeRef.current = window.setInterval(() => {
      step += 1;
      el.volume = Math.min(1, Math.max(0, el.volume + delta));
      if (step >= steps) {
        el.volume = target;
        if (fadeRef.current !== null) window.clearInterval(fadeRef.current);
        fadeRef.current = null;
      }
    }, 60);
  }, []);

  // Privacidad y tipografía.
  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate';
    document.head.appendChild(robots);

    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,400;0,500;1,400&display=swap';
    document.head.appendChild(fonts);

    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    document.title = 'Invitación privada · PAVIMUN';
    document.documentElement.lang = 'es';

    return () => {
      robots.remove();
      fonts.remove();
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
    };
  }, []);

  // Bloqueo del scroll mientras corre la animación de arranque.
  useEffect(() => {
    document.body.style.overflow = abierta ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [abierta]);

  const iniciarAudio = useCallback(async () => {
    if (audioIniciado.current) return;
    audioIniciado.current = true;

    const video = videoRef.current;
    if (video) {
      video.volume = VIDEO_VOLUME;
      video.muted = false;
      try {
        await video.play();
        setVideoSound(true);
      } catch {
        video.muted = true;
        setVideoSound(false);
        void video.play().catch(() => undefined);
      }
    }

    const audio = audioRef.current;
    if (audio) {
      try {
        audio.volume = 0;
        audio.currentTime = MUSIC_START;
        await audio.play();
        fadeTo(audio, MUSIC_VOLUME, MUSIC_FADE_MS);
        setMusicOn(true);
      } catch {
        audioIniciado.current = false;
        setMusicOn(false);
      }
    }
  }, [fadeTo]);

  // El navegador exige un gesto para sonar: el primero que llegue, suena.
  useEffect(() => {
    const gesto = () => {
      void iniciarAudio();
    };
    const opts = { once: true, passive: true } as const;
    window.addEventListener('pointerdown', gesto, opts);
    window.addEventListener('keydown', gesto, opts);
    window.addEventListener('wheel', gesto, opts);
    window.addEventListener('touchstart', gesto, opts);
    return () => {
      window.removeEventListener('pointerdown', gesto);
      window.removeEventListener('keydown', gesto);
      window.removeEventListener('wheel', gesto);
      window.removeEventListener('touchstart', gesto);
    };
  }, [iniciarAudio]);

  const abrir = useCallback(() => {
    setAbierta(true);
    void iniciarAudio();
  }, [iniciarAudio]);

  const alternarMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio
        .play()
        .then(() => {
          audioIniciado.current = true;
          audio.volume = 0;
          fadeTo(audio, MUSIC_VOLUME, 900);
          setMusicOn(true);
        })
        .catch(() => setMusicOn(false));
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }, [fadeTo]);

  const alternarVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setVideoSound(!video.muted);
  }, []);

  const imprimir = useCallback(() => {
    document.body.classList.add('printing-letter');
    const limpiar = () => {
      document.body.classList.remove('printing-letter');
      window.removeEventListener('afterprint', limpiar);
    };
    window.addEventListener('afterprint', limpiar);
    window.print();
  }, []);

  const irADecision = useCallback(() => {
    document.getElementById('decision')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(
    () => () => {
      if (fadeRef.current !== null) window.clearInterval(fadeRef.current);
    },
    [],
  );

  if (hash === null) {
    return <div className="min-h-[100dvh] bg-[#05070b]" aria-busy="true" />;
  }

  if (!data) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0b1220] px-6 text-center text-white">
        <div>
          <p className="text-[9px] tracking-[0.4em] text-[#ff6b6b]">ACCESO RESTRINGIDO</p>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">ESTA INVITACIÓN NO EXISTE</h1>
          <p className="mt-3 text-xs text-white/45">El enlace no corresponde a una carta activa.</p>
        </div>
      </div>
    );
  }

  const nombre = data.nombre;
  const primerNombre = nombre.split(' ')[0];

  return (
    <div className="inv-root relative min-h-[100dvh] overflow-x-hidden bg-[#0b1220] text-white">
      <style>{CSS}</style>

      <video
        ref={videoRef}
        className="fixed inset-0 z-0 h-full w-full object-cover opacity-[0.16]"
        src={`${BASE}/crash-2008.mp4`}
        poster={`${BASE}/archivo-1.jpg`}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden
      />
      <div className="inv-grano pointer-events-none fixed inset-0 z-[1] opacity-30" aria-hidden />

      <audio
        ref={audioRef}
        src={`${BASE}/starboy.mp3`}
        preload="none"
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration && a.currentTime > a.duration - 0.7) a.currentTime = MUSIC_START;
        }}
      />

      <AnimatePresence>{!abierta && <Gate onDone={abrir} reducir={reducir} />}</AnimatePresence>

      {abierta && (
        <>
          <motion.header
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="fixed inset-x-0 top-0 z-40"
          >
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <img src={`${BASE}/logo-amarillo.webp`} alt="PAVIMUN" className="h-6 w-auto" />
                <span className="text-[7.5px] tracking-[0.3em] text-white/40">II EDICIÓN</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={alternarMusica}
                  aria-pressed={musicOn}
                  aria-label={musicOn ? 'Silenciar la música' : 'Activar la música'}
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-black/40 text-white/65 backdrop-blur transition-colors hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
                >
                  {musicOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
                </button>
                <button
                  type="button"
                  onClick={alternarVideo}
                  aria-pressed={videoSound}
                  aria-label={videoSound ? 'Silenciar el video' : 'Activar el sonido del video'}
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/15 bg-black/40 text-white/65 backdrop-blur transition-colors hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
                >
                  {videoSound ? <Video className="h-4 w-4" aria-hidden /> : <VideoOff className="h-4 w-4" aria-hidden />}
                </button>
              </div>
            </div>
          </motion.header>

          <main>
            {/* portada */}
            <section className="relative z-[2] flex min-h-[100svh] flex-col justify-between px-5 pb-10 pt-24 sm:px-8">
              <div className="mx-auto w-full max-w-3xl">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className="flex items-center gap-2 text-[9px] tracking-[0.36em] text-[#EFDB28]"
                >
                  <Lock className="h-3 w-3" aria-hidden />
                  INVITACIÓN PRIVADA
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 text-[clamp(2.9rem,12vw,6.5rem)] font-black leading-[0.92] tracking-[-0.045em]"
                >
                  {primerNombre}{' '}
                  <br />
                  <span className="text-white/55">{nombre.slice(primerNombre.length).trim()}</span>
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.55 }}
                  className="mt-8 max-w-md border-l border-[#EFDB28]/50 pl-4"
                >
                  <p className="text-[13px] font-bold tracking-[0.02em] text-white sm:text-[15px]">
                    {data.cargo} · Comité {data.comiteCodigo}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/50 sm:text-[12px]">{data.comite}</p>
                  <p className="mt-3 text-[9.5px] tracking-[0.16em] text-white/35">
                    {data.ciudad} · {data.fecha}
                  </p>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="mx-auto flex w-full max-w-3xl items-end justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('apertura')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="group inline-flex items-center gap-2 text-[9px] font-bold tracking-[0.28em] text-white/45 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
                >
                  LEER LA CARTA
                  <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
                </button>
                <p className="text-right text-[8px] leading-relaxed tracking-[0.2em] text-white/25">
                  PAVIMUN II EDICIÓN
                  <br />
                  COLEGIO PABLO VI
                </p>
              </motion.div>
            </section>

            {/* apertura: dos frases de la carta */}
            <section id="apertura" className="relative z-[2] px-5 py-24 sm:px-8 sm:py-32">
              <div className="mx-auto max-w-3xl">
                <p className="text-[9px] tracking-[0.36em] text-white/30">DE LA CARTA</p>

                <motion.blockquote
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 text-[clamp(1.5rem,5.6vw,2.6rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-white"
                >
                  «No basta con conocer el reglamento: hace falta criterio, imparcialidad y buen manejo de
                  grupo.»
                </motion.blockquote>

                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                  className="mt-10 text-[clamp(1.7rem,6.4vw,3.1rem)] font-black leading-[1.05] tracking-[-0.03em] text-[#EFDB28]"
                >
                  Por eso pensamos
                  <br />
                  en usted.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="mt-10 h-px w-24 bg-white/15"
                />

                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="mt-6 max-w-md text-[12px] leading-relaxed text-white/40"
                >
                  {nombre}, esta carta está dirigida a usted y a nadie más. Abajo está completa, con su
                  nombre y su asiento.
                </motion.p>
              </div>
            </section>

            {/* la carta */}
            <section className="relative z-[2] bg-[#f2eee4] px-3 py-16 sm:px-8 sm:py-24">
              <div className="mx-auto max-w-3xl">
                <p className="mb-4 px-2 text-[9px] tracking-[0.32em] text-[#141c2e]/45">DOCUMENTO</p>
                <Carta data={data} onPrint={imprimir} onDecidir={irADecision} />
              </div>
            </section>

            <div id="decision">
              <Decision data={data} onPrint={imprimir} />
            </div>
          </main>

          <footer className="relative z-[2] bg-[#080d16] px-5 py-8 text-center">
            <p className="text-[8px] tracking-[0.26em] text-white/25">
              PAVIMUN II EDICIÓN · CARTA PERSONAL E INTRANSFERIBLE
            </p>
          </footer>
        </>
      )}
    </div>
  );
}

const CSS = `
  .inv-root { --navy:#1a237e; --gold:#EFDB28; }
  .inv-grano {
    background-image: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1px);
    background-size: 3px 3px;
  }
  .inv-paper {
    background:
      radial-gradient(120% 90% at 100% 0%, rgba(239,219,40,.10), transparent 55%),
      linear-gradient(178deg, #fcf9f0 0%, #f6f1e4 62%, #efe8d6 100%);
  }
  .inv-paper::after {
    content:''; position:absolute; inset:0; pointer-events:none; opacity:.32;
    background-image:
      radial-gradient(rgba(20,28,48,.08) 1px, transparent 1px),
      radial-gradient(rgba(20,28,48,.045) 1px, transparent 1px);
    background-size: 4px 4px, 7px 5px;
    background-position: 0 0, 2px 3px;
    mix-blend-mode: multiply;
  }
  @media (prefers-reduced-motion: reduce) {
    .inv-root * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
  }
  @media print {
    @page { margin: 14mm; }
    body.printing-letter { background:#fff !important; }
    body.printing-letter * { visibility: hidden; }
    body.printing-letter .print-letter,
    body.printing-letter .print-letter * { visibility: visible; }
    body.printing-letter .print-letter {
      position:absolute; left:0; top:0; width:100%;
      box-shadow:none !important; border-radius:0 !important;
    }
  }
`;
