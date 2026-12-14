import { useEffect, useState } from 'react';

/** Eventos globales de visibilidad del chrome (cabecera y botón de música). */
const HIDE_NAV = 'hide-nav';
const SHOW_NAV = 'show-nav';
const HIDE_MUSIC = 'hide-music-button';
const SHOW_MUSIC = 'show-music-button';

/**
 * Oculta la cabecera global (y opcionalmente el botón de música) mientras
 * `hidden` sea true. Restaura siempre el estado al desmontar.
 */
export function useHideNav(hidden: boolean, { hideMusicButton = false }: { hideMusicButton?: boolean } = {}) {
  useEffect(() => {
    const task = hidden ? 'hide' : 'show';
    window.dispatchEvent(new Event(task === 'hide' ? HIDE_NAV : SHOW_NAV));
    if (hideMusicButton) {
      window.dispatchEvent(new Event(task === 'hide' ? HIDE_MUSIC : SHOW_MUSIC));
    }

    return () => {
      window.dispatchEvent(new Event(SHOW_NAV));
      if (hideMusicButton) window.dispatchEvent(new Event(SHOW_MUSIC));
    };
  }, [hidden, hideMusicButton]);
}

/** Estado compartido de la cabecera: true mientras una página pide ocultarla. */
export function useNavHidden(): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const handleHide = () => setHidden(true);
    const handleShow = () => setHidden(false);
    window.addEventListener(HIDE_NAV, handleHide);
    window.addEventListener(SHOW_NAV, handleShow);
    return () => {
      window.removeEventListener(HIDE_NAV, handleHide);
      window.removeEventListener(SHOW_NAV, handleShow);
    };
  }, []);

  return hidden;
}

/** Estado compartido del botón de música global. */
export function useMusicButtonHidden(): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const handleHide = () => setHidden(true);
    const handleShow = () => setHidden(false);
    window.addEventListener(HIDE_MUSIC, handleHide);
    window.addEventListener(SHOW_MUSIC, handleShow);
    return () => {
      window.removeEventListener(HIDE_MUSIC, handleHide);
      window.removeEventListener(SHOW_MUSIC, handleShow);
    };
  }, []);

  return hidden;
}
