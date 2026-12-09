import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowDown,
  Check,
  ChevronRight,
  FileText,
  MessageCircle,
  Music2,
  Pause,
  Printer,
  TrendingDown,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { INVITACIONES_POR_HASH, type Invitacion } from '../data/invitaciones';

const BASE = '/invitaciones/bis';
/** Segundo en el que entra la música: ~3 s antes del primer coro (56,8 s). */
const MUSIC_START = 53.5;
const MUSIC_FADE_MS = 4200;
const MUSIC_VOLUME = 0.5;
const VIDEO_VOLUME = 0.22;

const TICKER: ReadonlyArray<{ sym: string; val: string; change: string; up: boolean }> = [
  { sym: 'DJIA', val: '10.365', change: '-7,7%', up: false },
  { sym: 'LEHMAN', val: '0,21', change: '-93%', up: false },
  { sym: 'AIG', val: '2,05', change: '-60%', up: false },
  { sym: 'BEAR STEARNS', val: '2,00', change: '-99%', up: false },
  { sym: 'MERRILL LYNCH', val: 'VENDIDO', change: '-', up: false },
  { sym: 'VIX', val: '80,06', change: '+115%', up: true },
  { sym: 'TED SPREAD', val: '4,58%', change: '+458 pb', up: true },
  { sym: 'FANNIE / FREDDIE', val: 'RESCATE', change: '-', up: false },
];

const DOW = [
  { d: '12 SEP', v: 11421 },
  { d: '15 SEP', v: 10917 },
  { d: '17 SEP', v: 10609 },
  { d: '26 SEP', v: 11143 },
  { d: '29 SEP', v: 10365 },
  { d: '06 OCT', v: 9955 },
  { d: '10 OCT', v: 8451 },
  { d: '24 OCT', v: 8378 },
  { d: '20 NOV', v: 7552 },
];

const FOTOS = [
  { src: `${BASE}/archivo-1.jpg`, alt: 'Archivo fotográfico de la crisis financiera de 2008', caption: 'Septiembre de 2008 · Wall Street' },
  { src: `${BASE}/archivo-2.jpg`, alt: 'Archivo fotográfico de la caída de los mercados en 2008', caption: 'El pánico del parqué' },
  { src: `${BASE}/archivo-3.jpg`, alt: 'Archivo fotográfico de la quiebra de Lehman Brothers', caption: 'Cuando el mercado dejó de creer' },
];

const PAGE_CSS = `
  .inv-ticker-track { animation: inv-ticker 46s linear infinite; }
  .inv-ticker:hover .inv-ticker-track { animation-play-state: paused; }
  @keyframes inv-ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .inv-paper {
    background:
      radial-gradient(circle at 18% 12%, rgba(239,219,40,.16), transparent 42%),
      linear-gradient(180deg, #f7f3e7 0%, #efe9d8 100%);
  }
  .inv-grain {
    background-image:
      radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px),
      radial-gradient(rgba(255,255,255,.05) 1px, transparent 1px);
    background-size: 26px 26px, 13px 13px;
    background-position: 0 0, 7px 9px;
  }
  @media (prefers-reduced-motion: reduce) {
    .inv-ticker-track { animation: none; }
  }
  @media print {
    @page { margin: 16mm; }
    body.printing-letter { background: #fff !important; }
    body.printing-letter * { visibility: hidden; }
    body.printing-letter .print-letter,
    body.printing-letter .print-letter * { visibility: visible; }
    body.printing-letter .print-letter {
      position: absolute; left: 0; top: 0; width: 100%;
      box-shadow: none !important; border-radius: 0 !important;
    }
  }
`;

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

