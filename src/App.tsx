import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { EngineModeProvider } from './context/ThemeModeContext';
import { StoreProvider } from './context/StoreContext';
import { ShaderBackground } from './components/ShaderBackground';
import { MagneticCursor } from './components/MagneticCursor';
import { MonolithIntro } from './components/MonolithIntro';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { StorePage } from './pages/StorePage';
import { BuildPcPage } from './pages/BuildPcPage';
import { TradePage } from './pages/TradePage';
import { TestCarePage } from './pages/TestCarePage';
import { RepairPage } from './pages/RepairPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const SITE_ORIGIN = 'https://www.tugonxgaming.com';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'TUGON-X BİLGİSAYAR | Kayseri Sıfır & 2. El Toplama PC, Alım-Satım, Test, Bakım & Tamir',
  '/magaza': 'Mağaza — Sıfır & 2. El Bilgisayar ve Donanım | TUGON-X BİLGİSAYAR Kayseri',
  '/toplama-pc': 'PC Toplama Sihirbazı | TUGON-X BİLGİSAYAR Kayseri',
  '/alim-satim': 'Bilgisayar Alım, Satım & Takas | TUGON-X BİLGİSAYAR Kayseri',
  '/test-bakim': 'Stres Testi, Ekspertiz & Termal Bakım | TUGON-X BİLGİSAYAR Kayseri',
  '/tamir': 'Anakart, Ekran Kartı & Laptop Tamiri | TUGON-X BİLGİSAYAR Kayseri',
  '/iletisim': 'İletişim — Kayseri Bilgisayar Servisi | TUGON-X BİLGİSAYAR (0551 512 95 27)',
  '/yonetim': 'Yönetim Paneli | TUGON-X BİLGİSAYAR',
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    document.title = ROUTE_TITLES[pathname] ?? ROUTE_TITLES['/'];

    const canonicalUrl = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = pathname.startsWith('/yonetim') ? 'noindex, nofollow' : 'index, follow';
  }, [pathname]);
  return null;
};

const ScrollProgressRail: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
    />
  );
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/yonetim');
  const [showIntro, setShowIntro] = useState<boolean>(() => !isAdminRoute);

  useEffect(() => {
    if (isAdminRoute) setShowIntro(false);
  }, [isAdminRoute]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0 });
    setShowIntro(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--surface-0)] text-[#F4F2EC]">
      <ShaderBackground />
      <MagneticCursor />
      <ScrollProgressRail />
      <ScrollToTop />
      <MonolithIntro visible={showIntro} onComplete={handleIntroComplete} />
      <Navbar />
      <CartDrawer />

      <main className="relative z-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/magaza" element={<StorePage />} />
          <Route path="/toplama-pc" element={<BuildPcPage />} />
          <Route path="/alim-satim" element={<TradePage />} />
          <Route path="/test-bakim" element={<TestCarePage />} />
          <Route path="/tamir" element={<RepairPage />} />
          <Route path="/iletisim" element={<ContactPage />} />
          <Route path="/yonetim" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer onReplayIntro={handleReplayIntro} />
      {!isAdminRoute && <FloatingWhatsApp />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <EngineModeProvider>
        <StoreProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </StoreProvider>
      </EngineModeProvider>
    </BrowserRouter>
  );
};

export default App;
