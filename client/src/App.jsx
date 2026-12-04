import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import { Toaster } from 'react-hot-toast';

// Eager load Home for instant First Contentful Paint
import Home from './pages/Home';

// Lazy load other user pages for faster initial load & code splitting
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Products = lazy(() => import('./pages/Products'));
const Projects = lazy(() => import('./pages/Projects'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Contact = lazy(() => import('./pages/Contact'));
const Quote = lazy(() => import('./pages/Quote'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogDetails = lazy(() => import('./pages/BlogDetails'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Lazy load admin pages
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageServices = lazy(() => import('./pages/admin/ManageServices'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageCategories = lazy(() => import('./pages/admin/ManageCategories'));
const ManageProjects = lazy(() => import('./pages/admin/ManageProjects'));
const ManageGallery = lazy(() => import('./pages/admin/ManageGallery'));
const ManageTransformations = lazy(() => import('./pages/admin/ManageTransformations'));
const ManageMessages = lazy(() => import('./pages/admin/ManageMessages'));
const ManageTestimonials = lazy(() => import('./pages/admin/ManageTestimonials'));
const ManageEmployees = lazy(() => import('./pages/admin/ManageEmployees'));
const ManageBlogs = lazy(() => import('./pages/admin/ManageBlogs'));
const AdminSecurity = lazy(() => import('./pages/admin/AdminSecurity'));

// Premium UI Components
import ScrollProgress from './components/ui/ScrollProgress';
import BackgroundGlow from './components/ui/BackgroundGlow';
import PageTransition from './components/ui/PageTransition';
import FloatingContactButtons from './components/ui/FloatingContactButtons';
import MobileBottomBar from './components/ui/MobileBottomBar';
import { useLanguage } from './context/LanguageContext';

const PageLoader = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
      <span className="text-xs uppercase tracking-widest text-gray-400 font-bold">{t('common.loading')}</span>
    </div>
  );
};

const ROUTE_TITLE_KEYS = {
  '/': 'titles.home',
  '/about': 'titles.about',
  '/services': 'titles.services',
  '/products': 'titles.products',
  '/projects': 'titles.projects',
  '/gallery': 'titles.gallery',
  '/blogs': 'titles.blogs',
  '/contact': 'titles.contact',
  '/quote': 'titles.quote',
  '/privacy': 'titles.privacy',
  '/terms': 'titles.terms',
  '/admin': 'titles.admin',
};

function AppContent() {
  const location = useLocation();
  const { t, language } = useLanguage();
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (ROUTE_TITLE_KEYS[location.pathname]) {
      document.title = t(ROUTE_TITLE_KEYS[location.pathname]);
    } else if (location.pathname.startsWith('/blogs/')) {
      document.title = t('titles.blogDetails');
    } else if (location.pathname.startsWith('/admin')) {
      document.title = t('titles.admin');
    } else {
      document.title = t('common.brandFull');
    }
  }, [location.pathname, language, t]);

  return (
    <div className="flex flex-col min-h-screen relative overflow-x-clip">
      {!isAdminRoute && <ScrollProgress />}
      <BackgroundGlow />
      {!isAdminRoute && <Navbar />}

      {isAdminRoute ? (
        <main className="flex-grow relative z-10">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/admin" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="services" element={<ManageServices />} />
                <Route path="products" element={<ManageProducts />} />
                <Route path="categories" element={<ManageCategories />} />
                <Route path="projects" element={<ManageProjects />} />
                <Route path="gallery" element={<ManageGallery />} />
                <Route path="transformations" element={<ManageTransformations />} />
                <Route path="messages" element={<ManageMessages />} />
                <Route path="testimonials" element={<ManageTestimonials />} />
                <Route path="employees" element={<ManageEmployees />} />
                <Route path="blogs" element={<ManageBlogs />} />
                <Route path="security" element={<AdminSecurity />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </main>
      ) : (
        <main className="flex-grow relative z-10 pb-16 md:pb-0">
          <Suspense fallback={<PageLoader />}>
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                <Route path="/about" element={<PageTransition><About /></PageTransition>} />
                <Route path="/services" element={<PageTransition><Services /></PageTransition>} />
                <Route path="/products" element={<PageTransition><Products /></PageTransition>} />
                <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
                <Route path="/gallery" element={<PageTransition><Gallery /></PageTransition>} />
                <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
                <Route path="/quote" element={<PageTransition><Quote /></PageTransition>} />
                <Route path="/blogs" element={<PageTransition><Blogs /></PageTransition>} />
                <Route path="/blogs/:id" element={<PageTransition><BlogDetails /></PageTransition>} />
                <Route path="/privacy" element={<PageTransition><PrivacyPolicy /></PageTransition>} />
                <Route path="/terms" element={<PageTransition><TermsOfService /></PageTransition>} />
                <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </main>
      )}

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <FloatingContactButtons />}
      {!isAdminRoute && <MobileBottomBar />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ className: 'font-body text-sm dark:!bg-[#241F1B] dark:!text-[#F5EFE6] dark:!border dark:!border-white/10' }} />
      <AppContent />
    </Router>
  );
}

export default App;
