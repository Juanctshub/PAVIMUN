import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Gavel,
  LifeBuoy,
  Lock,
  MapPin,
  MessageCircle,
  Scale,
  TrendingDown,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INVITACIONES_POR_HASH, type Invitacion } from '../data/invitaciones';
import { setMediaSessionMetadata } from '../lib/mediaSession';
import CartaInvestigacion from './CartaInvestigacion';

const BASE = '/invitaciones/bis';
/** La música entra ~3 s antes del primer coro (0:56,8). */
const MUSIC_START = 53.5;
const MUSIC_FADE_MS = 4200;
const MUSIC_VOLUME = 0.5;
const VIDEO_VOLUME = 0.22;
/** La pantalla de arranque dura esto; no se puede saltar. Debe superar al CRT (halo a 6220 ms). */
const GATE_TOTAL = 6300;

/** Cierres reales del Dow Jones durante el colapso de 2008. */
const VELAS = [
  { o: 11630, c: 11421 },
  { o: 11421, c: 10917 },
  { o: 10917, c: 11059 },
  { o: 11059, c: 10609 },
  { o: 10609, c: 11020 },
  { o: 11020, c: 10850 },
  { o: 10850, c: 11435 },
  { o: 11435, c: 10365 },
  { o: 10365, c: 8451 },
  { o: 8451, c: 7552 },
];

const HITOS = [
  { hora: '15 SEP 2008 · LEHMAN BROTHERS', dato: '10.917', djia: '10.917', vix: '31,70' },
  { hora: '16 SEP · RESCATE A AIG', dato: '85.000 M', djia: '10.609', vix: '36,22' },
  { hora: '29 SEP · VOTO FALLIDO', dato: '−777', djia: '10.365', vix: '46,98' },
  { hora: '10 OCT · PÁNICO', dato: '8.451', djia: '8.451', vix: '69,95' },
  { hora: '20 NOV · CIERRE', dato: '−33,8 %', djia: '7.552', vix: '80,86' },
];

const MERCADO_BASE = { djia: '11.421', vix: '25,66' };

/** Foto de archivo 2008 para decorar los alrededores de la portada. */
const DECO_PORTADA = [
  { src: `${BASE}/prensa-wsj.jpg`, clase: 'rotate-[2deg]' },
  { src: `${BASE}/archivo-1.jpg`, clase: 'rotate-[-2deg]' },
  { src: `${BASE}/archivo-2.jpg`, clase: 'rotate-[-1.5deg]' },
  { src: `${BASE}/archivo-3.jpg`, clase: 'rotate-[1.5deg]' },
];

const BOOT = [
  'PAVIMUN BIOS v2.08',
  'Memoria .......... 640K OK',
  'Vídeo ............ CRT 4:3',
  'Fecha ...... 15/09/2008',
  'Cargando BIS TERMINAL',
  'Sesión ......... privada',
  'Enlace ......... LIVE',
  '> bis --live',
];

const FIRMAS = [
  { nombre: 'Oriana Bernal', cargo: 'Secretaria General', img: `${BASE}/firma-oriana.webp` },
  { nombre: 'Samuel Agreda', cargo: 'Secretario Académico', img: `${BASE}/firma-samuel.webp` },
];

// ---------------------------------------------------------------- utilidades

type HashState = string | null | 'error';
type EstadoInvitacion = { hash: HashState; data: Invitacion | null };

function deHex(hex: string): Uint8Array<ArrayBuffer> {
  const salida = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < salida.length; i += 1) {
    salida[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return salida;
}

/** El hash identifica la invitación y, con el token, abre los datos cifrados. */
function useInvitacion(token: string): EstadoInvitacion {
  const [estado, setEstado] = useState<EstadoInvitacion>({ hash: null, data: null });
  useEffect(() => {
    let alive = true;
    const run = async () => {
      try {
        const subtle = globalThis.crypto?.subtle;
        if (!subtle) {
          if (alive) setEstado({ hash: 'error', data: null });
          return;
        }
        const bytes = new TextEncoder().encode(token.trim().toLowerCase());
        const digest = await subtle.digest('SHA-256', bytes);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (!alive) return;
        const registro = INVITACIONES_POR_HASH[hex];
        if (!registro) {
          setEstado({ hash: hex, data: null });
          return;
        }
        const clave = await subtle.importKey('raw', digest, 'AES-GCM', false, ['decrypt']);
        const plano = await subtle.decrypt(
          { name: 'AES-GCM', iv: deHex(registro.iv) },
          clave,
          deHex(registro.cifrado),
        );
        const privado = JSON.parse(new TextDecoder().decode(plano)) as Pick<
          Invitacion,
          'nombre' | 'cargo' | 'mensajeAceptar' | 'mensajeInfo'
        >;
        if (alive) setEstado({ hash: hex, data: { ...registro, ...privado } });
      } catch {
        if (alive) setEstado({ hash: 'error', data: null });
      }
    };
    void run();
    return () => {
      alive = false;
    };
  }, [token]);
  return estado;
}

// ---------------------------------------------------------------- arranque

type Fase =
  | 'negro'
  | 'cuarto'
  | 'encendido'
  | 'boot'
  | 'terminal'
  | 'crash'
  | 'cierre'
  | 'vuelco'
  | 'caida'
  | 'apagon'
  | 'crt';

const TIEMPOS: ReadonlyArray<[Fase, number]> = [
  ['cuarto', 250],
  ['encendido', 700],
  ['boot', 1000],
  ['terminal', 1780],
  ['crash', 3350],
  ['cierre', 4400],
  ['vuelco', 4820],
  ['caida', 5060],
  ['apagon', 5220],
  ['crt', 5420],
];

const GOLPES = [3350, 3600, 3840, 4080, 4300];

const EN_TERMINAL: ReadonlyArray<Fase> = ['terminal', 'crash', 'cierre', 'vuelco', 'caida'];

const Vela = memo(function Vela({ v, i }: { v: { o: number; c: number }; i: number }) {
  const x = 12 + i * 18;
  const y = (n: number) => 92 - ((n - 7200) / (11700 - 7200)) * 82;
  const alto = Math.max(3, Math.abs(y(v.o) - y(v.c)));
  const arriba = Math.min(y(v.o), y(v.c));
  const color = v.c >= v.o ? '#1f7058' : '#e53935';
  return (
    <g>
      <line x1={x + 4} x2={x + 4} y1={arriba - 4} y2={arriba + alto + 4} stroke={color} strokeWidth="1" opacity="0.75" />
      <motion.rect
        x={x}
        y={arriba}
        width="8"
        height={alto}
        rx="1"
        fill={color}
        style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.18, delay: 0.1 + i * 0.055 }}
      />
    </g>
  );
});

