import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Fingerprint,
  Lock,
  MapPin,
  MessageCircle,
  Search,
  Snowflake,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { Invitacion } from '../data/invitaciones';
import { setMediaSessionMetadata } from '../lib/mediaSession';

const BASE = '/invitaciones/investigacion';
const GATE_TOTAL = 5600;
const GATE_PASOS = [
  '> abriendo expediente 1959…',
  '01 FEB 1959 · cordillera de los Urales',
  '07 expedicionarios · ladera 1079',
  '02 FEB 1959 · la tienda aparece vacía',
  '> reconstruyendo la noche…',
] as const;
const GATE_TIEMPOS = [850, 1600, 2350, 3150, 3900] as const;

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

/** Montañas de los Urales en silueta, sin imágenes externas. */
function Montanas({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      className={className}
      fill="none"
    >
      <path
        d="M0 320 L0 232 L128 170 L214 214 L336 104 L428 186 L520 138 L618 210 L724 132 L832 200 L934 148 L1046 218 L1160 126 L1272 192 L1364 160 L1440 204 L1440 320 Z"
        fill="#12374c"
        opacity="0.55"
      />
      <path
        d="M0 320 L0 278 L150 236 L268 268 L398 202 L522 258 L648 224 L764 274 L890 232 L1014 276 L1140 226 L1268 268 L1382 240 L1440 262 L1440 320 Z"
        fill="#0a1f2e"
      />
    </svg>
  );
}

/** Viento polar generado con Web Audio: sin archivos de audio. */
function useViento() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const deseado = useRef(true);
  const sonando = useRef(false);
  const [on, setOn] = useState(false);

  const subir = useCallback((ctx: AudioContext, master: GainNode) => {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2.4);
  }, []);

  const arrancar = useCallback(
    (ctx: AudioContext) => {
      if (!deseado.current || sonando.current) return;
      const master = masterRef.current;
      if (!master) return;
      subir(ctx, master);
      sonando.current = true;
      setOn(true);
    },
    [subir],
  );

  const iniciar = useCallback(() => {
    const existente = ctxRef.current;
    if (existente) {
      if (!deseado.current || sonando.current) return;
      void existente
        .resume()
        .then(() => arrancar(existente))
        .catch(() => undefined);
      return;
    }

    try {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();

      const len = Math.floor(ctx.sampleRate * 4);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const datos = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        datos[i] = last * 3.2;
      }

      const fuente = ctx.createBufferSource();
      fuente.buffer = buffer;
      fuente.loop = true;

      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 380;
      filtro.Q.value = 0.7;

      const rafaga = ctx.createGain();
      rafaga.gain.value = 1;

      const master = ctx.createGain();
      master.gain.value = 0;

      // Ráfagas lentas: modulan volumen y tono del viento.
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      const lfoVol = ctx.createGain();
      lfoVol.gain.value = 0.35;
      lfo.connect(lfoVol);
      lfoVol.connect(rafaga.gain);
      const lfoTono = ctx.createGain();
      lfoTono.gain.value = 170;
      lfo.connect(lfoTono);
      lfoTono.connect(filtro.frequency);

      fuente.connect(filtro);
      filtro.connect(rafaga);
      rafaga.connect(master);
      master.connect(ctx.destination);

      fuente.start();
      lfo.start();

      ctxRef.current = ctx;
      masterRef.current = master;

      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => arrancar(ctx))
          .catch(() => setOn(false));
      } else {
        arrancar(ctx);
      }
    } catch {
      setOn(false);
    }
  }, [arrancar]);

  const alternar = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    // Aún no suena (el navegador pedía un gesto): este clic lo enciende.
    if (!ctx || !master || !sonando.current) {
      deseado.current = true;
      iniciar();
      return;
    }
    deseado.current = !deseado.current;
    sonando.current = deseado.current;
    const ahora = ctx.currentTime;
    master.gain.cancelScheduledValues(ahora);
    master.gain.setTargetAtTime(deseado.current ? 0.06 : 0, ahora, deseado.current ? 0.4 : 0.14);
    if (deseado.current) void ctx.resume().catch(() => undefined);
    setOn(deseado.current);
  }, [iniciar]);

  const cerrar = useCallback(() => {
    const ctx = ctxRef.current;
    ctxRef.current = null;
    masterRef.current = null;
    sonando.current = false;
    if (ctx) void ctx.close().catch(() => undefined);
  }, []);

  return { on, iniciar, alternar, cerrar };
}