function Gate({ progress, onOpen }: { progress: number; onOpen: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#EFDB28] px-6 text-[#101a3a]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.13]"
        style={{ backgroundImage: 'radial-gradient(#101a3a 1px, transparent 1px)', backgroundSize: '22px 22px' }}
      />
      <motion.img
        src={`${BASE}/logo-pavimun.webp`}
        alt="PAVIMUN"
        className="relative w-[min(64vw,340px)] select-none drop-shadow-[0_18px_30px_rgba(16,26,58,.18)]"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        draggable={false}
      />
      <p className="relative mt-8 text-center text-[10px] tracking-[0.5em] uppercase sm:text-xs">
        Carta confidencial · II Edición
      </p>
      <h1 className="relative mt-3 text-center text-2xl font-black leading-tight tracking-tight sm:text-4xl">
        MERCADO CERRADO.
        <br />
        INVITACIÓN EN CURSO.
      </h1>

      <div className="relative mt-9 w-[min(82vw,320px)]">
        <div className="h-1 w-full bg-[#101a3a]/20">
          <div className="h-full bg-[#101a3a] transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-[9px] tracking-[0.28em] uppercase sm:text-[10px]">
          <span>cargando mercado</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="group relative mt-8 inline-flex items-center gap-3 bg-[#101a3a] px-8 py-4 text-xs font-bold tracking-[0.28em] text-[#EFDB28] shadow-[0_16px_40px_rgba(16,26,58,.35)] transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#101a3a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EFDB28] sm:text-sm"
      >
        ABRIR CARTA
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </button>
      <p className="relative mt-4 text-[9px] tracking-[0.24em] uppercase opacity-70 sm:text-[10px]">
        Se recomienda audio · usa audífonos
      </p>
    </div>
  );
}