function Reloj() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => (n + 1) % 60), 200);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">08:41:{String(tick).padStart(2, '0')}</span>;
}

function Gate({ onDone, reducir }: { onDone: () => void; reducir: boolean }) {
  const [fase, setFase] = useState<Fase>('negro');
  const [golpe, setGolpe] = useState(0);
  const hecho = useRef(false);
  const timers = useRef<number[]>([]);
  const shake = useAnimationControls();

  const finish = useCallback(() => {
    if (hecho.current) return;
    hecho.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    onDone();
  }, [onDone]);

  useEffect(() => {
    if (reducir) {
      finish();
      return;
    }
    timers.current = TIEMPOS.map(([f, ms]) => window.setTimeout(() => setFase(f), ms));
    GOLPES.forEach((ms, i) => {
      timers.current.push(window.setTimeout(() => setGolpe(i + 1), ms));
    });
    timers.current.push(window.setTimeout(finish, GATE_TOTAL));
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, [finish, reducir]);

  useEffect(() => {
    if (golpe === 0 || reducir) return;
    void shake.start({
      x: [0, -2.5, 2.5, -1.5, 1.5, 0],
      transition: { duration: 0.24, ease: 'easeOut' },
    });
  }, [golpe, reducir, shake]);

  const cuarto = fase !== 'negro' && fase !== 'apagon' && fase !== 'crt';
  const enTerminal = EN_TERMINAL.includes(fase);
  const mercado = golpe === 0 ? MERCADO_BASE : HITOS[Math.min(golpe, HITOS.length) - 1];
  const hit = golpe > 0 ? HITOS[Math.min(golpe, HITOS.length) - 1] : null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#05070b]" aria-busy="true">
      <p role="status" className="sr-only">
        Cargando la invitación.
      </p>

      {/* el cuarto */}
      <motion.div
        className="absolute inset-0"
        aria-hidden
        animate={{ opacity: cuarto ? 1 : 0 }}
        transition={{ duration: fase === 'apagon' ? 0.5 : 0.65 }}
      >
        <img
          src={`${BASE}/archivo-1.jpg`}
          alt=""
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.12] blur-[3px] grayscale"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,7,11,.55), rgba(5,7,11,.88) 58%, #05070b 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-50 mix-blend-screen"
          style={{
            background: 'radial-gradient(46% 34% at 18% 6%, rgba(255,214,120,.26), transparent 70%)',
          }}
        />
        {[
          { l: '22%', t: '30%', d: '0s' },
          { l: '64%', t: '24%', d: '-2.4s' },
          { l: '38%', t: '46%', d: '-4.1s' },
          { l: '78%', t: '52%', d: '-1.2s' },
        ].map((m) => (
          <motion.span
            key={m.l + m.t}
            className="absolute h-[2px] w-[2px] rounded-full bg-white/50"
            style={{ left: m.l, top: m.t }}
            animate={{ y: [0, -18, 0], opacity: [0, 0.5, 0] }}
            transition={{ duration: 6, repeat: Infinity, delay: Number.parseFloat(m.d), ease: 'linear' }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-[33%] bg-[linear-gradient(180deg,#0b0f16,#05070b)]" />
        <div className="absolute inset-x-0 bottom-[33%] h-px bg-white/10" />
      </motion.div>

      {/* escenario */}
      <motion.div className="absolute inset-0" aria-hidden animate={shake}>
        <motion.div
          className="absolute inset-0"
          animate={
            fase === 'caida'
              ? { y: '108%' }
              : fase === 'vuelco'
                ? { y: '3%' }
                : { y: 0 }
          }
          transition={
            fase === 'caida'
              ? { duration: 0.36, ease: [0.5, 0, 0.95, 0.3] }
              : { duration: 0.24, ease: [0.4, 0, 0.9, 0.6] }
          }
        >
          <motion.div
            className="absolute inset-x-0 bottom-[33%] flex justify-center px-3"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: fase === 'negro' ? 0 : 1, y: fase === 'negro' ? 26 : 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            style={{ perspective: 1400, transformPerspective: 1400 }}
          >
            <motion.div
              className="relative w-[min(92vw,560px,88svh)]"
              animate={
                fase === 'caida'
                  ? { rotate: -20, scale: 0.94 }
                  : fase === 'vuelco'
                    ? { rotate: -6, y: -4 }
                    : { rotate: 0, y: 0 }
              }
              transition={{ duration: 0.24, ease: [0.4, 0, 0.9, 0.6] }}
              style={{ transformOrigin: '50% 100%' }}
            >
              {/* sombra en la mesa */}
              <div className="absolute -bottom-5 left-1/2 h-6 w-[92%] -translate-x-1/2 rounded-[100%] bg-black/70 blur-lg" />

              {/* tapa */}
              <div className="relative mx-auto aspect-[16/10] w-full rounded-t-[10px] border-x-[5px] border-t-[5px] border-[#22262f] bg-[#05070b]">
                <div className="absolute inset-0 overflow-hidden rounded-t-[5px] bg-black">
                  {/* reflejo del vidrio */}
                  <div
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      background:
                        'linear-gradient(118deg, rgba(255,255,255,.10) 0 18%, transparent 38%), linear-gradient(300deg, rgba(255,255,255,.05) 0 12%, transparent 30%)',
                    }}
                  />

                  {/* encendido */}
                  <motion.div
                    className="absolute inset-0 z-10 bg-white"
                    animate={
                      fase === 'encendido'
                        ? { opacity: [0, 0.92, 0.04, 0.66, 0.02, 1, 0] }
                        : { opacity: 0 }
                    }
                    transition={{ duration: 0.3, times: [0, 0.07, 0.16, 0.28, 0.38, 0.6, 1] }}
                  />

                  {/* capa de la pantalla: aquí se apaga el tubo */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ transformOrigin: '50% 50%' }}
                    animate={
                      fase === 'crt'
                        ? { scaleY: [1, 0.012, 0.012], scaleX: [1, 1, 0.004], opacity: [1, 1, 0] }
                        : { scaleY: 1, scaleX: 1, opacity: 1 }
                    }
                    transition={{ duration: 0.62, times: [0, 0.56, 1], ease: 'easeIn' }}
                  >
                    {/* scanlines */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 opacity-40"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 1px, transparent 1px 3px)',
                      }}
                    />

                    {/* boot */}
                    {(fase === 'boot' || fase === 'terminal') && (
                      <motion.div
                        className="absolute inset-0 bg-[#03060a] px-2.5 pt-2"
                        animate={{ y: fase === 'terminal' ? '-105%' : '0%' }}
                        transition={{ duration: 0.34, ease: 'easeIn' }}
                      >
                        {BOOT.map((linea, i) => (
                          <motion.p
                            key={linea}
                            className="font-mono text-[7px] leading-[1.55] text-[#8aa0b8] sm:text-[8px]"
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.07, duration: 0.18 }}
                          >
                            {linea}
                          </motion.p>
                        ))}
                        <div className="mt-1.5 h-[2px] w-full origin-left bg-white/10">
                          <motion.div
                            className="h-full origin-left bg-[#f5d50f]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.6, ease: 'linear', delay: 0.15 }}
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* terminal */}
                    {enTerminal && (
                      <motion.div
                        className="absolute inset-0 flex flex-col"
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0a0e15] px-2 py-[4px]">
                          <div className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
                            <span className="ml-1 text-[5.5px] font-semibold tracking-[0.16em] text-white/50 sm:text-[6.5px]">
                              BIS TERMINAL
                            </span>
                          </div>
                          <span className="text-[5.5px] text-white/40 sm:text-[6.5px]">
                            <Reloj />
                          </span>
                        </div>

                        <div className="flex items-center gap-2 border-b border-white/[0.05] px-2 py-[3px] text-[5.5px] tabular-nums sm:text-[6.5px]">
                          <span className="text-white/40">
                            DJIA <span className="font-bold text-white/80">{mercado.djia}</span>
                          </span>
                          <span className="text-white/40">
                            VIX <span className="font-bold text-[#ff8a80]">{mercado.vix}</span>
                          </span>
                          <span className="text-white/40">
                            TED <span className="font-bold text-[#ffd54f]">4,58</span>
                          </span>
                        </div>

                        <div className="relative flex flex-1">
                          <div className="relative flex-1">
                            <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="h-full w-full">
                              {[22, 46, 70].map((y) => (
                                <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="rgba(255,255,255,.07)" strokeWidth="0.5" />
                              ))}
                              {VELAS.map((v, i) => (
                                <Vela key={i} v={v} i={i} />
                              ))}
                            </svg>
                            <div className="absolute right-1 top-1 text-[5px] tabular-nums text-white/30">11.000</div>
                            <div className="absolute right-1 top-1/2 text-[5px] tabular-nums text-white/30">9.200</div>
                            <div className="absolute right-1 bottom-1 text-[5px] tabular-nums text-white/30">7.500</div>
                          </div>

                          <div className="hidden w-[30%] shrink-0 flex-col gap-[3px] border-l border-white/[0.06] bg-[#070b11] px-1 py-1 sm:flex">
                            {[
                              ['AIG', '1,35', '-60,8%'],
                              ['LEH', '0,00', '—'],
                              ['BSC', '9,82', '-92%'],
                              ['FNM', '0,73', '-74%'],
                            ].map(([k, v, p]) => (
                              <div key={k} className="flex items-center justify-between gap-1 text-[5.5px] tabular-nums">
                                <span className="text-white/35">{k}</span>
                                <span className="text-white/60">{v}</span>
                                <span className="text-[#ff6b6b]/80">{p}</span>
                              </div>
                            ))}
                          </div>

                          <>
                            <motion.div
                              key={`flash-${golpe}`}
                              className="pointer-events-none absolute inset-0"
                              animate={{ opacity: golpe > 0 ? [0, 0.18, 0] : 0 }}
                              transition={{ duration: 0.32 }}
                              style={{ background: '#e53935' }}
                            />
                            {hit && (
                              <motion.div
                                key={`banner-${golpe}`}
                                className="absolute inset-x-0 top-0 bg-[#c62828] px-2 py-[2px] text-[5.5px] font-black tracking-[0.12em] text-white sm:text-[6.5px]"
                                initial={{ y: '-110%' }}
                                animate={{ y: 0 }}
                                transition={{ duration: 0.14, ease: 'easeOut' }}
                              >
                                {hit.hora}
                              </motion.div>
                            )}
                            <div className="absolute inset-x-0 bottom-4">
                              <p className="text-right text-[5px] tracking-[0.14em] text-white/35">DOW JONES · 1D</p>
                            </div>
                            <motion.p
                              key={`dato-${golpe}`}
                              className="absolute bottom-6 right-2 text-[15px] font-black tabular-nums leading-none text-[#ff6b6b] sm:text-[18px]"
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: hit ? 1 : 0, x: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              {hit ? hit.dato : ''}
                            </motion.p>
                          </>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 overflow-hidden border-t border-white/[0.07] bg-[#070a10] px-2 py-[3px]">
                          {['LEHMAN QUIEBRA', 'AIG −60,8%', 'VIX 80,86', 'LEHMAN QUIEBRA', 'AIG −60,8%', 'VIX 80,86'].map((t, i) => (
                            <motion.span
                              key={`${t}-${i}`}
                              className="whitespace-nowrap text-[5px] tracking-[0.12em] text-[#ff6b6b]/75 sm:text-[6px]"
                              animate={{ x: ['0%', '-100%'] }}
                              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                            >
                              {t}
                            </motion.span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                </div>
              </div>

              {/* base */}
              <div className="relative mx-auto h-[9px] w-[112%] max-w-none -translate-x-[5.4%] rounded-b-[6px] bg-gradient-to-b from-[#2c313b] to-[#151920]">
                <div className="absolute left-1/2 top-1 h-[2px] w-[16%] -translate-x-1/2 rounded-full bg-black/60" />
              </div>

              {/* reflejo en la mesa */}
              <div className="absolute inset-x-0 top-full h-[14%] origin-top scale-y-[-1] bg-[linear-gradient(to_top,rgba(245,213,15,.10),transparent_70%)] blur-[6px]" />
            </motion.div>
          </motion.div>

          {/* polvo del impacto */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-[8%] h-40"
            animate={fase === 'caida' ? { opacity: [0, 0.6, 0] } : { opacity: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
          >
            {[
              { l: '30%', s: 1.8 },
              { l: '50%', s: 1.4 },
              { l: '68%', s: 2.1 },
            ].map((p) => (
              <motion.span
                key={p.l}
                className="absolute bottom-0 h-24 w-24 -translate-x-1/2 rounded-full"
                style={{
                  left: p.l,
                  background: 'radial-gradient(closest-side, rgba(190,195,205,.32), transparent)',
                }}
                animate={fase === 'caida' ? { scale: [0.4, p.s], opacity: [0.55, 0] } : {}}
                transition={{ duration: 0.5, delay: 0.26 }}
              />
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* apagado del tubo */}
      {fase === 'crt' && (
        <div className="absolute inset-0 z-40 bg-black" aria-hidden>
          <motion.div
            className="absolute left-0 top-1/2 h-[2px] w-full bg-white"
            style={{ boxShadow: '0 0 24px 6px rgba(255,255,255,.5)' }}
            initial={{ scaleX: 1, opacity: 1 }}
            animate={{ scaleX: [1, 1, 0.02], opacity: [1, 1, 0] }}
            transition={{ duration: 0.5, times: [0, 0.6, 1], ease: 'easeIn' }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 1, 0], scale: [0.3, 1.5, 0.2] }}
            transition={{ duration: 0.42, delay: 0.3 }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: 'radial-gradient(closest-side, rgba(245,213,15,.22), transparent)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.28, 0] }}
            transition={{ duration: 0.5, delay: 0.3 }}
          />
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] flex items-center justify-between px-5 text-[8px] tracking-[0.28em] text-white/30"
        aria-hidden
      >
        <span>PAVIMUN · II EDICIÓN</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- secciones

function Motivo({ reducir }: { reducir: boolean }) {
  return (
    <section
      id="motivo"
      aria-labelledby="t-motivo"
      className="relative scroll-mt-16 bg-[#fafaf7] px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[42rem]">
        <div className="h-[3px] w-full bg-[#f5d50f]" />
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
          01 · El motivo
        </p>
        <motion.h2
          id="t-motivo"
          initial={reducir ? false : { opacity: 0, y: 18 }}
          whileInView={reducir ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 text-[clamp(1.9rem,7.6vw,3.1rem)] font-black leading-[1.06] tracking-[-0.03em] text-[#1a2164] [text-wrap:balance]"
        >
          Usted no va a debatir: va a sostener la sala.
        </motion.h2>
        <p className="mt-6 text-[15px] leading-[1.8] text-[#3f4652] sm:text-[17px]">
          No basta con conocer el reglamento. En una sala que se cae, lo que sostiene el debate es
          esto:
        </p>

        <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { Icono: Scale, texto: 'Criterio' },
            { Icono: Gavel, texto: 'Imparcialidad' },
            { Icono: Users, texto: 'Manejo de grupo' },
          ].map(({ Icono, texto }) => (
            <li
              key={texto}
              className="flex items-center gap-3 border border-[#1a2164]/15 bg-white px-4 py-3"
            >
              <Icono className="h-4 w-4 shrink-0 text-[#1a2164]" aria-hidden />
              <span className="text-[13px] font-semibold text-[#141c2e]">{texto}</span>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-[15px] font-bold leading-[1.6] text-[#1f7058] sm:text-[17px]">
          Por eso pensamos en usted.
        </p>
      </div>
    </section>
  );
}

function Comite({ reducir }: { reducir: boolean }) {
  const [audio, setAudio] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section aria-labelledby="t-comite" className="relative bg-white px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
          02 · El comité
        </p>
        <h2 id="t-comite" className="mt-4 text-[clamp(1.8rem,7vw,2.8rem)] font-black leading-[1.08] tracking-[-0.03em] text-[#1a2164]">
          El BIS vuelve a 2008.
        </h2>
        <p className="mt-5 text-[15px] leading-[1.8] text-[#3f4652] sm:text-[17px]">
          Quiebras que arrastraron mercados enteros, rescates decididos contra reloj y un tablero
          donde cada decisión mueve millones. Los delegados tendrán que distinguir entre el pánico y
          la estrategia.
        </p>

        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12px] font-semibold text-[#1a2164]">
          {[
            { Icono: TrendingDown, texto: 'Quiebras' },
            { Icono: LifeBuoy, texto: 'Rescates' },
            { Icono: Activity, texto: 'Pánico' },
          ].map(({ Icono, texto }) => (
            <li key={texto} className="inline-flex items-center gap-2">
              <Icono className="h-4 w-4" aria-hidden />
              {texto}
            </li>
          ))}
        </ul>

        <figure className="mt-8">
          <div className="relative overflow-hidden rounded-xl bg-black">
            <video
              ref={videoRef}
              src={`${BASE}/crash-2008.mp4`}
              poster={`${BASE}/archivo-1.jpg`}
              autoPlay={!reducir}
              loop
              muted={!audio}
              playsInline
              preload="metadata"
              className="aspect-video w-full object-cover"
              aria-label="Archivo: la caída de Wall Street en 2008"
            />
            <button
              type="button"
              onClick={() => {
                setAudio((v) => !v);
                const v = videoRef.current;
                if (v) {
                  v.volume = VIDEO_VOLUME;
                  void v.play().catch(() => undefined);
                }
              }}
              aria-pressed={audio}
              className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur transition-colors hover:border-[#f5d50f] hover:text-[#f5d50f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
            >
              {audio ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
              <span className="sr-only">Sonido del archivo</span>
            </button>
          </div>
          <figcaption className="mt-3 text-[11px] tracking-[0.14em] text-[#5a6475]">
            Archivo · septiembre de 2008
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Invitacion({ data, reducir }: { data: Invitacion; reducir: boolean }) {
  const parrafos = [
    `En nombre del equipo que conforma la dirección de PAVIMUN, es un placer invitarle formalmente a formar parte de nuestra Mesa Directiva en esta segunda edición como ${data.cargo} del comité ${data.comiteCodigo}.`,
    'Le agradecemos el tiempo que nos ha dedicado y su disposición para acompañar a nuestra comunidad académica. Quedamos atentos a su respuesta.',
  ];

  return (
    <section id="invitacion" aria-labelledby="t-invitacion" className="relative scroll-mt-16 bg-[#fafaf7] px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
          03 · La invitación
        </p>
        <h2 id="t-invitacion" className="mt-4 text-[clamp(1.8rem,7vw,2.8rem)] font-black leading-[1.08] tracking-[-0.03em] text-[#1a2164]">
          La invitación.
        </h2>

        <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-[#1a2164]/15 bg-[#1a2164]/15 sm:grid-cols-2">
          {[
            { Icono: CalendarDays, etiqueta: 'Fecha', valor: data.fecha },
            { Icono: MapPin, etiqueta: 'Sede', valor: `${data.ciudad} · Colegio Pablo VI` },
            { Icono: Building2, etiqueta: 'Evento', valor: data.evento },
            { Icono: Users, etiqueta: 'Comité', valor: `${data.comiteCodigo} · Crisis de 2008` },
          ].map(({ Icono, etiqueta, valor }) => (
            <div key={etiqueta} className="flex items-start gap-3 bg-[#fafaf7] px-4 py-3">
              <Icono className="mt-0.5 h-4 w-4 shrink-0 text-[#1a2164]" aria-hidden />
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1a2164]/70">
                  {etiqueta}
                </dt>
                <dd className="mt-0.5 text-[13px] font-semibold leading-snug text-[#141c2e]">
                  {valor}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-6 space-y-5 text-[15px] leading-[1.85] text-[#2b3342] hyphens-auto sm:text-[17px]">
          {parrafos.map((t, i) => (
            <motion.p
              key={i}
              initial={reducir ? false : { opacity: 0, y: 12 }}
              whileInView={reducir ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              {t}
            </motion.p>
          ))}
        </div>

        <p className="mt-8 font-serif text-[22px] italic leading-snug text-[#1a2164] sm:text-[26px]">
          Lo esperamos en la mesa.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#1a2164]/15 pt-8 sm:grid-cols-2 sm:gap-12">
          {FIRMAS.map((f) => (
            <div key={f.nombre}>
              <div className="flex h-14 items-end sm:h-16">
                {f.img ? (
                  <img
                    src={f.img}
                    alt=""
                    loading="lazy"
                    className="h-12 w-auto object-contain object-left sm:h-14"
                  />
                ) : (
                  <span className="block h-px w-28 bg-[#141c2e]/25" aria-hidden />
                )}
              </div>
              <div className="mt-3 border-t border-[#1a2164]/25 pt-3">
                <p className="text-[14px] font-bold text-[#141c2e] sm:text-[15px]">{f.nombre}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1a2164]/70">
                  {f.cargo} · PAVIMUN
                </p>
                {!f.img && (
                  <p className="mt-1 text-[10px] tracking-[0.12em] text-[#5a6475]">Firma en curso</p>
                )}
              </div>
            </div>
          ))}
        </div>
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
    <section id="respuesta" aria-labelledby="t-respuesta" className="relative scroll-mt-16 overflow-hidden bg-[#1a2164] px-5 py-16 text-white sm:px-8 sm:py-24">
      <video
        src={`${BASE}/crash-2008.mp4`}
        poster={`${BASE}/archivo-1.jpg`}
        autoPlay={!reducir}
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      {/* Velo negro al 45 % sobre el video de fondo */}
      <div className="pointer-events-none absolute inset-0 bg-black/45" aria-hidden />
      <div className="relative mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f5d50f]">
          04 · La respuesta
        </p>
        <h2 id="t-respuesta" className="mt-4 text-[clamp(1.9rem,7.4vw,3rem)] font-black leading-[1.05] tracking-[-0.03em]">
          ¿Toma el asiento?
        </h2>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/80 sm:text-[15px]">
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
              className="group flex min-h-[72px] items-center gap-4 border border-white/25 bg-white/[0.04] px-4 py-4 transition-colors duration-200 hover:border-[#f5d50f] hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a2164] sm:px-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f5d50f]/50 text-[#f5d50f]">
                {o.icono}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold tracking-tight">{o.titulo}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-white/80">{o.detalle}</span>
                <span className="sr-only">— se abre WhatsApp en una pestaña nueva</span>
              </span>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#f5d50f]"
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

        <p role="status" className="mt-4 min-h-[2.5rem] text-[12px] leading-relaxed text-white/80">
          {activo ? (
            <>
              Se abrió WhatsApp con el mensaje escrito. Si no abrió, escriba al{' '}
              <a
                href={`tel:+${activo.id === 'aceptar' ? data.rsvp[0] : data.rsvp[1]}`}
                className="inline-flex min-h-11 items-center font-semibold underline decoration-[#f5d50f]/60 underline-offset-4"
              >
                {activo.canal}
              </a>
              .
            </>
          ) : null}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
          <p className="text-[10px] leading-relaxed tracking-[0.16em] text-white/70">
            {data.evento} · Colegio Pablo VI
            <br />
            {data.ciudad}
          </p>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1 px-2 text-[11px] font-semibold tracking-[0.18em] text-white/80 transition-colors hover:text-[#f5d50f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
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

function CartaBis() {
  const { token = '' } = useParams();
  const reducir = useReducedMotion() ?? false;
  const { hash, data } = useInvitacion(token);

  const [abierta, setAbierta] = useState(false);
  const [gateVisible, setGateVisible] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const audioOk = useRef(false);
  const intento = useRef<Promise<void> | null>(null);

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

  const iniciarAudio = useCallback((): Promise<void> => {
    if (audioOk.current) return Promise.resolve();
    if (intento.current) return intento.current;
    const audio = audioRef.current;
    if (!audio) return Promise.resolve();

    intento.current = (async () => {
      try {
        audio.volume = 0;
        audio.currentTime = MUSIC_START;
        await audio.play();
        audioOk.current = true;
        fadeTo(audio, MUSIC_VOLUME, MUSIC_FADE_MS);
        setMusicOn(true);
      } catch {
        setMusicOn(false);
      }
    })().finally(() => {
      intento.current = null;
    });

    return intento.current;
  }, [fadeTo]);

  // Tarjeta de reproducción del sistema: emblema grande, sin fondo.
  useEffect(() => {
    setMediaSessionMetadata('Invitación privada · PAVIMUN', 'II Edición · Abril 2027');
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

  // Bloqueo del scroll mientras corre la animación de arranque.
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    if (abierta) {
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
  }, [abierta]);

  // El navegador exige un gesto para sonar: el primero que llegue, suena.
  useEffect(() => {
    const gesto = () => {
      void iniciarAudio();
    };
    const opts = { passive: true } as const;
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

  // Sonido de la música según estado del botón.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!musicOn) {
      audio.muted = true;
      return;
    }
    audio.muted = false;
  }, [musicOn]);

  const abrir = useCallback(() => {
    setAbierta(true);
    void iniciarAudio();
  }, [iniciarAudio]);

  // Handoff suave: el gate (pantalla negra del CRT) se desvanece sobre la portada.
  useEffect(() => {
    if (!abierta) return;
    const id = window.setTimeout(() => setGateVisible(false), reducir ? 0 : 650);
    return () => window.clearTimeout(id);
  }, [abierta, reducir]);

  useEffect(() => {
    if (abierta) tituloRef.current?.focus({ preventScroll: true });
  }, [abierta]);

  const alternarMusica = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.muted = false;
      void audio
        .play()
        .then(() => {
          audioOk.current = true;
          if (audio.currentTime < MUSIC_START) audio.currentTime = MUSIC_START;
          audio.volume = 0;
          fadeTo(audio, MUSIC_VOLUME, 900);
          setMusicOn(true);
        })
        .catch(() => setMusicOn(false));
    } else {
      detenerFade();
      audio.pause();
      setMusicOn(false);
    }
  }, [detenerFade, fadeTo]);

  const alAvanzar = useCallback((e: React.SyntheticEvent<HTMLAudioElement>) => {
    const a = e.currentTarget;
    if (a.duration && a.currentTime > a.duration - 0.7) {
      a.currentTime = MUSIC_START;
    }
  }, []);

  const irA = useCallback(
    (id: string) => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
    },
    [reducir],
  );

  useEffect(
    () => () => {
      detenerFade();
      audioRef.current?.pause();
    },
    [detenerFade],
  );

  if (hash === null) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#05070b]">
        <p role="status" className="text-[12px] tracking-[0.2em] text-white/70">
          Cargando la invitación…
        </p>
      </div>
    );
  }

  if (hash === 'error') {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0b1033] px-6 text-center text-white">
        <div>
          <p role="alert" className="text-[10px] tracking-[0.4em] text-[#ff8a80]">
            NO SE PUDO VERIFICAR
          </p>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
            Abra este enlace en otro navegador
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-white/80">
            Este navegador no permite comprobar el enlace privado.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#0b1033] px-6 text-center text-white">
        <div>
          <p className="text-[10px] tracking-[0.4em] text-[#ff8a80]">ACCESO RESTRINGIDO</p>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
            Esta invitación no existe
          </h1>
          <p className="mt-3 text-[13px] leading-relaxed text-white/80">
            El enlace no corresponde a una invitación activa.
          </p>
        </div>
      </div>
    );
  }

  const [primerNombre, ...restoNombre] = data.nombre.split(' ');
  const apellido = restoNombre.join(' ');
  const comite = data.comite.replace(/^BIS · /, '');

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-[#fafaf7] text-[#141c2e]">
      <audio ref={audioRef} src={`${BASE}/starboy.mp3`} preload="none" onTimeUpdate={alAvanzar} />

      {gateVisible && (
        <div
          className={`fixed inset-0 z-50 bg-[#05070b] transition-opacity duration-500 ease-out ${
            abierta ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <Gate onDone={abrir} reducir={reducir} />
        </div>
      )}

      {abierta && (
        <div className="page-enter relative min-h-[100dvh]">
          <a
            href="#motivo"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#f5d50f] focus:px-4 focus:py-3 focus:text-[13px] focus:font-bold focus:text-[#0b1033]"
          >
            Saltar a la invitación
          </a>

          <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0b1033]/90 backdrop-blur">
            <div className="mx-auto flex max-w-[42rem] items-center justify-between gap-3 px-5 py-2.5">
              <div className="flex items-center gap-2.5">
                <img src={`/brand/pavimun-mark-yellow-512.webp`} alt="PAVIMUN" className="h-6 w-auto" />
                <span className="text-[9px] font-semibold tracking-[0.24em] text-white/70">
                  II EDICIÓN
                </span>
              </div>
              <button
                type="button"
                onClick={alternarMusica}
                aria-pressed={musicOn}
                className="inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-black/30 text-white/80 transition-colors hover:border-[#f5d50f] hover:text-[#f5d50f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
              >
                {musicOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
                <span className="sr-only">Música de la invitación</span>
              </button>
            </div>
          </header>

          <section aria-labelledby="t-portada" className="relative flex flex-col justify-start overflow-hidden bg-[#0b1033] px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-24 text-white sm:min-h-[100svh] sm:justify-between sm:px-8">
            {/* fondo: el video del crash, con velo minimo del color del apartado */}
            <video
              src={`${BASE}/crash-2008.mp4`}
              poster={`${BASE}/archivo-1.jpg`}
              autoPlay={!reducir}
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-[#0b1033]/60" aria-hidden />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,16,51,.55) 0%, rgba(11,16,51,.30) 42%, rgba(11,16,51,.72) 100%)',
              }}
              aria-hidden
            />

            {/* decoracion lateral en pantallas anchas: foto de archivo a cada lado */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-10 z-0 hidden w-52 flex-col justify-center gap-16 xl:flex">
              <div className={`bg-[#efe9d8] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,.55)] ring-1 ring-black/60 ${DECO_PORTADA[3].clase}`}><img src={DECO_PORTADA[3].src} alt="" loading="lazy" className="block w-full object-cover saturate-[0.65]" /></div>
              <div className={`bg-[#efe9d8] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,.55)] ring-1 ring-black/60 ${DECO_PORTADA[2].clase}`}><img src={DECO_PORTADA[2].src} alt="" loading="lazy" className="block w-full object-cover saturate-[0.65]" /></div>
            </div>
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-10 z-0 hidden w-52 flex-col justify-center gap-16 xl:flex">
              <div className={`bg-[#efe9d8] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,.55)] ring-1 ring-black/60 ${DECO_PORTADA[0].clase}`}><img src={DECO_PORTADA[0].src} alt="" loading="lazy" className="block w-full object-cover saturate-[0.65]" /></div>
              <div className={`bg-[#efe9d8] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,.55)] ring-1 ring-black/60 ${DECO_PORTADA[1].clase}`}><img src={DECO_PORTADA[1].src} alt="" loading="lazy" className="block w-full object-cover saturate-[0.65]" /></div>
            </div>
            <div className="relative mx-auto w-full max-w-[42rem]">
              <p className="carta-reveal flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#f5d50f]">
                <Lock className="h-3 w-3" aria-hidden />
                Invitación privada · Mesa Directiva
              </p>

              <h1
                id="t-portada"
                ref={tituloRef}
                tabIndex={-1}
                style={{ animationDelay: '0.08s' }}
                className="carta-reveal mt-6 break-words text-[clamp(2.75rem,12vw,6rem)] font-black leading-[0.94] tracking-[-0.04em] [text-wrap:balance] focus:outline-none"
              >
                <span className="sr-only">Invitación privada para {data.nombre}</span>
                <span className="block" aria-hidden>{primerNombre}</span>
                <span className="block text-white/70" aria-hidden>{apellido}</span>
              </h1>

              <div
                className="carta-reveal mt-8 max-w-md border-l-2 border-[#f5d50f]/60 pl-4"
                style={{ animationDelay: '0.16s' }}
              >
                <p className="text-[15px] font-bold text-white sm:text-[16px]">
                  {data.cargo} · Comité {data.comiteCodigo}
                </p>
                <p className="mt-1 text-[13px] text-white/80">{comite}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] tracking-[0.14em] text-white/70">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    {data.ciudad}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                    {data.fecha}
                  </span>
                </p>
              </div>

              {/* collage movil/tablet: la foto de archivo ocupa el aire bajo el nombre */}
              <div
                aria-hidden
                style={{ animationDelay: '0.24s' }}
                className="carta-reveal mt-10 grid grid-cols-4 gap-2 lg:hidden"
              >
                {DECO_PORTADA.map((d) => (
                  <div key={d.src} className={`bg-[#efe9d8] p-[3px] shadow-lg ring-1 ring-black/50 ${d.clase}`}>
                    <img
                      src={d.src}
                      alt=""
                      loading="lazy"
                      className="block aspect-[4/5] w-full object-cover saturate-[0.7]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div
              className="carta-reveal relative mx-auto mt-10 flex w-full max-w-[42rem] items-end justify-between gap-4 sm:mt-0"
              style={{ animationDelay: '0.32s' }}
            >
              <button
                type="button"
                onClick={() => irA('motivo')}
                className="group inline-flex min-h-12 items-center gap-2 px-1 text-[11px] font-bold tracking-[0.24em] text-white/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
              >
                VER LA INVITACIÓN
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
              </button>
              <p className="text-right text-[10px] leading-relaxed tracking-[0.2em] text-white/70">
                {data.evento}
                <br />
                COLEGIO PABLO VI
              </p>
            </div>
          </section>

          <Motivo reducir={reducir} />
          <Comite reducir={reducir} />
          <Invitacion data={data} reducir={reducir} />
          <Decision data={data} reducir={reducir} />
        </div>
      )}
    </div>
  );
}

/**
 * Enrutador de plantillas: cada comité tiene su propia experiencia.
 * Las invitaciones de Investigación usan la carta del expediente 1959;
 * el resto sigue con la carta BIS.
 */
export default function CartaInvitacion() {
  const { token = '' } = useParams();
  const reducir = useReducedMotion() ?? false;
  const { data } = useInvitacion(token);

  if (data?.comiteCodigo === 'INV') {
    return <CartaInvestigacion data={data} reducir={reducir} />;
  }
  return <CartaBis />;
}