// ---------------------------------------------------------------- arranque

function GateInvestigacion({ onDone, reducir }: { onDone: () => void; reducir: boolean }) {
  const [paso, setPaso] = useState(-1);
  const hecho = useRef(false);
  const timers = useRef<number[]>([]);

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
    GATE_TIEMPOS.forEach((ms, i) => {
      timers.current.push(window.setTimeout(() => setPaso(i), ms));
    });
    timers.current.push(window.setTimeout(finish, GATE_TOTAL));
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, [finish, reducir]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#040b12]" aria-busy="true">
      <p role="status" className="sr-only">
        Cargando la invitación.
      </p>

      {/* halo polar */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 28%, rgba(62,132,162,.30) 0%, rgba(4,11,18,0) 62%)',
        }}
      />
      {/* líneas de escaneo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0px, rgba(255,255,255,.035) 1px, transparent 1px, transparent 3px)',
        }}
      />
      <Montanas className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] w-full opacity-80" />
      <Nieve cantidad={16} />

      <div className="relative flex h-full flex-col">
        <div className="mx-auto flex w-full max-w-[34rem] items-center justify-between gap-3 px-6 pt-7">
          <div className="flex items-center gap-2.5">
            <img src="/brand/pavimun-mark-yellow-512.webp" alt="PAVIMUN" className="h-6 w-auto" />
            <span className="text-[9px] font-semibold tracking-[0.24em] text-white/60">
              II EDICIÓN
            </span>
          </div>
          <p className="flex items-center gap-2 font-mono text-[9px] tracking-[0.22em] text-[#9fc7d9]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#f5d50f]" aria-hidden />
            ARCHIVO PRIVADO
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[34rem] flex-1 flex-col justify-center px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9fc7d9]">
            Expediente 1959 · Urales
          </p>
          <p className="mt-3 text-[clamp(2.2rem,10vw,3.4rem)] font-black leading-[0.96] tracking-[-0.04em] text-white">
            Paso Dyatlov
          </p>
          <p className="mt-2 text-[12px] tracking-[0.14em] text-white/55">
            Comité de Investigación · PAVIMUN II Edición
          </p>

          <div className="mt-8 border border-white/12 bg-black/45 p-4 sm:p-5">
            <div className="min-h-[9.5rem] font-mono text-[11px] leading-[1.9] text-[#cfe9f3] sm:min-h-[10rem] sm:text-[12px]">
              {GATE_PASOS.map((linea, i) => (
                <p
                  key={linea}
                  className={`gate-line ${
                    i <= paso ? 'block' : 'hidden'
                  } ${i === GATE_PASOS.length - 1 ? 'text-[#f5d50f]' : ''}`}
                  style={{ animationDelay: `${i === paso ? 0.04 : 0}s` }}
                >
                  {linea}
                  {i === paso && (
                    <span aria-hidden className="ml-1 inline-block animate-pulse">
                      ▌
                    </span>
                  )}
                </p>
              ))}
            </div>
            <div className="mt-4 h-[3px] w-full overflow-hidden bg-white/10">
              <div className="gate-progress h-full bg-[#f5d50f]" />
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-white/55">
              <span>ACCESO PRIVADO</span>
              <span>EXP. 1959</span>
            </div>
          </div>
        </div>

        <div className="relative flex justify-center px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={finish}
            className="inline-flex min-h-11 items-center gap-2 px-4 text-[11px] font-semibold tracking-[0.22em] text-white/60 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
          >
            SALTAR INTRODUCCIÓN
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- secciones

function Expediente() {
  return (
    <section
      id="expediente"
      aria-labelledby="t-expediente"
      className="relative scroll-mt-16 overflow-hidden bg-[#fafaf7] px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[42rem]">
        <div className="h-[3px] w-full bg-[#f5d50f]" />
        <div className="mt-6 flex items-start justify-between gap-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
            01 · El expediente
          </p>
          <span
            aria-hidden
            className="hidden -rotate-2 border-2 border-[#b3261e]/70 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#b3261e]/80 sm:inline-block"
          >
            Expediente 1959
          </span>
        </div>
        <h2
          id="t-expediente"
          className="mt-4 text-[clamp(1.9rem,7.6vw,3.1rem)] font-black leading-[1.06] tracking-[-0.03em] text-[#1a2164] [text-wrap:balance]"
        >
          Siete expedicionarios. Una noche sin respuesta.
        </h2>
        <p className="mt-6 text-[15px] leading-[1.8] text-[#3f4652] sm:text-[17px]">
          La noche del 1 al 2 de febrero de 1959, un grupo de estudiantes y egresados del Instituto
          Politécnico de los Urales acampó en la ladera 1079, camino al monte Holatchahl. Semanas
          después, la tienda apareció vacía y cortada desde el interior; las huellas se alejaban
          hacia el bosque. El caso sigue abierto.
        </p>
        <p className="mt-4 text-[15px] leading-[1.8] text-[#3f4652] sm:text-[17px]">
          En esta mesa usted no dicta sentencia: conduce la reconstrucción de los hechos. Ordenar la
          evidencia, cuestionar los testimonios y separar lo comprobable de lo posible es el trabajo.
        </p>

        <ul className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { Icono: Fingerprint, texto: 'Evidencia física' },
            { Icono: Search, texto: 'Testimonios' },
            { Icono: Snowflake, texto: 'Hipótesis' },
          ].map(({ Icono, texto }) => (
            <li
              key={texto}
              className="flex items-center gap-3 border border-[#1a2164]/15 bg-white px-4 py-3"
            >
              <Icono className="h-4 w-4 shrink-0 text-[#1f7058]" aria-hidden />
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

function Comite() {
  return (
    <section aria-labelledby="t-comite" className="relative bg-white px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
          02 · El comité
        </p>
        <h2
          id="t-comite"
          className="mt-4 text-[clamp(1.8rem,7vw,2.8rem)] font-black leading-[1.08] tracking-[-0.03em] text-[#1a2164]"
        >
          Comité de Investigación.
        </h2>
        <p className="mt-5 text-[15px] leading-[1.8] text-[#3f4652] sm:text-[17px]">
          Durante tres días, la mesa reconstruye el incidente del paso Dyatlov: qué se sabe, qué se
          supone y qué falta por demostrar. Los delegados trabajan el caso como un expediente vivo,
          con documentos, peritajes y preguntas incómodas.
        </p>

        <ol className="mt-8 space-y-3">
          {CRONOLOGIA.map((hito) => (
            <li
              key={hito.fecha}
              className="grid grid-cols-1 gap-1.5 border-l-2 border-[#1a2164]/20 bg-[#fafaf7] px-4 py-3.5 sm:grid-cols-[11.5rem_1fr] sm:gap-4"
            >
              <span className="flex items-start gap-2 font-mono text-[10px] font-bold tracking-[0.12em] text-[#1f7058]">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {hito.fecha}
              </span>
              <span className="text-[13.5px] leading-[1.65] text-[#2b3342]">{hito.texto}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 overflow-hidden bg-[#071521] p-5 text-white sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#f5d50f]">
            La pregunta de la mesa
          </p>
          <p className="mt-3 text-[17px] font-extrabold leading-snug tracking-tight sm:text-[19px]">
            ¿Qué ocurrió en la ladera 1079 durante la noche del 1 al 2 de febrero de 1959?
          </p>
          <p className="mt-3 flex items-center gap-2 text-[11px] tracking-[0.12em] text-white/60">
            <Wind className="h-3.5 w-3.5 text-[#9fc7d9]" aria-hidden />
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
      className="relative scroll-mt-16 bg-[#fafaf7] px-5 py-16 sm:px-8 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#1a2164]/70">
          03 · La invitación
        </p>
        <h2
          id="t-invitacion"
          className="mt-4 text-[clamp(1.8rem,7vw,2.8rem)] font-black leading-[1.08] tracking-[-0.03em] text-[#1a2164]"
        >
          La invitación.
        </h2>

        <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-[#1a2164]/15 bg-[#1a2164]/15 sm:grid-cols-2">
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
            <p key={i}>{t}</p>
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
    <section
      id="respuesta"
      aria-labelledby="t-respuesta"
      className="relative scroll-mt-16 overflow-hidden bg-[#071521] px-5 py-16 text-white sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 70% 12%, rgba(62,132,162,.30) 0%, rgba(7,21,33,0) 58%), linear-gradient(180deg, rgba(7,21,33,.2) 0%, rgba(4,11,18,.75) 100%)',
        }}
      />
      <Montanas className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] w-full opacity-70" />
      {!reducir && <Nieve cantidad={14} />}

      <div className="relative mx-auto w-full max-w-[42rem]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f5d50f]">
          04 · La respuesta
        </p>
        <h2
          id="t-respuesta"
          className="mt-4 text-[clamp(1.9rem,7.4vw,3rem)] font-black leading-[1.05] tracking-[-0.03em]"
        >
          ¿Se suma a la investigación?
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
              className="group flex min-h-[72px] items-center gap-4 border border-white/25 bg-white/[0.05] px-4 py-4 transition-colors duration-200 hover:border-[#f5d50f] hover:bg-white/[0.09] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071521] sm:px-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f5d50f]/50 text-[#f5d50f]">
                {o.icono}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold tracking-tight">{o.titulo}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-white/80">
                  {o.detalle}
                </span>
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

export default function CartaInvestigacion({
  data,
  reducir,
}: {
  data: Invitacion;
  reducir: boolean;
}) {
  const [abierta, setAbierta] = useState(false);
  const [gateVisible, setGateVisible] = useState(true);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const { on: musicOn, iniciar: iniciarAudio, alternar: alternarMusica, cerrar } = useViento();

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
      iniciarAudio();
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

  const abrir = useCallback(() => {
    setAbierta(true);
    iniciarAudio();
  }, [iniciarAudio]);

  // Handoff suave: el gate se desvanece sobre la portada.
  useEffect(() => {
    if (!abierta) return;
    const id = window.setTimeout(() => setGateVisible(false), reducir ? 0 : 650);
    return () => window.clearTimeout(id);
  }, [abierta, reducir]);

  useEffect(() => {
    if (abierta) tituloRef.current?.focus({ preventScroll: true });
  }, [abierta]);

  useEffect(() => () => cerrar(), [cerrar]);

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
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-[#fafaf7] text-[#141c2e]">
      {gateVisible && (
        <div
          className={`fixed inset-0 z-50 bg-[#040b12] transition-opacity duration-500 ease-out ${
            abierta ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <GateInvestigacion onDone={abrir} reducir={reducir} />
        </div>
      )}

      {abierta && (
        <div className="page-enter relative min-h-[100dvh]">
          <a
            href="#expediente"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#f5d50f] focus:px-4 focus:py-3 focus:text-[13px] font-bold focus:text-[#0b1033]"
          >
            Saltar a la invitación
          </a>

          <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#071521]/90 backdrop-blur">
            <div className="mx-auto flex max-w-[42rem] items-center justify-between gap-3 px-5 py-2.5">
              <div className="flex items-center gap-2.5">
                <img src="/brand/pavimun-mark-yellow-512.webp" alt="PAVIMUN" className="h-6 w-auto" />
                <span className="text-[9px] font-semibold tracking-[0.24em] text-white/70">
                  II EDICIÓN
                </span>
                <span className="hidden h-3 w-px bg-white/20 sm:block" aria-hidden />
                <span className="hidden font-mono text-[9px] tracking-[0.18em] text-[#9fc7d9] sm:inline">
                  EXP. 1959
                </span>
              </div>
              <button
                type="button"
                onClick={alternarMusica}
                aria-pressed={musicOn}
                className="inline-flex h-11 w-11 items-center justify-center border border-white/25 bg-black/30 text-white/80 transition-colors hover:border-[#f5d50f] hover:text-[#f5d50f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
              >
                {musicOn ? (
                  <Volume2 className="h-4 w-4" aria-hidden />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden />
                )}
                <span className="sr-only">Sonido ambiente de la invitación</span>
              </button>
            </div>
          </header>

          <section
            aria-labelledby="t-portada"
            className="relative flex flex-col justify-start overflow-hidden bg-[#071521] px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-24 text-white sm:min-h-[100svh] sm:justify-between sm:px-8"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 78% 8%, rgba(126,190,214,.26) 0%, rgba(7,21,33,0) 52%), linear-gradient(180deg, rgba(7,21,33,0) 45%, rgba(4,11,18,.88) 100%)',
              }}
            />
            <Montanas className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] w-full opacity-80" />
            {!reducir && <Nieve cantidad={18} />}

            <div className="relative mx-auto w-full max-w-[42rem]">
              <p className="carta-reveal flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#f5d50f]">
                <Lock className="h-3 w-3" aria-hidden />
                Invitación privada · Mesa Directiva
              </p>
              <p
                className="carta-reveal mt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-[#9fc7d9]"
                style={{ animationDelay: '0.04s' }}
              >
                Expediente 1959 · Paso Dyatlov, Urales
              </p>

              <h1
                id="t-portada"
                ref={tituloRef}
                tabIndex={-1}
                style={{ animationDelay: '0.08s' }}
                className="carta-reveal mt-4 break-words text-[clamp(2.75rem,12vw,6rem)] font-black leading-[0.94] tracking-[-0.04em] [text-wrap:balance] focus:outline-none"
              >
                <span className="sr-only">Invitación privada para {data.nombre}</span>
                <span className="block" aria-hidden>
                  {primerNombre}
                </span>
                <span className="block text-white/70" aria-hidden>
                  {apellido}
                </span>
              </h1>

              <div
                className="carta-reveal mt-8 max-w-md border-l-2 border-[#f5d50f]/60 pl-4"
                style={{ animationDelay: '0.16s' }}
              >
                <p className="text-[15px] font-bold text-white sm:text-[16px]">
                  {data.cargo} · Comité de Investigación
                </p>
                <p className="mt-1 text-[13px] text-white/80">Incidente del paso Dyatlov</p>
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

              <dl
                aria-hidden
                style={{ animationDelay: '0.24s' }}
                className="carta-reveal mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-white/15 pt-5"
              >
                {[
                  ['07', 'expedicionarios'],
                  ['01', 'noche sin respuesta'],
                  ['1079', 'ladera · Urales'],
                ].map(([dato, etiqueta]) => (
                  <div key={etiqueta}>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9fc7d9]">
                      {etiqueta}
                    </dt>
                    <dd className="mt-1 font-mono text-[20px] font-bold leading-none text-white sm:text-[24px]">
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
                className="group inline-flex min-h-12 items-center gap-2 px-1 text-[11px] font-bold tracking-[0.24em] text-white/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d50f]"
              >
                VER EL EXPEDIENTE
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden
                />
              </button>
              <p className="text-right text-[10px] leading-relaxed tracking-[0.2em] text-white/70">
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
