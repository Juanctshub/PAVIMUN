import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import Navigation from './components/Navigation';
import GlobalMusicPlayer from './components/GlobalMusicPlayer';
import SplashScreen from './components/SplashScreen';
import PageTransition from './components/PageTransition';
import PageMeta from './components/PageMeta';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DARK_LAYOUT_PATHS, inPaths } from './lib/routes';
import { useNavHidden } from './hooks/useHideNav';

// Carga inmediata de la portada del archivo (primera página que se ve).
import ArchiveFirstEdition from './pages/ArchiveFirstEdition';

// El resto se carga de forma diferida (code splitting).
const QueEsMUN = lazy(() => import('./pages/QueEsMUN'));
const StaffOrganizador = lazy(() => import('./pages/StaffOrganizador'));
const Matrices = lazy(() => import('./pages/Matrices'));
const Inscripciones = lazy(() => import('./pages/Inscripciones'));
const Reglamentos = lazy(() => import('./pages/Reglamentos'));
const Baremos = lazy(() => import('./pages/Baremos'));
const Galeria = lazy(() => import('./pages/Galeria'));
const Corte = lazy(() => import('./pages/Corte'));
const Investigacion = lazy(() => import('./pages/Investigacion'));
const Crisis = lazy(() => import('./pages/Crisis'));
const CIA = lazy(() => import('./pages/CIA'));
const ConsejoSeguridad = lazy(() => import('./pages/ConsejoSeguridad'));
const OIEA = lazy(() => import('./pages/OIEA'));
const Prensa = lazy(() => import('./pages/Prensa'));
const MinistryOfTruth = lazy(() => import('./pages/MinistryOfTruth'));
const MesaConsejo = lazy(() => import('./pages/MesaConsejo'));
const MesaInvestigacion = lazy(() => import('./pages/MesaInvestigacion'));
const MesaCorte = lazy(() => import('./pages/MesaCorte'));
const MesaCrisis = lazy(() => import('./pages/MesaCrisis'));
const MesaPrensa = lazy(() => import('./pages/MesaPrensa'));
const MesaCIA = lazy(() => import('./pages/MesaCIA'));
const MesaOIEA = lazy(() => import('./pages/MesaOIEA'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent() {
  const location = useLocation();
  const hideNavSpacing = useNavHidden();

  // Rutas oscuras: nav superpuesta (sin padding superior) y fondo oscuro.
  const isDarkLayout = inPaths(location.pathname, DARK_LAYOUT_PATHS);

  return (
    <>
      <ScrollToTop />
      <a href="#contenido-principal" className="skip-link">Saltar al contenido</a>
      <PageMeta />
      <Navigation />
      <GlobalMusicPlayer />
      <main id="contenido-principal" tabIndex={-1} className={`transition-all duration-500 ease-in-out ${hideNavSpacing || isDarkLayout ? "" : "pt-[72px]"} ${isDarkLayout ? "bg-[#020202]" : "bg-white"}`}>
        <Suspense fallback={null}>
          <ErrorBoundary>
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Navigate to="/i-edicion" replace />} />
                <Route path="/i-edicion" element={<PageTransition><ArchiveFirstEdition /></PageTransition>} />
                <Route path="/i-edicion/que-es-mun" element={<PageTransition><QueEsMUN /></PageTransition>} />
                <Route path="/i-edicion/staff" element={<PageTransition><StaffOrganizador /></PageTransition>} />
                <Route path="/i-edicion/matrices" element={<PageTransition><Matrices /></PageTransition>} />
                <Route path="/i-edicion/inscripciones" element={<PageTransition><Inscripciones /></PageTransition>} />
                <Route path="/i-edicion/reglamentos" element={<PageTransition><Reglamentos /></PageTransition>} />
                <Route path="/i-edicion/baremos" element={<PageTransition><Baremos /></PageTransition>} />
                <Route path="/i-edicion/galeria" element={<PageTransition><Galeria /></PageTransition>} />
                <Route path="/i-edicion/corte" element={<PageTransition><Corte /></PageTransition>} />
                <Route path="/i-edicion/corte/mesa" element={<PageTransition><MesaCorte /></PageTransition>} />
                <Route path="/i-edicion/investigacion" element={<PageTransition><Investigacion /></PageTransition>} />
                <Route path="/i-edicion/investigacion/mesa" element={<PageTransition><MesaInvestigacion /></PageTransition>} />
                <Route path="/i-edicion/crisis" element={<PageTransition><Crisis /></PageTransition>} />
                <Route path="/i-edicion/crisis/mesa" element={<PageTransition><MesaCrisis /></PageTransition>} />
                <Route path="/i-edicion/cia" element={<PageTransition><CIA /></PageTransition>} />
                <Route path="/i-edicion/cia/mesa" element={<PageTransition><MesaCIA /></PageTransition>} />
                <Route path="/i-edicion/consejo-seguridad" element={<PageTransition><ConsejoSeguridad /></PageTransition>} />
                <Route path="/i-edicion/consejo-seguridad/mesa" element={<PageTransition><MesaConsejo /></PageTransition>} />
                <Route path="/i-edicion/oiea" element={<PageTransition><OIEA /></PageTransition>} />
                <Route path="/i-edicion/oiea/mesa" element={<PageTransition><MesaOIEA /></PageTransition>} />
                <Route path="/i-edicion/prensa" element={<PageTransition><Prensa /></PageTransition>} />
                <Route path="/i-edicion/prensa/mesa" element={<PageTransition><MesaPrensa /></PageTransition>} />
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
  const [showSplash, setShowSplash] = useState(() => {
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
