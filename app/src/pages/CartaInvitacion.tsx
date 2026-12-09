import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  ChartCandlestick,
  Check,
  ChevronRight,
  CircleCheckBig,
  Clock,
  Disc3,
  FileText,
  Headphones,
  Image as ImageIcon,
  Layers,
  Maximize2,
  MessageCircle,
  Printer,
  Radio,
  ShieldCheck,
  Stamp,
  Terminal,
  TrendingDown,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { INVITACIONES_POR_HASH, type Invitacion } from '../data/invitaciones';

const BASE = '/invitaciones/bis';
/** La música entra ~3 s antes del primer coro (0:56,8). */
const MUSIC_START = 53.5;
const MUSIC_FADE_MS = 4200;
const MUSIC_VOLUME = 0.5;
const VIDEO_VOLUME = 0.22;
const BOOT_MS = 1900;

type TabId = 'carta' | 'mercado' | 'archivo' | 'audio' | 'decidir';

const TABS: ReadonlyArray<{ id: TabId; label: string; hint: string }> = [
  { id: 'carta', label: 'CARTA', hint: '1' },
  { id: 'mercado', label: 'MERCADO', hint: '2' },
  { id: 'archivo', label: 'ARCHIVO', hint: '3' },
  { id: 'audio', label: 'AUDIO', hint: '4' },
  { id: 'decidir', label: 'DECIDIR', hint: '5' },
];

const TICKER: ReadonlyArray<{ sym: string; val: string; change: string; up: boolean }> = [
  { sym: 'DJIA', val: '7.552', change: '-33,8%', up: false },
  { sym: 'LEHMAN', val: '0,00', change: 'QUIEBRA', up: false },
  { sym: 'AIG', val: '1,35', change: '-60,8%', up: false },
  { sym: 'BEAR STEARNS', val: '2,00', change: '-99%', up: false },
  { sym: 'MERRILL', val: '29,00', change: 'VENDIDO', up: false },
  { sym: 'VIX', val: '80,86', change: 'RÉCORD', up: true },
  { sym: 'TED SPREAD', val: '4,58%', change: '+458 pb', up: true },
  { sym: 'FANNIE/FREDDIE', val: 'RESCATE', change: '200 MM', up: true },
  { sym: 'LIBOR-OIS', val: '364 pb', change: 'CONGELADO', up: true },
];

/** Cierres reales del Dow Jones entre septiembre y noviembre de 2008. */
const CIERRES: ReadonlyArray<{ d: string; v: number; nota: string }> = [
  { d: '12 SEP', v: 11421, nota: 'Último cierre antes de la quiebra' },
  { d: '15 SEP', v: 10917, nota: 'Lehman Brothers se declara en quiebra' },
  { d: '17 SEP', v: 10609, nota: 'La Fed rescata a AIG por 85.000 millones' },
  { d: '26 SEP', v: 11143, nota: 'Colapsa Washington Mutual' },
  { d: '29 SEP', v: 10365, nota: 'El Congreso rechaza el rescate: -777 puntos' },
  { d: '06 OCT', v: 9955, nota: 'El Dow pierde los 10.000 puntos' },
  { d: '10 OCT', v: 8451, nota: 'Pánico global · TED spread en 4,58%' },
  { d: '24 OCT', v: 8378, nota: 'La semana más volátil de la historia' },
  { d: '20 NOV', v: 7552, nota: 'Mínimo del ciclo · VIX en 80,86' },
];

const RANGOS = [
  { id: 'todo', label: 'TODO', from: 0, to: 8 },
  { id: 'sep', label: 'SEP', from: 0, to: 3 },
  { id: 'oct', label: 'OCT', from: 3, to: 7 },
  { id: 'nov', label: 'NOV', from: 7, to: 8 },
] as const;

type RangoId = (typeof RANGOS)[number]['id'];

const MOVERS = [
  { nom: 'DOW JONES', val: '7.552', pct: -33.8, idx: 8 },
  { nom: 'VIX', val: '80,86', pct: 115.6, idx: 8 },
  { nom: 'LEHMAN', val: '0,00', pct: -99.9, idx: 1 },
  { nom: 'AIG', val: '1,35', pct: -60.8, idx: 2 },
  { nom: 'TED SPREAD', val: '4,58%', pct: 458, idx: 6 },
];

const FOTOS = [
  { src: `${BASE}/archivo-1.jpg`, alt: 'Pánico en el parqué de Wall Street en septiembre de 2008', cap: 'EL PARQUÉ', pie: 'Septiembre de 2008' },
  { src: `${BASE}/archivo-2.jpg`, alt: 'Operadores siguiendo la caída de los mercados en 2008', cap: 'LA CAÍDA', pie: 'El Dow pierde los 10.000' },
  { src: `${BASE}/archivo-3.jpg`, alt: 'Consecuencias de la quiebra de Lehman Brothers', cap: 'EL DÍA DESPUÉS', pie: 'Cuando el mercado dejó de creer' },
];

const FIRMAS = [
  { nombre: 'Oriana Bernal', cargo: 'Secretaria General', img: `${BASE}/firma-oriana.webp` },
  { nombre: 'Samuel Agreda', cargo: 'Secretario Académico', img: null },
];

