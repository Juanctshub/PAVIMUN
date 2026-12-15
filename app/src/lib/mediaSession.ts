/**
 * Metadatos para el reproductor multimedia del sistema (Chrome/Android, etc.):
 * muestra el emblema PAVIMUN grande y sin fondo en la tarjeta de reproducción.
 */
export function setMediaSessionMetadata(
  title: string,
  artist = 'PAVIMUN · II Edición',
  album = 'PAVIMUN II Edición',
): void {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
  if (typeof MediaMetadata === 'undefined') return;
  try {
    const origin = window.location.origin;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist,
      album,
      artwork: [
        { src: `${origin}/brand/pavimun-artwork-512.png`, sizes: '512x512', type: 'image/png' },
        { src: `${origin}/brand/pavimun-artwork-1024.webp`, sizes: '1024x1024', type: 'image/webp' },
      ],
    });
  } catch {
    // Sin soporte o bloqueado: no es crítico.
  }
}
