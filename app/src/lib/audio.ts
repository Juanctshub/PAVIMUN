/**
 * Utilidades de audio compartidas: gesto único del usuario y fades seguros.
 * Política: el audio solo arranca después de un gesto (click, toque o tecla),
 * nunca por autoplay silencioso; los errores del navegador se ignoran.
 */

let gestureSeen = false;

if (typeof window !== 'undefined') {
  const markGesture = () => {
    gestureSeen = true;
  };
  window.addEventListener('pointerdown', markGesture, { once: true, capture: true });
  window.addEventListener('keydown', markGesture, { once: true, capture: true });
}

/**
 * Ejecuta `cb` de inmediato si ya hubo un gesto del usuario, o en el primer
 * gesto que ocurra. Devuelve una función para cancelar la espera.
 */
export function onFirstGesture(cb: () => void): () => void {
  if (gestureSeen) {
    cb();
    return () => undefined;
  }

  const cleanup = () => {
    window.removeEventListener('pointerdown', handler, true);
    window.removeEventListener('keydown', handler, true);
  };
  const handler = () => {
    cleanup();
    cb();
  };

  window.addEventListener('pointerdown', handler, { capture: true, once: true });
  window.addEventListener('keydown', handler, { capture: true, once: true });
  return cleanup;
}

/**
 * Sube o baja el volumen de `audio` hasta `target` en `durationMs`.
 * Devuelve una función para detener el fade antes de que termine.
 */
export function fadeAudio(audio: HTMLAudioElement, target: number, durationMs: number, stepMs = 80): () => void {
  const from = audio.volume;
  const steps = Math.max(1, Math.round(durationMs / stepMs));
  const delta = (target - from) / steps;
  let i = 0;

  const id = setInterval(() => {
    i += 1;
    const next = i >= steps ? target : from + delta * i;
    audio.volume = Math.min(1, Math.max(0, next));
    if (i >= steps) clearInterval(id);
  }, stepMs);

  return () => clearInterval(id);
}
