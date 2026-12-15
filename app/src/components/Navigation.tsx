import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Instagram, Menu } from 'lucide-react';
import GooeyNav from './GooeyNav';
import MobileMenu from './MobileMenu';
import {
  DARK_LAYOUT_PATHS,
  INSTAGRAM_URL,
  I_EDICION_URL,
  INSCRIPCIONES_PATH,
  SECTION_NAV,
  inPaths,
} from '../lib/routes';
import { useNavHidden } from '../hooks/useHideNav';

/**
 * Navbar PAVIMUN · II Edición
 * · Páginas claras: cabecera papel + emblema azul.
 * · Páginas oscuras (p. ej. /banco): arriba la cabecera es transparente y el
 *   emblema hace crossfade a la versión blanca; al hacer scroll vuelve el
 *   papel y el emblema azul con una transición corta.
 */
const Navigation = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHidden = useNavHidden();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isHidden) return null;

  const navItems = [
    ...SECTION_NAV.map((item) => ({ label: item.label, href: item.path })),
    {
      label: 'I Edición',
      href: I_EDICION_URL,
      icon: <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];
  const activeIndex = SECTION_NAV.findIndex((item) => item.path === pathname);

  // Sobre fondo oscuro (cabecera transparente) el emblema pasa a blanco.
  const overDark = inPaths(pathname, DARK_LAYOUT_PATHS) && !scrolled;

  const iconButtonClass = overDark
    ? 'border-white/25 bg-white/10 text-white hover:border-white/50 hover:bg-white/20'
    : 'border-pavi-line bg-white text-pavi-navy hover:border-pavi-navy/30 hover:text-pavi-green';

  const ctaClass = overDark
    ? 'bg-white text-pavi-navy hover:bg-pavi-paper'
    : 'bg-pavi-navy text-white hover:bg-pavi-navy-deep';

  const menuButtonClass = overDark
    ? 'border-white/25 bg-white/10 text-white hover:border-white/50'
    : 'border-pavi-line bg-white text-pavi-navy hover:border-pavi-navy/30';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          overDark
            ? 'border-transparent bg-transparent'
            : `bg-pavi-paper/95 backdrop-blur-md ${
                scrolled
                  ? 'border-pavi-line/80 shadow-[0_8px_24px_rgba(11,16,51,0.06)]'
                  : 'border-transparent'
              }`
        }`}
      >
        <div className="pavi-container">
          {/* Escritorio: emblema + navegación + CTA + Instagram, todo centrado */}
          <div className="hidden h-[72px] items-center justify-center gap-3 lg:flex">
            <Link
              to="/"
              aria-label="PAVIMUN — Inicio"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center transition-opacity hover:opacity-80 focus-visible:outline-none"
            >
              <img
                src="/brand/pavimun-mark-blue-256.webp"
                alt=""
                className={`absolute h-11 w-11 object-contain transition-opacity duration-300 ${
                  overDark ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <img
                src="/brand/pavimun-mark-white-256.webp"
                alt=""
                className={`absolute h-11 w-11 object-contain transition-opacity duration-300 ${
                  overDark ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </Link>

            <GooeyNav
              aria-label="Navegación principal"
              items={navItems}
              value={activeIndex}
              size="md"
              activeColor="#1a2164"
              activeLabelColor="#ffffff"
              radius={12}
              separation={18}
            />

            <Link
              to={INSCRIPCIONES_PATH}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-[0_8px_24px_rgba(11,16,51,0.14)] transition-colors focus-visible:outline-none ${ctaClass}`}
            >
              Inscripciones
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de PAVIMUN"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none ${iconButtonClass}`}
            >
              <Instagram className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
          </div>

          {/* Móvil: Instagram (izq) · emblema (centro) · Menú (der) */}
          <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:hidden">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de PAVIMUN"
              className={`col-start-1 inline-flex h-10 w-10 items-center justify-center justify-self-start rounded-lg border transition-colors focus-visible:outline-none ${iconButtonClass}`}
            >
              <Instagram className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>

            <Link
              to="/"
              aria-label="PAVIMUN — Inicio"
              className="relative col-start-2 flex h-10 w-10 items-center justify-center justify-self-center transition-opacity hover:opacity-80 focus-visible:outline-none"
            >
              <img
                src="/brand/pavimun-mark-blue-256.webp"
                alt=""
                className={`absolute h-10 w-10 object-contain transition-opacity duration-300 ${
                  overDark ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <img
                src="/brand/pavimun-mark-white-256.webp"
                alt=""
                className={`absolute h-10 w-10 object-contain transition-opacity duration-300 ${
                  overDark ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </Link>

            <button
              type="button"
              id="menu-movil-trigger"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
              aria-controls="menu-movil"
              className={`col-start-3 inline-flex h-10 items-center gap-2 justify-self-end rounded-lg border px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none ${menuButtonClass}`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              Menú
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={open} onOpenChange={setOpen} />
    </>
  );
};

export default Navigation;
