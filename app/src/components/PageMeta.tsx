import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SUFIJO = 'PAVIMUN II Edición';

/** Título propio por ruta. La portada ya viene en index.html. */
const TITULOS: Record<string, string> = {
  '/': 'PAVIMUN II Edición · Colegio Pablo VI',
  '/i-edicion': 'I Edición · Archivo',
  '/i-edicion/que-es-mun': '¿Qué es MUN?',
  '/i-edicion/staff': 'Staff Organizador',
  '/i-edicion/matrices': 'Matrices',
  '/i-edicion/inscripciones': 'Inscripciones',
  '/i-edicion/reglamentos': 'Reglamentos y documentos',
  '/i-edicion/baremos': 'Baremos',
  '/i-edicion/galeria': 'Galería',
  '/i-edicion/corte': 'Corte Internacional de Justicia',
  '/i-edicion/corte/mesa': 'Mesa · Corte Internacional de Justicia',
  '/i-edicion/investigacion': 'Investigación',
  '/i-edicion/investigacion/mesa': 'Mesa · Investigación',
  '/i-edicion/crisis': 'Crisis',
  '/i-edicion/crisis/mesa': 'Mesa · Crisis',
  '/i-edicion/cia': 'CIA',
  '/i-edicion/cia/mesa': 'Mesa · CIA',
  '/i-edicion/consejo-seguridad': 'Consejo de Seguridad',
  '/i-edicion/consejo-seguridad/mesa': 'Mesa · Consejo de Seguridad',
  '/i-edicion/oiea': 'OIEA',
  '/i-edicion/oiea/mesa': 'Mesa · OIEA',
  '/i-edicion/prensa': 'Prensa',
  '/i-edicion/prensa/mesa': 'Mesa · Prensa',
  '/pavi-top-stars': 'PAVI Top Stars',
  '/banco': 'El Banco',
};

/**
 * Actualiza `document.title` en cada cambio de ruta. Se monta una sola vez en
 * App y se salta las rutas privadas, que manejan su propio título y robots.
 */
export default function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const base = TITULOS[pathname];
    document.title = base ? (pathname === '/' ? base : `${base} · ${SUFIJO}`) : SUFIJO;
  }, [pathname]);

  return null;
}
