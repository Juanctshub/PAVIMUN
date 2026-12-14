/**
 * Fuente única de rutas públicas de PAVIMUN.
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

export const COMMITTEES: readonly CommitteeRoute[] = [
  { path: '/i-edicion/corte', mesaPath: '/i-edicion/corte/mesa', label: 'Corte', title: 'Corte Internacional de Justicia' },
  { path: '/i-edicion/investigacion', mesaPath: '/i-edicion/investigacion/mesa', label: 'Investigación', title: 'Investigación' },
  { path: '/i-edicion/crisis', mesaPath: '/i-edicion/crisis/mesa', label: 'Crisis', title: 'Crisis' },
  { path: '/i-edicion/cia', mesaPath: '/i-edicion/cia/mesa', label: 'CIA', title: 'CIA' },
  { path: '/i-edicion/consejo-seguridad', mesaPath: '/i-edicion/consejo-seguridad/mesa', label: 'Consejo de Seguridad', title: 'Consejo de Seguridad' },
  { path: '/i-edicion/oiea', mesaPath: '/i-edicion/oiea/mesa', label: 'OIEA', title: 'OIEA' },
  { path: '/i-edicion/prensa', mesaPath: '/i-edicion/prensa/mesa', label: 'Prensa', title: 'Prensa' },
];

/** Menú principal (además de los comités). */
export const MAIN_NAV = [
  { path: '/', label: 'Inicio' },
  { path: '/i-edicion', label: 'I Edición' },
  { path: '/banco', label: 'Economía' },
] as const;

/** Rutas con fondo oscuro: main, overlay de transición y cabecera transparente. */
export const DARK_LAYOUT_PATHS = ['/i-edicion', '/banco'] as const;

/** Rutas que silencian la música global: comités, sus mesas y el banco. */
export const MUSIC_OFF_ROUTES: readonly string[] = [
  ...COMMITTEES.flatMap((c) => [c.path, c.mesaPath]),
  '/banco',
];

/** Título propio por ruta (PageMeta). La portada ya viene en index.html. */
export const ROUTE_TITLES: Record<string, string> = {
  '/': 'PAVIMUN II Edición · Colegio Pablo VI',
  '/i-edicion': 'I Edición · Archivo',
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
  '/banco': 'El Banco',
};

/** true si `pathname` es `base` o una ruta hija suya. */
export function matchesPath(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** true si `pathname` coincide con alguna ruta de la lista (o es hija). */
export function inPaths(pathname: string, paths: readonly string[]): boolean {
  return paths.some((p) => matchesPath(pathname, p));
}
