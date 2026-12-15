import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMMITTEES, DARK_LAYOUT_PATHS, MAIN_NAV, inPaths } from '../lib/routes';
import { useNavHidden } from '../hooks/useHideNav';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHidden = useNavHidden();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reseteo de UI al cambiar de ruta
    setIsOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const isActive = (path: string) => location.pathname === path;

  // Rutas oscuras: cabecera transparente sobre fondo oscuro, texto blanco.
  const isDarkPage = inPaths(location.pathname, DARK_LAYOUT_PATHS);
  const forceWhite = isDarkPage;

  // Dynamic classes
  const textColorClass = forceWhite ? 'text-white' : 'text-[#1a237e]';
  const iconColorClass = forceWhite ? 'text-white' : 'text-[#1a237e]';
  const burgerBgClass = forceWhite ? 'bg-white' : 'bg-[#1a237e]';
  const burgerHoverClass = forceWhite ? 'hover:bg-white/10' : 'hover:bg-black/[0.04]';

  const headerBgClass = (scrolled || isOpen)
    ? (isDarkPage
        ? (location.pathname === '/banco' ? 'bg-[#1a1a1a]/80 backdrop-blur-md shadow-lg border-b border-[#b89456]/20' : 'bg-[#050505]/90 backdrop-blur-md shadow-lg border-b border-white/10')
        : 'bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]')
    : 'bg-transparent';

  if (isHidden) return null;

  return (
    <>
      {/* Fixed Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${headerBgClass}`}
        style={{
          borderBottom: scrolled && !isDarkPage
            ? '1px solid rgba(0, 0, 0, 0.06)'
            : '',
        }}
      >
        <div className="pavi-container">
          <div className="flex items-center justify-between h-[72px]">
            {/* Logo */}
            <Link
              to="/i-edicion"
              className="flex items-center gap-3 transition-all duration-300 hover:opacity-80 active:scale-[0.97] cursor-pointer"
            >
              <img
                src={isDarkPage ? '/brand/pavimun-mark-white-256.webp' : '/brand/pavimun-mark-blue-256.webp'}
                alt="PAVIMUN"
                className="h-12 w-12 object-contain"
              />
              <span className={`hidden sm:block text-sm font-bold tracking-tight transition-colors duration-500 ${textColorClass}`}>
                PAVIMUN
              </span>
            </Link>

            {/* Right side — Instagram + Menu */}
            <div className="flex items-center gap-1.5">
              {/* Instagram Link */}
              <a
                href="https://www.instagram.com/pavimun_/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 group hover:bg-[#E1306C]/[0.08] active:bg-[#E1306C]/[0.12]"
                aria-label="Instagram de PAVIMUN"
              >
                <svg
                  className={`w-[18px] h-[18px] transition-colors duration-500 group-hover:text-[#E1306C] ${iconColorClass}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
                </svg>
              </a>

              {/* Hamburger Menu Button */}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 ${burgerHoverClass}`}
                aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={isOpen}
                aria-controls="menu-principal"
              >
                <div className="flex flex-col items-center justify-center w-5 h-4 relative">
                  <span
                    className={`absolute w-5 h-[1.5px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? `rotate-45 top-[7px] ${isDarkPage ? 'bg-white' : 'bg-[#1a237e]'}` : `top-[1px] ${burgerBgClass}`}`}
                  />
                  <span
                    className={`absolute w-5 h-[1.5px] rounded-full transition-all duration-300 top-[7px] ${isOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'} ${burgerBgClass}`}
                  />
                  <span
                    className={`absolute w-5 h-[1.5px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? `-rotate-45 top-[7px] ${isDarkPage ? 'bg-white' : 'bg-[#1a237e]'}` : `top-[13px] ${burgerBgClass}`}`}
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full Screen Menu Overlay */}
      <div
        id="menu-principal"
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-40 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
          }`}
        style={{ top: '72px' }}
      >
        {/* Background */}
        <div
          className={`absolute inset-0 ${isDarkPage ? 'bg-[#050505]/[0.97]' : 'bg-white/[0.97]'} backdrop-blur-2xl transition-all duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'
            }`}
        />

        {/* Content */}
        <div className="relative h-full overflow-y-auto pb-20">
          <div className="pavi-container py-8 max-w-lg mx-auto">
            {/* Main nav items */}
            <nav className="flex flex-col gap-0.5 mb-8">
              {MAIN_NAV.map((item, index) => {
                const itemClass = `text-lg font-semibold py-3.5 px-6 rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
                  } ${!item.external && isActive(item.path)
                    ? (isDarkPage ? 'text-black bg-white' : 'text-white bg-[#1a237e]')
                    : (isDarkPage ? 'text-white hover:bg-white/10' : 'text-[#1a237e] hover:bg-[#1a237e]/[0.05]')
                  }`;
                const itemStyle = {
                  transitionDelay: isOpen ? `${index * 30 + 50}ms` : '0ms',
                };
                return item.external ? (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsOpen(false)}
                    className={itemClass}
                    style={itemStyle}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={itemClass}
                    style={itemStyle}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Divider */}
            <div
              className={`h-[1px] bg-gradient-to-r from-transparent ${isDarkPage ? 'via-white/10' : 'via-[#1a237e]/10'} to-transparent mx-6 mb-6 transition-all duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'
                }`}
              style={{ transitionDelay: isOpen ? '300ms' : '0ms' }}
            />

            {/* Committees label */}
            <p
              className={`text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 px-6 mb-3 transition-all duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'
                }`}
              style={{ transitionDelay: isOpen ? '320ms' : '0ms' }}
            >
              Comités
            </p>

            {/* Committee items */}
            <nav className="flex flex-col gap-0.5">
              {COMMITTEES.map((item, index) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`text-base font-semibold py-3 px-6 rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-4'
                    } ${isActive(item.path)
                      ? (isDarkPage ? 'text-black bg-white' : 'text-white bg-[#2e7d32]')
                      : (isDarkPage ? 'text-white/70 hover:bg-white/10' : 'text-[#1a237e]/70 hover:bg-[#1a237e]/[0.04]')
                    }`}
                  style={{
                    transitionDelay: isOpen ? `${index * 30 + 340}ms` : '0ms',
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Footer Info */}
            <div
              className={`mt-12 pt-8 text-center transition-all duration-700 ease-out ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
              style={{ transitionDelay: isOpen ? '600ms' : '0ms' }}
            >
              <div className={`h-[1px] bg-gradient-to-r from-transparent ${isDarkPage ? 'via-white/10' : 'via-[#1a237e]/10'} to-transparent mb-8`} />
              <img
                src="/images/colegio-logo.jpg"
                alt="Colegio Pablo VI"
                className="h-12 w-auto mx-auto object-contain mb-3 opacity-40"
              />
              <p className={`${isDarkPage ? 'text-white/50' : 'text-[#1a237e]/50'} font-semibold text-xs tracking-[0.05em]`}>Colegio Pablo VI</p>
              <p className="text-gray-300 text-[10px] mt-1 tracking-[0.15em] uppercase">
                PAVIMUN · I Edición
              </p>
              <p className={`text-[8px] font-bold uppercase tracking-widest mt-6 ${isDarkPage ? 'text-white/20' : 'text-[#1a237e]/20'}`}>
                Creador por Samuel Agreda (@fotagreda)
              </p>
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

export default Navigation;
