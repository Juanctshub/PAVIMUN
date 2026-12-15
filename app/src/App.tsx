import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import Navigation from './components/Navigation';
import GlobalMusicPlayer from './components/GlobalMusicPlayer';
import SplashScreen from './components/SplashScreen';
import PageTransition from './components/PageTransition';
import PageMeta from './components/PageMeta';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DARK_LAYOUT_PATHS, I_EDICION_SITE_URL, inPaths } from './lib/routes';
import { useNavHidden } from './hooks/useHideNav';

// Eagerly load Home (first page users see)
import Home from './pages/Home';

// Lazy load the rest (la I Edición vive en su propio proyecto).
const Banco = lazy(() => import('./pages/Banco'));
const MinistryOfTruth = lazy(() => import('./pages/MinistryOfTruth'));
const Proximamente = lazy(() => import('./pages/Proximamente'));
// Privada: solo se llega con el token exacto, fuera del menú y con noindex.
const CartaInvitacion = lazy(() => import('./pages/CartaInvitacion'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** Rutas privadas: sin menú, sin reproductor global y sin splash. */
function esRutaPrivada(pathname: string) {
  return pathname === '/carta' || pathname.startsWith('/carta/');
}

/** Enlaces antiguos /i-edicion/* → proyecto de la I Edición. */
function IEdicionRedirect() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    window.location.replace(`${I_EDICION_SITE_URL}${pathname}${search}${hash}`);
  }, [pathname, search, hash]);
  return null;
}

function AppContent() {
  const location = useLocation();
  const privada = esRutaPrivada(location.pathname);
  const hideNavSpacing = useNavHidden();

  // Rutas oscuras: nav superpuesta (sin padding superior) y fondo oscuro.
  const isDarkLayout = inPaths(location.pathname, DARK_LAYOUT_PATHS);

  return (
    <>
      <ScrollToTop />
      <a href="#contenido-principal" className="skip-link">Saltar al contenido</a>
      {!privada && <PageMeta />}
      {!privada && <Navigation />}
      {!privada && <GlobalMusicPlayer />}
      <main id="contenido-principal" tabIndex={-1} className={`transition-all duration-500 ease-in-out ${privada || hideNavSpacing ? "" : "pt-16 lg:pt-[72px]"} ${isDarkLayout || privada ? "bg-[#020202]" : "bg-white"}`}>
        <Suspense fallback={null}>
          <ErrorBoundary>
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                <Route path="/comites" element={<PageTransition><Proximamente title="Comités" description="Aquí reuniremos los comités de la II Edición con sus temas, mesas directivas y documentos oficiales." /></PageTransition>} />
                <Route path="/cronograma" element={<PageTransition><Proximamente title="Cronograma" description="Las fechas, sedes y actividades de la II Edición, del 20 al 22 de marzo de 2026." /></PageTransition>} />
                <Route path="/reglamentos" element={<PageTransition><Proximamente title="Reglamentos" description="Reglamento general, guías de comité y documentos oficiales de la II Edición." /></PageTransition>} />
                <Route path="/galeria" element={<PageTransition><Proximamente title="Galería" description="Los momentos de PAVIMUN: apertura, sesiones, premiación y equipo." /></PageTransition>} />
                <Route path="/inscripciones" element={<PageTransition><Proximamente title="Inscripciones" description="Requisitos, cuotas y formulario de inscripción para delegados de la II Edición." /></PageTransition>} />
                <Route path="/banco" element={<PageTransition><Banco /></PageTransition>} />
                <Route path="/i-edicion/*" element={<IEdicionRedirect />} />
                <Route path="/carta/:token" element={<CartaInvitacion />} />
                <Route path="/carta" element={<CartaInvitacion />} />
                <Route path="*" element={<PageTransition><MinistryOfTruth /></PageTransition>} />
              </Routes>
          </ErrorBoundary>
        </Suspense>
      </main>
    </>
  );
}

const SPLASH_KEY = 'pavimun-splash';

function Shell() {
  const { pathname } = useLocation();
  const [showSplash, setShowSplash] = useState(() => {
    if (esRutaPrivada(pathname)) return false;
    try {
      return !window.sessionStorage.getItem(SPLASH_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!showSplash) return;
    try {
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // sessionStorage no disponible: el splash se muestra una vez por carga
    }
  }, [showSplash]);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      <div className={`w-full overflow-x-hidden min-h-screen transition-colors duration-700 ${showSplash ? 'opacity-0' : 'opacity-100'}`}>
        <AppContent />
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <Shell />
    </Router>
  );
}

export default App;
