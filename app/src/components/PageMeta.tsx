import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTE_TITLES } from '../lib/routes';

const SUFIJO = 'PAVIMUN II Edición';

/**
 * Actualiza `document.title` en cada cambio de ruta. Se monta una sola vez en
 * App y se salta las rutas privadas, que manejan su propio título y robots.
 */
export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const base = ROUTE_TITLES[pathname];
    document.title = base ? (pathname === '/' ? base : `${base} · ${SUFIJO}`) : SUFIJO;
  }, [pathname]);

  return null;
}
