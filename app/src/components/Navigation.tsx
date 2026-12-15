import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Menu } from 'lucide-react';
import GooeyNav from './GooeyNav';
import MobileMenu from './MobileMenu';
import {
  I_EDICION_URL,
  INSCRIPCIONES_PATH,
  SECTION_NAV,
} from '../lib/routes';
import { useNavHidden } from '../hooks/useHideNav';

/**
 * Masthead PAVIMUN · II Edición
 * Escritorio: marca centrada arriba + navegación centrada debajo (GooeyNav + CTA).
 * Móvil: marca + botón Menú; drawer lateral accesible (Radix Dialog).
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

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b bg-pavi-paper/95 backdrop-blur-md transition-shadow duration-300 ${
          scrolled
            ? 'border-pavi-line shadow-[0_8px_24px_rgba(11,16,51,0.06)]'
            : 'border-transparent'
        }`}
      >
        <div className="pavi-container">
          {/* Escritorio: emblema + navegación + CTA, todo centrado en una fila */}
          <div className="hidden h-[72px] items-center justify-center gap-3 lg:flex">
            <Link
              to="/"
              aria-label="PAVIMUN — Inicio"
              className="flex h-11 w-11 shrink-0 items-center justify-center transition-opacity hover:opacity-80 focus-visible:outline-none"
            >
              <img
                src="/brand/pavimun-mark-blue-256.webp"
                alt=""
                className="h-11 w-11 object-contain"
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
              className="inline-flex items-center gap-2 rounded-xl bg-pavi-navy px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(26,33,100,0.18)] transition-colors hover:bg-pavi-navy-deep focus-visible:outline-none"
            >
              Inscripciones
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Móvil: emblema centrado + botón Menú */}
          <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:hidden">
            <span aria-hidden="true" />
            <Link
              to="/"
              aria-label="PAVIMUN — Inicio"
              className="col-start-2 justify-self-center transition-opacity hover:opacity-80 focus-visible:outline-none"
            >
              <img
                src="/brand/pavimun-mark-blue-256.webp"
                alt=""
                className="h-10 w-10 object-contain"
              />
            </Link>
            <button
              type="button"
              id="menu-movil-trigger"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
              aria-controls="menu-movil"
              className="col-start-3 inline-flex h-10 items-center gap-2 justify-self-end rounded-lg border border-pavi-line bg-white px-3.5 text-sm font-semibold text-pavi-navy transition-colors hover:border-pavi-navy/30 focus-visible:outline-none"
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