const CSS = `
  .inv-root { --ink:#05070d; --panel:#0a0f18; --line:rgba(255,255,255,.09); --gold:#EFDB28; }
  .inv-grain::before {
    content:''; position:absolute; inset:0; pointer-events:none; opacity:.5;
    background-image: radial-gradient(rgba(255,255,255,.055) 1px, transparent 1px);
    background-size: 3px 3px;
  }
  .inv-tick { animation: inv-tick 58s linear infinite; }
  .inv-tick:hover, .inv-tick:focus-within { animation-play-state: paused; }
  @keyframes inv-tick { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .inv-blink { animation: inv-blink 1.8s steps(1,end) infinite; }
  @keyframes inv-blink { 0%,100% { opacity:1; } 50% { opacity:.12; } }
  .inv-boot-line { animation: inv-line .42s ease both; }
  @keyframes inv-line { from { opacity:0; transform: translateY(4px); } to { opacity:1; transform:none; } }
  .inv-eq span { transform-origin: bottom; animation: inv-eq 1.1s ease-in-out infinite; }
  @keyframes inv-eq { 0%,100% { transform: scaleY(.18); } 50% { transform: scaleY(1); } }
  .inv-stamp { animation: inv-stamp .5s cubic-bezier(.2,1.4,.4,1) both; }
  @keyframes inv-stamp {
    0% { opacity:0; transform: scale(1.7) rotate(-16deg); }
    70% { opacity:1; transform: scale(.95) rotate(-8deg); }
    100% { opacity:1; transform: scale(1) rotate(-8deg); }
  }
  .inv-paper {
    background:
      radial-gradient(120% 90% at 100% 0%, rgba(239,219,40,.12), transparent 55%),
      linear-gradient(178deg, #fcf8ec 0%, #f4eedd 62%, #efe7d3 100%);
  }
  .inv-paper::after {
    content:''; position:absolute; inset:0; pointer-events:none; opacity:.35;
    background-image:
      radial-gradient(rgba(20,28,48,.09) 1px, transparent 1px),
      radial-gradient(rgba(20,28,48,.05) 1px, transparent 1px);
    background-size: 4px 4px, 7px 5px;
    background-position: 0 0, 2px 3px;
    mix-blend-mode: multiply;
  }
  .inv-scroll { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.18) transparent; }
  .inv-scroll::-webkit-scrollbar { height: 4px; width: 4px; }
  .inv-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,.18); }
  .inv-snap { scroll-snap-type: x mandatory; }
  .inv-snap > * { scroll-snap-align: center; }
  .inv-slider { accent-color: #EFDB28; }
  .inv-hide-scroll::-webkit-scrollbar { display: none; }
  .inv-hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
  @media (prefers-reduced-motion: reduce) {
    .inv-tick, .inv-blink, .inv-eq span, .inv-boot-line, .inv-stamp { animation: none !important; }
  }
  @media print {
    @page { margin: 14mm; }
    body.printing-letter { background:#fff !important; }
    body.printing-letter * { visibility: hidden; }
    body.printing-letter .print-letter,
    body.printing-letter .print-letter * { visibility: visible; }
    body.printing-letter .print-letter {
      position: absolute; left:0; top:0; width:100%;
      box-shadow:none !important; border-radius:0 !important;
    }
  }
`;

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

function puntajeVisible(pct: number) {
  return `${pct > 0 ? '+' : ''}${pct.toLocaleString('es-VE', { maximumFractionDigits: 1 })}%`;
}

// ---------------------------------------------------------------- preloader

