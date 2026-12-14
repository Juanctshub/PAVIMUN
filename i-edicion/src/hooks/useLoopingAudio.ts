import { useEffect } from 'react';
import type { RefObject } from 'react';
import { fadeAudio, onFirstGesture } from '../lib/audio';

type LoopingAudioOptions = {
  /** Volumen final (0-1). */
  volume: number;
  /** Duración del fade-in en ms. */
  fadeMs?: number;
};

/**
 * Audio en bucle para una página: arranca solo tras un gesto del usuario,
 * entra con fade-in, reintenta en el siguiente gesto si el navegador lo
 * bloquea y se pausa/reinicia al desmontar.
 */
export function useLoopingAudio(
  audioRef: RefObject<HTMLAudioElement | null>,
  { volume, fadeMs = 2400 }: LoopingAudioOptions,
) {
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let cancelGesture: (() => void) | null = null;
    let stopFade: (() => void) | null = null;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          if (cancelled) return;
          stopFade?.();
          stopFade = fadeAudio(audio, volume, fadeMs);
        })
        .catch(() => {
          // Bloqueado: esperar al siguiente gesto del usuario.
          if (!cancelled) cancelGesture = onFirstGesture(start);
        });
    };

    cancelGesture = onFirstGesture(start);

    return () => {
      cancelled = true;
      cancelGesture?.();
      stopFade?.();
      audio.pause();
      audio.currentTime = 0;
    };
  }, [audioRef, volume, fadeMs]);
}
