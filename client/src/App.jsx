import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './context/I18nContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/public/HomePage.jsx';
import ProductsPage from './pages/public/ProductsPage.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import ContactPage from './pages/public/ContactPage.jsx';
import ServicesPage from './pages/public/ServicesPage.jsx';
import CareersPage from './pages/public/CareersPage.jsx';
import NewsPage from './pages/public/NewsPage.jsx';
import NewsArticlePage from './pages/public/NewsArticlePage.jsx';
import OrderPage from './pages/public/OrderPage.jsx';
import { GalleryPage, LegalPage, ProjectsPage } from './pages/public/SecondaryPages.jsx';
// The admin area is loaded on demand, so public visitors never download dashboard code.
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const adminFallback = <div className="min-h-screen bg-slate-50" />;
import { ScrollToTop } from './components/Motion.jsx';

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <SiteProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/order" element={<OrderPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/legal" element={<LegalPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/news/:slug" element={<NewsArticlePage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>

              <Route path="/admin/login" element={<Suspense fallback={adminFallback}><AdminLoginPage /></Suspense>} />
              <Route path="/admin/:section?" element={<Suspense fallback={adminFallback}><AdminDashboard /></Suspense>} />
            </Routes>
          </BrowserRouter>
        </SiteProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
