/**
 * Fuente única de rutas públicas del sitio principal (PAVIMUN II Edición).
 * La I Edición (archivo, comités y mesas) vive en su propio proyecto.
 */

export type NavItem = {
  path: string;
  label: string;
  /** true si apunta a otro sitio (se renderiza con <a href>). */
  external?: boolean;
};

/** Proyecto independiente de la I Edición. */
export const I_EDICION_SITE_URL = 'https://pavimun-i-edicion.vercel.app';
export const I_EDICION_URL = `${I_EDICION_SITE_URL}/i-edicion`;

/** Menú principal del sitio. */
export const MAIN_NAV: readonly NavItem[] = [
  { path: '/', label: 'Inicio' },
  { path: I_EDICION_URL, label: 'I Edición', external: true },
  { path: '/banco', label: 'Economía' },
];

/** Rutas con fondo oscuro: main, overlay de transición y cabecera transparente. */
export const DARK_LAYOUT_PATHS = ['/banco'] as const;

/** Rutas que silencian la música global. */
export const MUSIC_OFF_ROUTES: readonly string[] = ['/banco'];

/** Título propio por ruta (PageMeta). La portada ya viene en index.html. */
export const ROUTE_TITLES: Record<string, string> = {
  '/': 'PAVIMUN II Edición · Colegio Pablo VI',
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
