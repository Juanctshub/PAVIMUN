/**
 * Fuente única de rutas públicas de la I Edición (sitio de archivo).
 * App (layout), Navigation, PageMeta, PageTransition y GlobalMusicPlayer leen de aquí.
 */

export type CommitteeRoute = {
  /** Ruta de la página del comité. */
  path: string;
  /** Ruta de la mesa directiva del comité. */
  mesaPath: string;
  /** Etiqueta corta para el menú. */
  label: string;
  /** Título completo para metadatos. */
  title: string;
};

export type NavItem = {
  path: string;
  label: string;
  /** true si apunta a otro sitio (se renderiza con <a href>). */
  external?: boolean;
};

export const MAIN_SITE_URL = 'https://pavimun.vercel.app';

export const COMMITTEES: readonly CommitteeRoute[] = [
  { path: '/i-edicion/corte', mesaPath: '/i-edicion/corte/mesa', label: 'Corte', title: 'Corte Internacional de Justicia' },
  { path: '/i-edicion/investigacion', mesaPath: '/i-edicion/investigacion/mesa', label: 'Investigación', title: 'Investigación' },
  { path: '/i-edicion/crisis', mesaPath: '/i-edicion/crisis/mesa', label: 'Crisis', title: 'Crisis' },
  { path: '/i-edicion/cia', mesaPath: '/i-edicion/cia/mesa', label: 'CIA', title: 'CIA' },
  { path: '/i-edicion/consejo-seguridad', mesaPath: '/i-edicion/consejo-seguridad/mesa', label: 'Consejo de Seguridad', title: 'Consejo de Seguridad' },
  { path: '/i-edicion/oiea', mesaPath: '/i-edicion/oiea/mesa', label: 'OIEA', title: 'OIEA' },
  { path: '/i-edicion/prensa', mesaPath: '/i-edicion/prensa/mesa', label: 'Prensa', title: 'Prensa' },
];

/** Menú principal: Inicio (archivo), II Edición (sitio principal) y Economía (sitio principal). */
export const MAIN_NAV: readonly NavItem[] = [
  { path: '/i-edicion', label: 'Inicio' },
  { path: `${MAIN_SITE_URL}/`, label: 'II Edición', external: true },
  { path: `${MAIN_SITE_URL}/banco`, label: 'Economía', external: true },
];

/** Rutas con fondo oscuro: main, overlay de transición y cabecera transparente. */
export const DARK_LAYOUT_PATHS = ['/i-edicion'] as const;

/**
 * La portada nueva del archivo (/i-edicion) usa layout claro.
 * Todas las demás rutas /i-edicion/* conservan el layout oscuro original
 * (incluidas las pantallas de carga de cada comité, que no se tocan).
 */
export function isDarkLayoutPath(pathname: string): boolean {
  if (pathname === '/i-edicion') return false;
  return inPaths(pathname, DARK_LAYOUT_PATHS);
}

/** Rutas que silencian la música global: comités y sus mesas. */
export const MUSIC_OFF_ROUTES: readonly string[] = [
  ...COMMITTEES.flatMap((c) => [c.path, c.mesaPath]),
];

/** Título propio por ruta (PageMeta). */
export const ROUTE_TITLES: Record<string, string> = {
  '/': 'Archivo',
  '/i-edicion': 'Archivo',
  '/i-edicion/que-es-mun': '¿Qué es MUN?',
  '/i-edicion/staff': 'Staff Organizador',
  '/i-edicion/matrices': 'Matrices',
  '/i-edicion/inscripciones': 'Inscripciones',
  '/i-edicion/reglamentos': 'Reglamentos y documentos',
  '/i-edicion/baremos': 'Baremos',
  '/i-edicion/galeria': 'Galería',
  ...Object.fromEntries(
    COMMITTEES.flatMap((c): [string, string][] => [
      [c.path, c.title],
      [c.mesaPath, `Mesa · ${c.title}`],
    ]),
  ),
};

/** true si `pathname` es `base` o una ruta hija suya. */
export function matchesPath(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** true si `pathname` coincide con alguna ruta de la lista (o es hija). */
export function inPaths(pathname: string, paths: readonly string[]): boolean {
  return paths.some((p) => matchesPath(pathname, p));
}
