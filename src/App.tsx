import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchModal } from './components/SearchModal';
import { ToastContainer } from './components/ToastContainer';
import { LuxuryCursor } from './components/LuxuryCursor';
import { LuxurySmoothScrollProvider } from './components/LuxurySmoothScroll';
import { PageTransition } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { AtelierPage } from './pages/AtelierPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/collections"
            element={
              <CatalogPage
                defaultGender="All"
                title="Shop All Timepieces"
                subtitle="Explore our complete mechanical collection across Classic, Sport, Minimalist, and Heritage lines."
              />
            }
          />
          <Route
            path="/men"
            element={
              <CatalogPage
                defaultGender="Men"
                title="Men's Timepieces"
                subtitle="Chronometers and column-wheel chronographs proportioned between 39mm and 40.5mm."
              />
            }
          />
          <Route
            path="/women"
            element={
              <CatalogPage
                defaultGender="Women"
                title="Women's Timepieces"
                subtitle="Slender enamel and ultra-thin precious-metal calibres designed with quiet balance."
              />
            }
          />
          <Route path="/watch/:slug" element={<ProductDetailsPage />} />
          <Route path="/atelier" element={<AtelierPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <LuxurySmoothScrollProvider>
          <ScrollToTop />
          <LuxuryCursor />
          <div className="flex min-h-screen flex-col bg-[#FFF9F0] text-[#1E1918]">
            <Navbar />
            <main className="flex-1">
              <AnimatedRoutes />
            </main>
            <Footer />
            <CartDrawer />
            <QuickViewModal />
            <SearchModal />
            <ToastContainer />
          </div>
        </LuxurySmoothScrollProvider>
      </StoreProvider>
    </BrowserRouter>
  );
}