function Gate({ progress, onOpen }: { progress: number; onOpen: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#05070d] text-white">
      <div className="inv-grain relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6">
        <div className="pointer-events-none absolute inset-4 border border-white/10 sm:inset-6" />

        <div className="pointer-events-none absolute left-6 top-5 hidden text-[9px] tracking-[0.34em] text-white/35 sm:block">
          EXP. BIS-2008-014
        </div>
        <div className="pointer-events-none absolute right-6 top-5 hidden text-[9px] tracking-[0.34em] text-white/35 sm:block">
          CONFIDENCIAL
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div
            className="pointer-events-none absolute inset-0 -z-10 blur-3xl"
            style={{ background: 'radial-gradient(circle at 50% 50%, rgba(239,219,40,.22), transparent 68%)' }}
          />
          <img
            src={`${BASE}/logo-amarillo.webp`}
            alt="PAVIMUN"
            draggable={false}
            className="w-[min(58vw,290px)] select-none"
            style={{ filter: 'drop-shadow(0 24px 60px rgba(239,219,40,.16))' }}
          />
        </motion.div>

        <div className="relative mt-10 w-[min(86vw,340px)]">
          <div className="flex items-center justify-between text-[9px] tracking-[0.34em] text-white/40">
            <span className="inline-flex items-center gap-2">
              <span className="inv-blink inline-block h-1.5 w-1.5 rounded-full bg-[#EFDB28]" />
              CARGANDO EXPEDIENTE
            </span>
            <span className="tabular-nums text-[#EFDB28]">{String(Math.round(progress)).padStart(3, '0')}%</span>
          </div>
          <div className="mt-2 h-px w-full bg-white/15">
            <div className="h-px bg-[#EFDB28] transition-[width] duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="group relative mt-8 inline-flex items-center gap-3 bg-[#EFDB28] px-7 py-4 text-[11px] font-black tracking-[0.26em] text-[#05070d] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070d]"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          ABRIR CARTA
          <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </button>

        <p className="relative mt-4 flex items-center gap-1.5 text-[9px] tracking-[0.26em] text-white/35">
          <Headphones className="h-3 w-3" aria-hidden />
          CON AUDÍFONOS · SUENA MEJOR
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 px-6 py-3 text-[8px] tracking-[0.28em] text-white/25">
        <span>PAVIMUN · II EDICIÓN</span>
        <span>COMITÉ BIS</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- piezas UI

function Ticker() {
  const fila = (k: string) => (
    <div key={k} className="flex shrink-0 items-center">
      {TICKER.map((t) => (
        <span
          key={`${k}-${t.sym}`}
          className="flex items-center gap-2 whitespace-nowrap px-4 text-[10px] tracking-[0.14em]"
        >
          <span className="text-white/40">{t.sym}</span>
          <span className="tabular-nums text-white/85">{t.val}</span>
          <span className={`tabular-nums ${t.up ? 'text-[#31d0aa]' : 'text-[#ff5c5c]'}`}>{t.change}</span>
          <span className="ml-2 text-white/15">/</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-black/50 py-1.5">
      <div className="inv-tick flex w-max">
        {fila('a')}
        {fila('b')}
      </div>
    </div>
  );
}

function SessionClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const p = (n: number) => String(n).padStart(2, '0');
  return (
    <span className="tabular-nums">
      {p(now.getHours())}:{p(now.getMinutes())}:{p(now.getSeconds())}
    </span>
  );
}

function PanelHead({
  tag,
  title,
  right,
}: {
  tag: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[8px] tracking-[0.36em] text-white/35">
          <span className="h-1 w-1 bg-[#EFDB28]" aria-hidden />
          {tag}
        </p>
        <h2 className="mt-1 truncate text-[15px] font-black tracking-tight text-white sm:text-base">{title}</h2>
      </div>
      {right}
    </div>
  );
}

function Dock({ tab, onChange }: { tab: TabId; onChange: (t: TabId) => void }) {
  const icons: Record<TabId, ReactNode> = {
    carta: <FileText className="h-[18px] w-[18px]" aria-hidden />,
    mercado: <ChartCandlestick className="h-[18px] w-[18px]" aria-hidden />,
    archivo: <ImageIcon className="h-[18px] w-[18px]" aria-hidden />,
    audio: <Headphones className="h-[18px] w-[18px]" aria-hidden />,
    decidir: <CircleCheckBig className="h-[18px] w-[18px]" aria-hidden />,
  };

  return (
    <nav
      aria-label="Secciones de la carta"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#070b12]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-xl items-stretch">
        {TABS.map((t) => {
          const activo = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange(t.id)}
              aria-current={activo ? 'page' : undefined}
              className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 pb-[max(6px,env(safe-area-inset-bottom))] pt-2 transition-colors duration-200 focus:outline-none focus-visible:bg-white/5 ${
                activo ? 'text-[#EFDB28]' : 'text-white/45 hover:text-white/80'
              }`}
            >
              <span
                className={`absolute inset-x-3 top-0 h-px transition-colors duration-200 ${
                  activo ? 'bg-[#EFDB28]' : 'bg-transparent'
                }`}
                aria-hidden
              />
              {icons[t.id]}
              <span className="text-[8px] font-bold tracking-[0.18em]">{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ---------------------------------------------------------------- la carta

const Letter = memo(function Letter({
  data,
  onPrint,
  onDecidir,
}: {
  data: Invitacion;
  onPrint: () => void;
  onDecidir: () => void;
}) {
  const parrafos = [
    'Es un placer saludarle con el mayor de los entusiasmos en nombre de todo el equipo que conforma la dirección de nuestro Modelo de Naciones Unidas. Por este medio, deseamos hacerle una invitación formal y muy especial para que tome un rol protagónico en nuestro equipo, formando parte oficialmente de nuestros miembros de la Mesa Directiva.',
    'Sabemos bien que el éxito de una simulación diplomática depende, sobre todo, de quién esté al frente guiando las discusiones. No basta con conocer el reglamento; hace falta criterio, imparcialidad y buen manejo de grupo. Por eso pensamos en usted: su perfil encaja justo con lo que buscamos para coordinar las sesiones, orientar a los delegados y mantener un ambiente analítico, dinámico y de respeto durante todo el evento. Confiamos en que su experiencia moderando debates será clave para que las negociaciones avancen a buen ritmo y terminen en resoluciones verdaderamente sólidas frente a los temas tan exigentes que vamos a tratar.',
    'En esta segunda edición, el comité BIS reconstruye la crisis financiera de 2008: quiebras que arrastraron mercados enteros, rescates decididos contra reloj y un tablero donde cada movimiento mueve millones. Su liderazgo será determinante para que los delegados negocien con altura, sostengan la presión y distingan entre el pánico y la estrategia.',
    'Le agradecemos mucho el tiempo que nos ha dedicado y su buena disposición para apoyar siempre el crecimiento de nuestra comunidad académica. Quedamos muy atentos a su respuesta y ojalá podamos contar con usted. Le enviamos un cordial saludo.',
  ];

  return (
    <div className="space-y-4">
      <article className="print-letter inv-paper relative overflow-hidden px-5 py-7 text-[#182033] shadow-[0_30px_80px_rgba(0,0,0,.55)] sm:px-12 sm:py-12">
        <div className="relative flex items-start justify-between gap-4 border-b border-[#182033]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <img src={`${BASE}/logo-pavimun.webp`} alt="PAVIMUN" className="h-8 w-auto sm:h-10" />
            <div className="leading-tight">
              <p className="text-[9px] font-black tracking-[0.3em] sm:text-[10px]">PAVIMUN</p>
              <p className="text-[7px] tracking-[0.18em] text-[#182033]/55 sm:text-[8px]">
                MODELO DE NACIONES UNIDAS
              </p>
            </div>
          </div>
          <div className="text-right text-[7.5px] leading-relaxed tracking-[0.16em] text-[#182033]/60 sm:text-[9px]">
            <p className="font-bold text-[#182033]/80">EXP. BIS-2008-014</p>
            <p>II EDICIÓN · COMITÉ {data.comiteCodigo}</p>
            <p className="text-[#8a1c1c]/80">CONFIDENCIAL</p>
          </div>
        </div>

        <div className="relative mt-5 flex flex-col gap-3 text-[11px] leading-relaxed sm:flex-row sm:items-start sm:justify-between sm:text-xs">
          <div>
            <p className="font-bold">{data.nombre}</p>
            <p>{data.cargo}</p>
            <p className="text-[#182033]/70">{data.comite}</p>
            <p className="mt-2 tracking-[0.06em]">{data.evento}, Presente.</p>
          </div>
          <p className="shrink-0 tracking-[0.1em] text-[#182033]/65 sm:text-right">
            {data.ciudad}, {data.fecha}
          </p>
        </div>

        <div className="relative mt-6">
          <p className="text-[8px] font-bold tracking-[0.3em] text-[#182033]/45">ASUNTO</p>
          <h3 className="mt-1 text-[12px] font-bold tracking-[0.08em] sm:text-[13px]">
            INVITACIÓN A FORMAR PARTE DE LA MESA DIRECTIVA
          </h3>
        </div>

        <p className="relative mt-5 text-[13px] sm:text-sm" style={{ fontFamily: "'Spectral', serif" }}>
          Estimado {data.nombre.split(' ')[0]}:
        </p>

        <div
          className="relative mt-3 space-y-3.5 text-justify text-[12.5px] leading-[1.8] sm:text-[13.5px]"
          style={{ fontFamily: "'Spectral', serif" }}
        >
          {parrafos.map((t, i) => (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 + i * 0.07 }}
            >
              {t}
            </motion.p>
          ))}
        </div>

        <div className="relative mt-9 grid gap-7 sm:grid-cols-2 sm:gap-10">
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
                    className="origin-left text-[26px] italic leading-none text-[#182033]/80 sm:text-[30px]"
                    style={{ fontFamily: "'Spectral', serif", transform: 'rotate(-2deg)' }}
                  >
                    {f.nombre}
                  </span>
                )}
              </div>
              <div className="mt-1.5 border-t border-[#182033]/40 pt-1.5">
                <p className="text-[10.5px] font-bold tracking-wide sm:text-[11px]">{f.nombre}</p>
                <p className="text-[8px] tracking-[0.14em] text-[#182033]/55 sm:text-[9px]">
                  {f.cargo} · PAVIMUN
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#182033]/15 pt-3 text-[8px] tracking-[0.18em] text-[#182033]/50">
          <span>{data.comite} · {data.evento}</span>
          <span>Documento 1 de 1 · {data.ciudad}</span>
        </div>
      </article>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onDecidir}
          className="group inline-flex flex-1 items-center justify-between gap-3 bg-[#EFDB28] px-5 py-4 text-left text-[#05070d] transition-[transform] duration-150 ease-out active:scale-[.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070d]"
        >
          <span>
            <span className="block text-[8px] font-bold tracking-[0.3em] opacity-60">SIGUIENTE PASO</span>
            <span className="mt-0.5 block text-[12px] font-black tracking-[0.16em]">RESPONDER LA INVITACIÓN</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center justify-center gap-2 border border-white/20 px-5 py-4 text-[10px] font-bold tracking-[0.2em] text-white/75 transition-colors duration-200 hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
        >
          <Printer className="h-4 w-4" aria-hidden />
          GUARDAR PDF
        </button>
      </div>
    </div>
  );
});

// ---------------------------------------------------------------- mercado

function useChart(cierre: RangoId) {
  return useMemo(() => {
    const r = RANGOS.find((x) => x.id === cierre) ?? RANGOS[0];
    const pts = CIERRES.slice(r.from, r.to + 1);
    const W = 780;
    const H = 300;
    const PL = 44;
    const PR = 56;
    const PT = 18;
    const PB = 34;
    const min = Math.min(...pts.map((p) => p.v)) - 320;
    const max = Math.max(...pts.map((p) => p.v)) + 320;
    const x = (i: number) =>
      pts.length === 1 ? PL + (W - PL - PR) / 2 : PL + (i * (W - PL - PR)) / (pts.length - 1);
    const y = (v: number) => PT + ((max - v) / (max - min)) * (H - PT - PB);

    const ptsXY = pts.map((p, i) => ({ x: x(i), y: y(p.v) }));
    let d = '';
    if (ptsXY.length) {
      d = `M${ptsXY[0].x},${ptsXY[0].y}`;
      for (let i = 0; i < ptsXY.length - 1; i += 1) {
        const p1 = ptsXY[i];
        const p2 = ptsXY[i + 1];
        const p0 = i > 0 ? ptsXY[i - 1] : p1;
        const p3 = i + 2 < ptsXY.length ? ptsXY[i + 2] : p2;
        const c1x = p1.x + (p2.x - p0.x) / 6;
        const c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6;
        const c2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
      }
    }
    const area = ptsXY.length
      ? `${d} L${ptsXY[ptsXY.length - 1].x},${H - PB} L${PL},${H - PB} Z`
      : '';

    return { r, pts, ptsXY, d, area, x, y, W, H, PL, PR, PT, PB, min, max };
  }, [cierre]);
}

function MercadoPanel({ onDecidir }: { onDecidir: () => void }) {
  const [rango, setRango] = useState<RangoId>('todo');
  const [sel, setSel] = useState(CIERRES.length - 1);
  const [hover, setHover] = useState<number | null>(null);
  const g = useChart(rango);
  const idx = hover ?? Math.min(Math.max(sel, g.r.from), g.r.to);
  const local = Math.max(0, Math.min(g.pts.length - 1, idx - g.r.from));
  const punto = g.pts[local];
  const primero = g.pts[0];
  const cambio = (punto.v / primero.v - 1) * 100;

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * g.W;
    let best = 0;
    let dist = Number.POSITIVE_INFINITY;
    g.ptsXY.forEach((p, i) => {
      const dd = Math.abs(p.x - px);
      if (dd < dist) {
        dist = dd;
        best = i;
      }
    });
    setHover(g.r.from + best);
  };

  return (
    <div className="space-y-3">
      <section className="border border-white/10 bg-[#0a0f18]">
        <PanelHead
          tag="MERCADO · DOW JONES INDUSTRIAL"
          title={punto.d}
          right={
            <div className="text-right">
              <p className="tabular-nums text-lg font-black leading-none text-white sm:text-2xl">
                {punto.v.toLocaleString('es-VE')}
              </p>
              <p
                className={`mt-1 flex items-center justify-end gap-1 text-[10px] font-bold tabular-nums ${
                  cambio < 0 ? 'text-[#ff5c5c]' : 'text-[#31d0aa]'
                }`}
              >
                {cambio < 0 ? <ArrowDownRight className="h-3 w-3" aria-hidden /> : <ArrowUpRight className="h-3 w-3" aria-hidden />}
                {puntajeVisible(cambio)}
              </p>
            </div>
          }
        />

        <div className="flex flex-wrap items-center gap-1 border-b border-white/10 px-3 py-2">
          <span className="mr-2 hidden text-[8px] tracking-[0.3em] text-white/30 sm:inline">RANGO</span>
          {RANGOS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRango(r.id);
                setHover(null);
                setSel((s) => Math.min(Math.max(s, r.from), r.to));
              }}
              aria-pressed={rango === r.id}
              className={`min-h-[32px] px-3 text-[9px] font-bold tracking-[0.2em] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#EFDB28] ${
                rango === r.id
                  ? 'bg-[#EFDB28] text-[#05070d]'
                  : 'text-white/45 hover:bg-white/5 hover:text-white/80'
              }`}
            >
              {r.label}
            </button>
          ))}
          <span className="ml-auto inline-flex items-center gap-1 text-[8px] tracking-[0.22em] text-white/25">
            <CrosshairMini />
            ARRASTRA PARA LEER
          </span>
        </div>

        <div className="px-1 pb-1 pt-3">
          <svg
            viewBox={`0 0 ${g.W} ${g.H}`}
            className="w-full touch-pan-y"
            role="img"
            aria-label={`Cierre del Dow Jones el ${punto.d}: ${punto.v} puntos, ${puntajeVisible(cambio)} desde ${primero.d}`}
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="invArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EFDB28" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#EFDB28" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((f) => {
              const v = g.min + (g.max - g.min) * f;
              const yy = g.y(v);
              return (
                <g key={f}>
                  <line x1={g.PL} x2={g.W - g.PR} y1={yy} y2={yy} stroke="rgba(255,255,255,.07)" strokeDasharray="2 4" />
                  <text x={g.PL - 6} y={yy + 3} textAnchor="end" fontSize="8" fill="rgba(255,255,255,.28)">
                    {Math.round(v).toLocaleString('es-VE')}
                  </text>
                </g>
              );
            })}

            <path d={g.area} fill="url(#invArea)" />
            <motion.path
              key={rango}
              d={g.d}
              fill="none"
              stroke="#EFDB28"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            {g.ptsXY.map((p, i) => (
              <g key={g.pts[i].d}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={i === local ? 5 : 2.6}
                  fill={i === local ? '#EFDB28' : '#0a0f18'}
                  stroke="#EFDB28"
                  strokeWidth={i === local ? 2 : 1.5}
                />
                <text x={p.x} y={g.H - 12} textAnchor="middle" fontSize="7.5" fill="rgba(255,255,255,.36)">
                  {g.pts[i].d}
                </text>
              </g>
            ))}

            {g.ptsXY[local] && (
              <g>
                <line
                  x1={g.ptsXY[local].x}
                  x2={g.ptsXY[local].x}
                  y1={g.PT}
                  y2={g.H - g.PB}
                  stroke="rgba(239,219,40,.3)"
                  strokeDasharray="2 3"
                />
                <rect
                  x={g.W - g.PR + 2}
                  y={g.ptsXY[local].y - 9}
                  width={g.PR - 6}
                  height={17}
                  fill="#EFDB28"
                />
                <text
                  x={g.W - g.PR + 6}
                  y={g.ptsXY[local].y + 3}
                  fontSize="9"
                  fontWeight="700"
                  fill="#05070d"
                >
                  {punto.v.toLocaleString('es-VE')}
                </text>
              </g>
            )}
          </svg>
        </div>

        <div className="border-t border-white/10 px-4 py-3">
          <p className="flex items-start gap-2 text-[10.5px] leading-relaxed text-white/55">
            <Zap className="mt-0.5 h-3 w-3 shrink-0 text-[#EFDB28]" aria-hidden />
            {punto.nota}
          </p>
        </div>
      </section>

      <section className="border border-white/10 bg-[#0a0f18]">
        <PanelHead
          tag="TABLERO · 2008"
          title="POSICIONES"
          right={<span className="text-[8px] tracking-[0.24em] text-white/30">TOCA UNA FILA</span>}
        />
        <ul className="divide-y divide-white/5">
          {MOVERS.map((m) => {
            const activo = sel === m.idx;
            return (
              <li key={m.nom}>
                <button
                  type="button"
                  onClick={() => {
                    setRango('todo');
                    setSel(m.idx);
                    setHover(null);
                  }}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors duration-150 focus:outline-none focus-visible:bg-white/5 ${
                    activo ? 'bg-[#EFDB28]/[0.07]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-6 w-[2px] ${activo ? 'bg-[#EFDB28]' : 'bg-white/10'}`} aria-hidden />
                    <span className="truncate text-[11px] font-bold tracking-[0.12em] text-white/85">{m.nom}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="tabular-nums text-[10px] text-white/45">{m.val}</span>
                    <span
                      className={`w-[62px] text-right text-[10px] font-bold tabular-nums ${
                        m.pct < 0 ? 'text-[#ff5c5c]' : 'text-[#31d0aa]'
                      }`}
                    >
                      {puntajeVisible(m.pct)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-white/10 px-4 py-3 text-[9px] leading-relaxed tracking-[0.1em] text-white/30">
          Cifras de referencia del colapso financiero de 2008. El comité BIS trabaja sobre ellas.
        </div>
      </section>

      <button
        type="button"
        onClick={onDecidir}
        className="flex w-full items-center justify-between gap-3 border border-[#EFDB28]/35 px-4 py-3.5 text-left transition-colors duration-200 hover:bg-[#EFDB28]/[0.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
      >
        <span className="text-[10px] font-bold leading-relaxed tracking-[0.18em] text-[#EFDB28]">
          ESTOS SON LOS NÚMEROS QUE VAS A DIRIGIR
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#EFDB28]" aria-hidden />
      </button>
    </div>
  );
}

function CrosshairMini() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
      <path d="M5 0v10M0 5h10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

// ---------------------------------------------------------------- archivo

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
          aria-label={FOTOS[index].cap}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/92 p-4 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.figure
            className="relative w-full max-w-4xl"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={FOTOS[index].src}
              alt={FOTOS[index].alt}
              className="max-h-[76vh] w-full object-contain"
              style={{ outline: '1px solid rgba(255,255,255,.08)', outlineOffset: -1 }}
            />
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[9px] tracking-[0.24em] text-white/60">
              <span>{FOTOS[index].cap} · {FOTOS[index].pie}</span>
              <span className="text-white/30">ARCHIVO 2008</span>
            </figcaption>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute -top-11 right-0 inline-flex h-10 w-10 items-center justify-center border border-white/25 bg-black/60 text-white transition-colors duration-150 hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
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

function ArchivoPanel({ onOpen }: { onOpen: (i: number) => void }) {
  return (
    <section className="border border-white/10 bg-[#0a0f18]">
      <PanelHead
        tag="ARCHIVO HISTÓRICO"
        title="2008 EN IMÁGENES"
        right={<span className="text-[8px] tracking-[0.24em] text-white/30">DESLIZA</span>}
      />
      <div className="inv-scroll inv-snap flex gap-3 overflow-x-auto px-4 py-4 sm:grid sm:grid-cols-3 sm:overflow-visible">
        {FOTOS.map((f, i) => (
          <button
            key={f.src}
            type="button"
            onClick={() => onOpen(i)}
            className="group relative w-[74vw] shrink-0 overflow-hidden border border-white/10 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] sm:w-auto"
            aria-label={`Ampliar: ${f.cap}`}
          >
            <img
              src={f.src}
              alt={f.alt}
              loading="lazy"
              className="h-56 w-full object-cover opacity-80 grayscale transition-[opacity,transform,filter] duration-500 group-hover:scale-[1.03] group-hover:opacity-100 group-hover:grayscale-0 sm:h-48"
              style={{ outline: '1px solid rgba(255,255,255,.06)', outlineOffset: -1 }}
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
              <span>
                <span className="block text-[10px] font-bold tracking-[0.2em] text-white/90">{f.cap}</span>
                <span className="mt-0.5 block text-[8px] tracking-[0.16em] text-white/45">{f.pie}</span>
              </span>
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-[#EFDB28]" aria-hidden />
            </span>
          </button>
        ))}
      </div>
      <div className="border-t border-white/10 px-4 py-3 text-[9px] leading-relaxed tracking-[0.12em] text-white/30">
        Material de referencia del comité. No es decoración: cada imagen corresponde a un punto de la línea de tiempo que se debate.
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- audio

function AudioPanel({
  musicOn,
  videoSound,
  volumen,
  pos,
  dur,
  onPlay,
  onSeek,
  onVolume,
  onVideoSound,
}: {
  musicOn: boolean;
  videoSound: boolean;
  volumen: number;
  pos: number;
  dur: number;
  onPlay: () => void;
  onSeek: (t: number) => void;
  onVolume: (v: number) => void;
  onVideoSound: () => void;
}) {
  const barras = useMemo(() => [14, 22, 34, 26, 44, 30, 18, 38, 28, 46, 24, 16, 32, 40, 20, 28, 36, 22, 30, 18], []);
  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-3">
      <section className="border border-white/10 bg-[#0a0f18]">
        <PanelHead
          tag="MESA DE SONIDO"
          title="BANDA SONORA"
          right={
            <span className="inline-flex items-center gap-1.5 text-[8px] tracking-[0.22em] text-white/30">
              <Radio className="h-3 w-3" aria-hidden />
              {musicOn ? 'EN VIVO' : 'EN PAUSA'}
            </span>
          }
        />

        <div className="px-4 pt-5">
          <div className="inv-eq flex h-24 items-end gap-[3px]" aria-hidden>
            {barras.map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm bg-[#EFDB28]"
                style={{
                  height: `${Math.max(10, h * (0.4 + volumen * 1.6))}px`,
                  animationDelay: `${(i % 7) * 0.11}s`,
                  animationDuration: `${0.9 + (i % 5) * 0.12}s`,
                  animationPlayState: musicOn ? 'running' : 'paused',
                  opacity: musicOn ? 0.9 : 0.25,
                }}
              />
            ))}
          </div>

          <div className="mt-5 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#EFDB28]/30 bg-[#EFDB28]/[0.06]">
              <Disc3 className={`h-5 w-5 text-[#EFDB28] ${musicOn ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-white">Starboy</p>
              <p className="truncate text-[10px] tracking-[0.14em] text-white/40">THE WEEKND · BANDA SONORA DEL EXPEDIENTE</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-[9px] tabular-nums tracking-[0.12em] text-white/35">
              <span>{fmt(Math.max(pos, MUSIC_START))}</span>
              <span>{fmt(dur || 230)}</span>
            </div>
            <input
              type="range"
              min={MUSIC_START}
              max={Math.max(dur, MUSIC_START + 1)}
              step={0.5}
              value={Math.max(pos, MUSIC_START)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Posición de la música"
              className="inv-slider mt-1 h-6 w-full cursor-pointer"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#EFDB28] px-4 text-[10px] font-black tracking-[0.2em] text-[#05070d] transition-transform duration-150 active:scale-[.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
            >
              {musicOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
              {musicOn ? 'SILENCIAR' : 'ACTIVAR MÚSICA'}
            </button>
            <button
              type="button"
              onClick={() => onSeek(MUSIC_START)}
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/20 px-4 text-[10px] font-bold tracking-[0.18em] text-white/70 transition-colors duration-150 hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden />
              AL CORO
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <span className="text-[8px] tracking-[0.26em] text-white/30">VOL</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volumen * 100)}
              onChange={(e) => onVolume(Number(e.target.value) / 100)}
              aria-label="Volumen de la música"
              className="inv-slider h-6 flex-1 cursor-pointer"
            />
            <span className="w-8 text-right text-[9px] tabular-nums text-white/40">{Math.round(volumen * 100)}</span>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={onVideoSound}
            aria-pressed={videoSound}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
          >
            <span>
              <span className="block text-[10px] font-bold tracking-[0.16em] text-white/80">AUDIO DEL NOTICIERO</span>
              <span className="mt-0.5 block text-[9px] text-white/35">Voz original del video de fondo · 22%</span>
            </span>
            <span
              className={`relative h-6 w-11 shrink-0 border transition-colors duration-200 ${
                videoSound ? 'border-[#EFDB28]/60 bg-[#EFDB28]/20' : 'border-white/20 bg-white/5'
              }`}
              aria-hidden
            >
              <span
                className={`absolute top-0.5 h-4 w-4 transition-[left,background-color] duration-200 ${
                  videoSound ? 'left-[22px] bg-[#EFDB28]' : 'left-0.5 bg-white/40'
                }`}
              />
            </span>
          </button>
        </div>
      </section>

      <section className="border border-white/10 bg-[#0a0f18] px-4 py-4">
        <p className="flex items-start gap-2 text-[10px] leading-relaxed text-white/45">
          <Headphones className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/30" aria-hidden />
          La música entra sola justo antes del coro, a volumen bajo, y el video conserva el audio del noticiero.
          Puedes apagar cualquiera de los dos sin salir de esta pantalla.
        </p>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- decisión

function DecidirPanel({ data }: { data: Invitacion }) {
  const [opcion, setOpcion] = useState<'aceptar' | 'info'>('aceptar');
  const [ejecutado, setEjecutado] = useState(false);

  const waUrl =
    opcion === 'aceptar'
      ? `https://wa.me/${data.rsvp[0]}?text=${encodeURIComponent(data.mensajeAceptar)}`
      : `https://wa.me/${data.rsvp[1]}?text=${encodeURIComponent(data.mensajeInfo)}`;

  const filas: ReadonlyArray<[string, string]> = [
    ['INSTRUMENTO', `MESA DIRECTIVA · ${data.comiteCodigo}`],
    ['EMISOR', 'PAVIMUN II EDICIÓN'],
    ['ASIENTO', data.cargo.toUpperCase()],
    ['TITULAR', data.nombre.toUpperCase()],
    ['VIGENCIA', 'Hasta la sesión inaugural'],
  ];

  return (
    <div className="space-y-3">
      <section className="relative overflow-hidden border border-white/10 bg-[#0a0f18]">
        <PanelHead
          tag="EJECUCIÓN"
          title="ORDEN DE RESPUESTA"
          right={<Stamp className="h-4 w-4 text-[#EFDB28]" aria-hidden />}
        />

        <div className="divide-y divide-white/5">
          {filas.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
              <span className="text-[8px] tracking-[0.28em] text-white/30">{k}</span>
              <span className="truncate text-right text-[10.5px] font-bold tracking-[0.1em] text-white/80">{v}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 p-4">
          <p className="text-[8px] tracking-[0.28em] text-white/30">TIPO DE ORDEN</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: 'aceptar', t: 'ACEPTAR EL CARGO', d: 'Confirmo mi participación en la mesa directiva.' },
                { id: 'info', t: 'PEDIR INFORMACIÓN', d: 'Quiero resolver dudas antes de responder.' },
              ] as const
            ).map((o) => {
              const on = opcion === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOpcion(o.id)}
                  aria-pressed={on}
                  className={`flex min-h-[64px] items-start gap-3 border p-3 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] ${
                    on ? 'border-[#EFDB28]/70 bg-[#EFDB28]/[0.08]' : 'border-white/12 hover:border-white/25'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                      on ? 'border-[#EFDB28] bg-[#EFDB28]' : 'border-white/30'
                    }`}
                    aria-hidden
                  >
                    {on && <Check className="h-3 w-3 text-[#05070d]" strokeWidth={3} />}
                  </span>
                  <span>
                    <span className={`block text-[10px] font-black tracking-[0.14em] ${on ? 'text-[#EFDB28]' : 'text-white/75'}`}>
                      {o.t}
                    </span>
                    <span className="mt-1 block text-[9.5px] leading-relaxed text-white/35">{o.d}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setEjecutado(true)}
            className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 bg-[#EFDB28] px-5 text-[11px] font-black tracking-[0.22em] text-[#05070d] transition-transform duration-150 ease-out active:scale-[.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070d]"
          >
            {opcion === 'aceptar' ? <CircleCheckBig className="h-4 w-4" aria-hidden /> : <MessageCircle className="h-4 w-4" aria-hidden />}
            EJECUTAR POR WHATSAPP
          </a>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[8.5px] tracking-[0.16em] text-white/25">
            <ShieldCheck className="h-3 w-3" aria-hidden />
            SE ABRE WHATSAPP CON EL MENSAJE YA ESCRITO
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-[8px] tracking-[0.16em] text-white/25">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" aria-hidden />
              RESPUESTA ABIERTA
            </span>
            <span className="flex items-center justify-end gap-1.5">
              <FileText className="h-3 w-3" aria-hidden />
              CARTA GUARDABLE EN PDF
            </span>
          </div>
        </div>

        <AnimatePresence>
          {ejecutado && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 flex items-end justify-end p-5"
            >
              <span className="inv-stamp border-4 border-[#31d0aa] px-3 py-1.5 text-[13px] font-black tracking-[0.16em] text-[#31d0aa]/90">
                {opcion === 'aceptar' ? 'ACEPTADO' : 'ENVIADO'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="border border-white/10 bg-[#0a0f18]">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <Activity className="h-3.5 w-3.5 text-[#EFDB28]" aria-hidden />
          <p className="text-[9px] tracking-[0.2em] text-white/40">
            DOS CANALES · RESPUESTA DIRECTA CON EL EQUIPO ORGANIZADOR
          </p>
        </div>
      </section>

      <Link
        to="/"
        className="group flex items-center justify-between gap-3 border border-white/10 px-4 py-3.5 transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
      >
        <span className="text-[9.5px] font-bold tracking-[0.2em] text-white/50 group-hover:text-white/80">
          CUANDO TERMINES, ESTA ES LA PUERTA A PAVIMUN
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-bold tracking-[0.2em] text-[#EFDB28]">
          ENTRAR
          <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------- pantalla

function Boot({ nombre }: { nombre: string }) {
  const lineas = [
    'CONECTANDO CON LA FED ......... OK',
    'VERIFICANDO EXPEDIENTE ........ OK',
    'CIFRADO DEL ENLACE ............ OK',
    `MESA DIRECTIVA BIS ............ 1 ASIENTO PARA ${nombre.split(' ')[0].toUpperCase()}`,
  ];
  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#05070d] px-6"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center gap-2 text-[9px] tracking-[0.3em] text-white/35">
          <Terminal className="h-3.5 w-3.5 text-[#EFDB28]" aria-hidden />
          SESIÓN INICIADA
        </div>
        {lineas.map((l, i) => (
          <p
            key={l}
            className="inv-boot-line text-[10px] leading-6 tracking-[0.12em] text-white/60"
            style={{ animationDelay: `${i * 0.32}s` }}
          >
            {l}
          </p>
        ))}
        <div className="mt-4 h-px w-full bg-white/10">
          <motion.div
            className="h-px bg-[#EFDB28]"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: BOOT_MS / 1000, ease: 'linear' }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function NoDisponible() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#05070d] px-6 text-center text-white">
      <div>
        <p className="text-[9px] tracking-[0.4em] text-[#ff5c5c]">ACCESO RESTRINGIDO</p>
        <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">EXPEDIENTE NO DISPONIBLE</h1>
        <p className="mt-3 text-xs text-white/45">Este enlace no corresponde a una invitación activa.</p>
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
  const [booting, setBooting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tab, setTab] = useState<TabId>('carta');
  const [photo, setPhoto] = useState<number | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [videoSound, setVideoSound] = useState(true);
  const [volumen, setVolumen] = useState(MUSIC_VOLUME);
  const [pos, setPos] = useState(MUSIC_START);
  const [dur, setDur] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRef = useRef<number | null>(null);
  const posRef = useRef(MUSIC_START);

  const cambiarTab = useCallback((t: TabId) => {
    setTab(t);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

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

  // Privacidad: fuera de buscadores y sin caché compartida.
  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate';
    document.head.appendChild(robots);

    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href =
      'https://fonts.googleapis.com/css2?family=Archivo:wght@600;800;900&family=JetBrains+Mono:wght@400;500;700&family=Spectral:ital,wght@0,400;0,500;1,400&display=swap';
    document.head.appendChild(fonts);

    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    document.title = 'Carta confidencial · PAVIMUN';
    document.documentElement.lang = 'es';
    return () => {
      robots.remove();
      fonts.remove();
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
      setProgress((p) => (p >= 100 ? 100 : Math.min(100, p + Math.random() * 7 + 1.5)));
    }, 110);
    return () => window.clearInterval(id);
  }, [opened, data]);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      const found = TABS.find((t) => t.hint === e.key);
      if (found) cambiarTab(found.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, cambiarTab]);

  useEffect(() => {
    return () => {
      if (fadeRef.current !== null) window.clearInterval(fadeRef.current);
    };
  }, []);

  const abrir = useCallback(async () => {
    setOpened(true);
    setBooting(!reduced);
    if (!reduced) window.setTimeout(() => setBooting(false), BOOT_MS);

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
        setPos(MUSIC_START);
      } catch {
        setMusicOn(false);
      }
    }
  }, [fadeTo, reduced]);

  const alternarMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio
        .play()
        .then(() => {
          audio.volume = 0;
          fadeTo(audio, volumen, 900);
          setMusicOn(true);
        })
        .catch(() => setMusicOn(false));
    } else {
      audio.pause();
      setMusicOn(false);
    }
  }, [fadeTo, volumen]);

  const alternarVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setVideoSound(!video.muted);
  }, []);

  const buscar = useCallback((t: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = t;
    setPos(t);
    if (audio.paused) {
      void audio.play().then(() => setMusicOn(true)).catch(() => undefined);
    }
  }, []);

  const cambiarVolumen = useCallback(
    (v: number) => {
      setVolumen(v);
      if (fadeRef.current !== null) window.clearInterval(fadeRef.current);
      const audio = audioRef.current;
      if (audio) audio.volume = v;
    },
    [],
  );

  const imprimir = useCallback(() => {
    document.body.classList.add('printing-letter');
    const clean = () => {
      document.body.classList.remove('printing-letter');
      window.removeEventListener('afterprint', clean);
    };
    window.addEventListener('afterprint', clean);
    window.print();
  }, []);

  if (hash === null) {
    return <div className="min-h-[100dvh] bg-[#05070d]" aria-busy="true" />;
  }

  if (!data) {
    return <NoDisponible />;
  }

  return (
    <div
      className="inv-root relative min-h-[100dvh] overflow-x-hidden bg-[#05070d] text-white"
      style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
    >
      <style>{CSS}</style>

      <video
        ref={videoRef}
        className="fixed inset-0 h-full w-full object-cover opacity-25"
        src={`${BASE}/crash-2008.mp4`}
        poster={`${BASE}/archivo-1.jpg`}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 0%, rgba(5,7,13,.35), rgba(5,7,13,.82) 60%, #05070d 100%)',
        }}
        aria-hidden
      />
      <div className="inv-grain pointer-events-none fixed inset-0 opacity-40" aria-hidden />

      <audio
        ref={audioRef}
        src={`${BASE}/starboy.mp3`}
        preload="none"
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          const s = Math.floor(a.currentTime);
          if (s !== posRef.current) {
            posRef.current = s;
            setPos(s);
          }
          if (a.duration && a.currentTime > a.duration - 0.7) a.currentTime = MUSIC_START;
        }}
      />

      {!opened && <Gate progress={progress} onOpen={() => void abrir()} />}
      <AnimatePresence>{booting && <Boot nombre={data.nombre} />}</AnimatePresence>

      {opened && (
        <>
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05070d]/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <img src={`${BASE}/logo-amarillo.webp`} alt="PAVIMUN" className="h-6 w-auto shrink-0 sm:h-7" />
                <span className="truncate text-[8px] tracking-[0.28em] text-white/35">II EDICIÓN</span>
              </div>
              <span className="hidden items-center gap-1.5 text-[9px] tracking-[0.24em] text-[#EFDB28] sm:flex">
                <span className="inv-blink h-1.5 w-1.5 rounded-full bg-[#ff5c5c]" aria-hidden />
                COMITÉ BIS · 2008
              </span>
              <div className="flex items-center gap-1.5 text-[9px] tabular-nums tracking-[0.12em] text-white/40">
                <Clock className="h-3 w-3" aria-hidden />
                <SessionClock />
              </div>
            </div>
            <Ticker />
          </header>

          <main className="mx-auto max-w-3xl px-3 pb-[calc(84px+env(safe-area-inset-bottom))] pt-4 sm:px-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="flex min-w-0 items-center gap-2 text-[8px] tracking-[0.32em] text-white/30">
                <Layers className="h-3 w-3 shrink-0" aria-hidden />
                <span className="truncate">
                  EXP. BIS-2008-014 · {data.cargo.toUpperCase()}
                </span>
              </p>
              <p className="hidden shrink-0 items-center gap-1.5 text-[8px] tracking-[0.2em] text-white/20 sm:flex">
                <Terminal className="h-3 w-3" aria-hidden />
                ATAJOS 1-5
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              >
                {tab === 'carta' && (
                  <Letter data={data} onPrint={imprimir} onDecidir={() => cambiarTab('decidir')} />
                )}
                {tab === 'mercado' && <MercadoPanel onDecidir={() => cambiarTab('decidir')} />}
                {tab === 'archivo' && <ArchivoPanel onOpen={setPhoto} />}
                {tab === 'audio' && (
                  <AudioPanel
                    musicOn={musicOn}
                    videoSound={videoSound}
                    volumen={volumen}
                    pos={pos}
                    dur={dur}
                    onPlay={alternarMusica}
                    onSeek={buscar}
                    onVolume={cambiarVolumen}
                    onVideoSound={alternarVideo}
                  />
                )}
                {tab === 'decidir' && <DecidirPanel data={data} />}
              </motion.div>
            </AnimatePresence>

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[8px] tracking-[0.2em] text-white/25">
              <span className="inline-flex items-center gap-1.5">
                <TrendingDown className="h-3 w-3" aria-hidden />
                PAVIMUN · COLEGIO PABLO VI
              </span>
              <span>{data.nombre.toUpperCase()} · {data.comiteCodigo}</span>
            </footer>
          </main>

          <Dock tab={tab} onChange={cambiarTab} />
        </>
      )}

      <Lightbox index={photo} onClose={() => setPhoto(null)} />

      {opened && tab !== 'audio' && (
        <div className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] right-3 z-30 flex flex-col gap-2 sm:right-4">
          <button
            type="button"
            onClick={alternarMusica}
            aria-pressed={musicOn}
            aria-label={musicOn ? 'Silenciar música' : 'Activar música'}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#05070d]/85 text-white/70 backdrop-blur transition-colors duration-150 hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
          >
            {musicOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={alternarVideo}
            aria-pressed={videoSound}
            aria-label={videoSound ? 'Silenciar el video' : 'Activar el sonido del video'}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-[#05070d]/85 text-white/70 backdrop-blur transition-colors duration-150 hover:border-[#EFDB28] hover:text-[#EFDB28] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFDB28]"
          >
            {videoSound ? <Video className="h-4 w-4" aria-hidden /> : <VideoOff className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