function Ticker() {
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center">
      {TICKER.map((t) => (
        <span key={`${key}-${t.sym}`} className="flex items-center gap-2 px-4 text-[10px] tracking-widest sm:text-xs">
          <span className="text-white/50">{t.sym}</span>
          <span className="text-white">{t.val}</span>
          <span className={t.up ? 'text-emerald-400' : 'text-red-400'}>{t.change}</span>
          <span className="ml-2 text-white/15">/</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="inv-ticker relative overflow-hidden border-y border-white/10 bg-black/60 py-2 backdrop-blur">
      <div className="inv-ticker-track flex w-max">
        {row('a')}
        {row('b')}
      </div>
    </div>
  );
}

function CrashChart({ reduced }: { reduced: boolean }) {
  const [active, setActive] = useState(DOW.length - 1);
  const W = 720;
  const H = 300;
  const PL = 52;
  const PR = 18;
  const PT = 22;
  const PB = 46;
  const min = 7200;
  const max = 11800;
  const x = (i: number) => PL + (i * (W - PL - PR)) / (DOW.length - 1);
  const y = (v: number) => PT + ((max - v) / (max - min)) * (H - PT - PB);
  const line = DOW.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(DOW.length - 1).toFixed(1)},${H - PB} L${PL},${H - PB} Z`;
  const point = DOW[active];
  const change = (point.v / DOW[0].v - 1) * 100;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] tracking-[0.4em] text-[#EFDB28]">DOW JONES INDUSTRIAL</p>
          <p className="mt-1 text-xs text-white/50">Septiembre — noviembre de 2008</p>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tabular-nums text-white sm:text-3xl">
            {point.v.toLocaleString('es-VE')}
          </span>
          <span className="flex items-center gap-1 text-sm font-bold text-red-400">
            <TrendingDown className="h-4 w-4" aria-hidden />
            {change.toFixed(1)}%
          </span>
          <span className="ml-1 text-[10px] tracking-widest text-white/40">{point.d}</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Caída del Dow Jones entre septiembre y noviembre de 2008, de 11.421 a 7.552 puntos">
        <defs>
          <linearGradient id="crashFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFDB28" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#EFDB28" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[8000, 9000, 10000, 11000].map((v) => (
          <g key={v}>
            <line x1={PL} x2={W - PR} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.08)" strokeWidth="1" />
            <text x={PL - 8} y={y(v) + 3} textAnchor="end" fontSize="9" fill="rgba(255,255,255,.32)">
              {v / 1000}k
            </text>
          </g>
        ))}

        <path d={area} fill="url(#crashFill)" />
        <motion.path
          d={line}
          fill="none"
          stroke="#EFDB28"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          whileInView={reduced ? undefined : { pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.7, ease: 'easeOut' }}
        />

        {DOW.map((p, i) => (
          <g key={p.d}>
            <circle
              cx={x(i)}
              cy={y(p.v)}
              r={active === i ? 6 : 3.5}
              fill={active === i ? '#EFDB28' : '#0b1220'}
              stroke="#EFDB28"
              strokeWidth="2"
            />
            <circle
              cx={x(i)}
              cy={y(p.v)}
              r="14"
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <title>{`${p.d}: ${p.v.toLocaleString('es-VE')} puntos`}</title>
            </circle>
            <text x={x(i)} y={H - 16} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,.4)">
              {p.d}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[10px] tracking-widest text-white/40">
        <span><span className="text-[#EFDB28]">15 SEP</span> quiebra Lehman Brothers</span>
        <span><span className="text-[#EFDB28]">29 SEP</span> el Congreso rechaza el rescate</span>
        <span><span className="text-[#EFDB28]">10 OCT</span> pánico global</span>
      </div>
    </div>
  );
}

function Letter({ data, onPrint }: { data: Invitacion; onPrint: () => void }) {
  const paragraphs = [
    'Es un placer saludarle con el mayor de los entusiasmos en nombre de todo el equipo que conforma la dirección de nuestro Modelo de Naciones Unidas. Por este medio, deseamos hacerle una invitación formal y muy especial para que tome un rol protagónico en nuestro equipo, formando parte oficialmente de nuestros miembros de la Mesa Directiva.',
    'Sabemos bien que el éxito de una simulación diplomática depende, sobre todo, de quién esté al frente guiando las discusiones. No basta con conocer el reglamento; hace falta criterio, imparcialidad y buen manejo de grupo. Por eso pensamos en usted: su perfil encaja justo con lo que buscamos para coordinar las sesiones, orientar a los delegados y mantener un ambiente analítico, dinámico y de respeto durante todo el evento. Confiamos en que su experiencia moderando debates será clave para que las negociaciones avancen a buen ritmo y terminen en resoluciones verdaderamente sólidas frente a los temas tan exigentes que vamos a tratar.',
    'En esta segunda edición, el comité BIS reconstruye la crisis financiera de 2008: quiebras que arrastraron mercados enteros, rescates decididos contra reloj y un tablero donde cada movimiento mueve millones. Su liderazgo será determinante para que los delegados negocien con altura, sostengan la presión y distingan entre el pánico y la estrategia.',
    'Le agradecemos mucho el tiempo que nos ha dedicado y su buena disposición para apoyar siempre el crecimiento de nuestra comunidad académica. Quedamos muy atentos a su respuesta y ojalá podamos contar con usted. Le enviamos un cordial saludo.',
  ];

  return (
    <div className="print-letter inv-paper relative overflow-hidden rounded-sm px-6 py-9 text-[#1c2233] shadow-[0_40px_120px_rgba(0,0,0,.55)] sm:px-12 sm:py-12">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05]" aria-hidden>
        <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 27px, #1c2233 28px)' }} />
      </div>
      <div className="pointer-events-none absolute -right-10 top-40 hidden rotate-[-18deg] select-none text-[110px] font-black tracking-tighter text-[#1c2233]/[0.045] sm:block" aria-hidden>
        BIS
        <br />
        2008
      </div>

      <div className="relative flex flex-col gap-5 border-b border-[#1c2233]/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img src={`${BASE}/logo-pavimun.webp`} alt="PAVIMUN" className="h-10 w-auto" />
          <div className="leading-tight">
            <p className="text-[10px] font-bold tracking-[0.28em]">PAVIMUN</p>
            <p className="text-[8px] tracking-[0.2em] text-[#1c2233]/60">MODELO DE NACIONES UNIDAS</p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[9px] font-bold tracking-[0.24em]">II EDICIÓN · COMITÉ {data.comiteCodigo}</p>
          <p className="text-[9px] tracking-[0.16em] text-[#1c2233]/55">Colegio Pablo VI · Barquisimeto</p>
        </div>
      </div>

      <div className="relative mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="text-[11px] leading-relaxed sm:text-xs">
          <p className="font-bold">{data.nombre}</p>
          <p>{data.cargo}</p>
          <p>{data.comite}</p>
          <p className="mt-2 tracking-[0.08em]">{data.evento}, Presente.</p>
        </div>
        <div className="shrink-0 text-[10px] tracking-[0.12em] text-[#1c2233]/70 sm:text-right">
          {data.ciudad}, {data.fecha}
          <div className="mt-3 inline-flex rotate-[-3deg] items-center gap-1 border-2 border-red-800/70 px-2 py-0.5 text-[8px] font-bold tracking-[0.3em] text-red-800/80">
            <FileText className="h-3 w-3" aria-hidden />
            CONFIDENCIAL
          </div>
        </div>
      </div>

      <h2 className="relative mt-8 text-center text-[11px] font-bold tracking-[0.26em] sm:text-xs">
        INVITACIÓN A LA MESA DIRECTIVA
      </h2>

      <p className="relative mt-6 text-sm leading-7">Estimado {data.nombre.split(' ')[0]}:</p>

      <div className="relative mt-4 space-y-4 text-justify text-[12.5px] leading-[1.85] sm:text-[13.5px]">
        {paragraphs.map((text, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.2) }}
          >
            {text}
          </motion.p>
        ))}
      </div>

      <div className="relative mt-10 grid gap-8 sm:grid-cols-2">
        {[
          { nombre: 'Samuel Agreda', cargo: 'Secretario Académico' },
          { nombre: 'Oriana Bernal', cargo: 'Secretaria General' },
        ].map((firma) => (
          <div key={firma.nombre}>
            <div className="h-9">
              <span className="text-2xl text-[#1c2233]/75" style={{ fontFamily: "'Permanent Marker', cursive" }}>
                {firma.nombre}
              </span>
            </div>
            <div className="mt-1 border-t border-[#1c2233]/40 pt-1">
              <p className="text-[11px] font-bold tracking-wide">{firma.nombre}</p>
              <p className="text-[9px] tracking-[0.14em] text-[#1c2233]/60">{firma.cargo} · PAVIMUN</p>
            </div>
          </div>
        ))}
      </div>

      <div className="relative mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#1c2233]/15 pt-4 sm:flex-row sm:items-center">
        <p className="text-[9px] tracking-[0.2em] text-[#1c2233]/55">
          {data.comite} · {data.evento}
        </p>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-2 border border-[#1c2233]/30 px-3 py-2 text-[9px] font-bold tracking-[0.2em] transition-colors hover:bg-[#1c2233] hover:text-[#EFDB28] print:hidden"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden />
          GUARDAR EN PDF
        </button>
      </div>
    </div>
  );
}

function Archive({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {FOTOS.map((foto, i) => (
        <motion.button
          key={foto.src}
          type="button"
          onClick={() => onOpen(i)}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
          className="group relative overflow-hidden border border-white/15 bg-black/40 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
          aria-label={`Ampliar: ${foto.caption}`}
        >
          <img
            src={foto.src}
            alt={foto.alt}
            loading="lazy"
            className="h-52 w-full object-cover opacity-75 grayscale transition duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0 sm:h-56"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
            <span className="text-[9px] tracking-[0.22em] text-white/85">{foto.caption}</span>
            <span className="border border-[#EFDB28]/60 px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-[#EFDB28]">
              VER
            </span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

function Lightbox({ index, onClose }: { index: number | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [index, onClose]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={FOTOS[index].caption}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.figure
            className="relative max-h-full w-full max-w-4xl"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={FOTOS[index].src} alt={FOTOS[index].alt} className="max-h-[80vh] w-full object-contain" />
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[10px] tracking-[0.22em] text-white/70">
              <span>{FOTOS[index].caption}</span>
              <span className="text-white/35">ARCHIVO · 2008</span>
            </figcaption>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute -right-2 -top-10 inline-flex h-9 w-9 items-center justify-center border border-white/30 bg-black/60 text-white transition-colors hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] sm:-right-10 sm:top-0"
              aria-label="Cerrar imagen"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NoDisponible() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#05070d] px-6 text-center text-white">
      <div>
        <p className="text-[10px] tracking-[0.4em] text-red-400">ACCESO RESTRINGIDO</p>
        <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-3xl">CARTA NO DISPONIBLE</h1>
        <p className="mt-3 text-xs text-white/55 sm:text-sm">Este enlace no corresponde a una invitación activa.</p>
      </div>
    </div>
  );
}

export default function CartaInvitacion() {
  const { token = '' } = useParams();
  const reduced = useReducedMotion() ?? false;
  const hash = useSha256Hex(token);
  const data = hash ? INVITACIONES_POR_HASH[hash] : undefined;

  const [opened, setOpened] = useState(false);
  const [progress, setProgress] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [videoSound, setVideoSound] = useState(true);
  const [photo, setPhoto] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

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

  // No indexar ni anunciar esta página en buscadores + tipografías de la carta.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate';
    document.head.appendChild(meta);

    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href =
      'https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=Permanent+Marker&display=swap';
    document.head.appendChild(font);

    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    document.title = 'Carta confidencial · PAVIMUN';
    document.documentElement.lang = 'es';
    return () => {
      meta.remove();
      font.remove();
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
    };
  }, []);

  useEffect(() => {
    if (!opened) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [opened]);

  useEffect(() => {
    if (opened || !data) return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return Math.min(100, p + Math.random() * 7 + 1.5);
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [opened, data]);

  const openLetter = useCallback(async () => {
    setOpened(true);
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
        setMusicOn(false);
      }
    }
  }, [fadeTo]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio
        .play()
        .then(() => {
          audio.volume = 0;
          fadeTo(audio, MUSIC_VOLUME, 1200);
          setMusicOn(true);
        })
        .catch(() => setMusicOn(false));
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }, [fadeTo]);

  const toggleVideoSound = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setVideoSound(!video.muted);
  }, []);

  const printLetter = useCallback(() => {
    document.body.classList.add('printing-letter');
    const clean = () => {
      document.body.classList.remove('printing-letter');
      window.removeEventListener('afterprint', clean);
    };
    window.addEventListener('afterprint', clean);
    window.print();
  }, []);

  if (hash === null) {
    return <div className="min-h-screen bg-[#05070d]" aria-busy="true" />;
  }

  if (!data) {
    return <NoDisponible />;
  }

  const waAccept = `https://wa.me/${data.rsvp[0]}?text=${encodeURIComponent(data.mensajeAceptar)}`;
  const waInfo = `https://wa.me/${data.rsvp[1]}?text=${encodeURIComponent(data.mensajeInfo)}`;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05070d] text-white" style={{ fontFamily: "'Courier Prime', monospace" }}>
      <style>{PAGE_CSS}</style>

      <video
        ref={videoRef}
        className="fixed inset-0 h-full w-full object-cover opacity-30"
        src={`${BASE}/crash-2008.mp4`}
        poster={`${BASE}/archivo-1.jpg`}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#05070d]/40 via-[#05070d]/60 to-[#05070d]" aria-hidden />
      <div className="inv-grain pointer-events-none fixed inset-0 opacity-40" aria-hidden />

      <audio ref={audioRef} src={`${BASE}/starboy.mp3`} preload="none" loop={false}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration && a.currentTime > a.duration - 0.7) a.currentTime = MUSIC_START;
        }}
      />

      {!opened && <Gate progress={progress} onOpen={() => void openLetter()} />}

      <motion.div
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className={opened ? 'relative' : 'pointer-events-none relative'}
        aria-hidden={!opened}
        inert={!opened}
      >
        <motion.div
          className="fixed left-0 right-0 top-0 z-40 h-[3px] origin-left bg-[#EFDB28]"
          style={{ scaleX: progressX }}
          aria-hidden
        />

        <header className="sticky top-0 z-30">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#05070d]/85 px-4 py-2.5 backdrop-blur sm:px-6">
            <div className="flex items-center gap-2.5">
              <img src={`${BASE}/logo-amarillo.webp`} alt="PAVIMUN" className="h-7 w-auto sm:h-8" />
              <span className="hidden text-[9px] tracking-[0.3em] text-white/45 sm:inline">II EDICIÓN</span>
            </div>
            <span className="text-[9px] tracking-[0.28em] text-[#EFDB28] sm:text-[10px]">COMITÉ BIS · 2008</span>
            <span className="hidden items-center gap-1.5 text-[9px] tracking-[0.2em] text-white/40 sm:flex">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" aria-hidden />
              MERCADO EN CAÍDA
            </span>
          </div>
          <Ticker />
        </header>

        <main>
          <section className="relative mx-auto flex min-h-[86vh] max-w-5xl flex-col justify-center px-5 py-16 sm:px-8">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: opened ? 1 : 0, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[10px] tracking-[0.45em] text-[#EFDB28]"
            >
              INVITACIÓN OFICIAL · MESA DIRECTIVA
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: opened ? 1 : 0, y: 0 }}
              transition={{ delay: 0.18, duration: 0.7 }}
              className="mt-4 max-w-3xl text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl md:text-7xl"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              UNA SILLA
              <br />
              EN EL PARQUÉ
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: opened ? 1 : 0 }}
              transition={{ delay: 0.3 }}
              className="mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base"
            >
              El mercado abre con pánico, pero las decisiones se toman en la mesa. PAVIMUN II Edición
              quiere que usted dirija una de ellas.
            </motion.p>
            <motion.a
              href="#carta"
              initial={{ opacity: 0 }}
              animate={{ opacity: opened ? 1 : 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 inline-flex w-fit items-center gap-2 border border-[#EFDB28]/50 px-5 py-3 text-[10px] font-bold tracking-[0.28em] text-[#EFDB28] transition-colors hover:bg-[#EFDB28] hover:text-[#05070d]"
            >
              LEER LA CARTA
              <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </motion.a>

            <div className="mt-12 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
              {[
                { k: 'PARA', v: data.nombre },
                { k: 'CARGO', v: data.cargo },
                { k: 'COMITÉ', v: `${data.comiteCodigo} · Crisis 2008` },
              ].map((item) => (
                <div key={item.k}>
                  <p className="text-[9px] tracking-[0.3em] text-white/35">{item.k}</p>
                  <p className="mt-1 text-sm font-bold text-white/90">{item.v}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="carta" className="relative mx-auto max-w-3xl scroll-mt-28 px-4 pb-20 sm:px-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-white/15" />
              <span className="text-[9px] tracking-[0.35em] text-white/40">DOCUMENTO OFICIAL</span>
              <span className="h-px flex-1 bg-white/15" />
            </div>
            <Letter data={data} onPrint={printLetter} />
          </section>

          <section className="relative border-y border-white/10 bg-black/40 py-16">
            <div className="mx-auto max-w-4xl px-5 sm:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] tracking-[0.4em] text-[#EFDB28]">CONTEXTO DEL COMITÉ</p>
                  <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                    EL MERCADO NO ESPERA
                  </h2>
                </div>
                <p className="max-w-sm text-xs leading-relaxed text-white/45">
                  BIS debate la crisis financiera de 2008: liquidez, bancos centrales y el precio
                  real de rescatar a los responsables.
                </p>
              </div>
              <CrashChart reduced={reduced} />
            </div>
          </section>

          <section className="relative mx-auto max-w-5xl px-5 py-16 sm:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] tracking-[0.4em] text-[#EFDB28]">ARCHIVO HISTÓRICO</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                  LO QUE ESTÁ EN JUEGO
                </h2>
              </div>
              <p className="text-[10px] tracking-[0.2em] text-white/35">TOQUE UNA IMAGEN PARA AMPLIAR</p>
            </div>
            <Archive onOpen={setPhoto} />
          </section>

          <section className="relative border-t border-white/10 bg-[#0a0f1c] py-16">
            <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
              <p className="text-[10px] tracking-[0.4em] text-[#EFDB28]">LA DECISIÓN ES SUYA</p>
              <h2 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                ¿ACEPTA EL CARGO?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/55">
                Responda directamente al equipo organizador. Su lugar en la Mesa Directiva del comité{' '}
                {data.comiteCodigo} queda reservado hasta conocer su decisión.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={waAccept}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#EFDB28] px-7 py-4 text-xs font-black tracking-[0.22em] text-[#101a3a] transition-transform hover:-translate-y-0.5 sm:w-auto"
                >
                  <Check className="h-4 w-4" aria-hidden />
                  ACEPTAR EL CARGO
                </a>
                <a
                  href={waInfo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 border border-white/25 px-7 py-4 text-xs font-bold tracking-[0.22em] text-white transition-colors hover:bg-white hover:text-[#0a0f1c] sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  PEDIR MÁS INFORMACIÓN
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[9px] tracking-[0.2em] text-white/30">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3 w-3" aria-hidden />
                  RESPUESTA POR WHATSAPP
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Printer className="h-3 w-3" aria-hidden />
                  LA CARTA SE PUEDE GUARDAR EN PDF
                </span>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-white/10 py-8">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
            <p className="text-[9px] tracking-[0.24em] text-white/35">
              PAVIMUN · COLEGIO PABLO VI · BARQUISIMETO, VENEZUELA
            </p>
            <p className="text-[9px] tracking-[0.2em] text-white/25">
              {data.nombre} · {data.cargo} · {data.comiteCodigo}
            </p>
          </div>
        </footer>
      </motion.div>

      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2 print:hidden">
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={musicOn}
          aria-label={musicOn ? 'Silenciar música' : 'Activar música'}
          title={musicOn ? 'Silenciar música' : 'Activar música'}
          className="inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-black/70 text-white backdrop-blur transition-colors hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
        >
          {musicOn ? <Music2 className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={toggleVideoSound}
          aria-pressed={videoSound}
          aria-label={videoSound ? 'Silenciar video de fondo' : 'Activar sonido del video'}
          title={videoSound ? 'Silenciar video de fondo' : 'Activar sonido del video'}
          className="inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-black/70 text-white backdrop-blur transition-colors hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
        >
          {videoSound ? <Video className="h-4 w-4" aria-hidden /> : <VideoOff className="h-4 w-4" aria-hidden />}
        </button>
      </div>

      <Lightbox index={photo} onClose={() => setPhoto(null)} />
    </div>
  );
}
