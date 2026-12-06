import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight } from 'lucide-react';
import { Suspense, lazy, useState, useEffect } from 'react';
import HeroSection from '../components/home/HeroSection';
import ServicesSection from '../components/home/ServicesSection';
import { resolveOptimizedImage, handleImageFallback } from '../utils/imageUtils';

const InteractiveTimeline = lazy(() => import('../components/home/InteractiveTimeline'));
const BeforeAfterSlider = lazy(() => import('../components/home/BeforeAfterSlider'));
const FurnitureByMaterial = lazy(() => import('../components/home/FurnitureByMaterial'));
const FinishExplorer = lazy(() => import('../components/home/FinishExplorer'));
const MaterialComparison = lazy(() => import('../components/home/MaterialComparison'));
const LuxuryBrandsSlider = lazy(() => import('../components/home/LuxuryBrandsSlider'));
const WhyChooseUs = lazy(() => import('../components/home/WhyChooseUs'));
const CustomerReviewsSection = lazy(() => import('../components/home/CustomerReviewsSection'));
const TeamSection = lazy(() => import('../components/home/TeamSection'));
const FAQSection = lazy(() => import('../components/home/FAQSection'));

const SectionFallback = () => (
  <div className="py-20 flex items-center justify-center bg-bg" aria-hidden="true">
    <div className="w-8 h-8 rounded-full border-2 border-accent/25 border-t-accent animate-spin" />
  </div>
);

const Home = () => {
  const { t } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredProjects, setFeaturedProjects] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, projRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/projects')
        ]);

        const prodData = await prodRes.json();
        const projData = await projRes.json();

        if (prodData.success) {
          const featuredProd = prodData.data.filter(p => p.featured);
          setFeaturedProducts(featuredProd.length > 0 ? featuredProd.slice(0, 6) : prodData.data.slice(0, 6));
        }
        if (projData.success) {
          const featuredProj = projData.data.filter(p => p.featured);
          setFeaturedProjects(featuredProj.length > 0 ? featuredProj.slice(0, 4) : projData.data.slice(0, 4));
        }
      } catch (error) {
        console.error('Error fetching home data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="w-full overflow-hidden bg-bg relative">
      {/* Decorative Background Blobs */}
      <div className="hidden md:block absolute top-[10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full mix-blend-multiply filter blur-[120px] opacity-70 pointer-events-none" aria-hidden="true"></div>
      <div className="hidden md:block absolute top-[40%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full mix-blend-multiply filter blur-[120px] opacity-70 pointer-events-none" aria-hidden="true"></div>
      <div className="hidden md:block absolute bottom-[10%] left-[20%] w-[40%] h-[40%] bg-secondary/10 rounded-full mix-blend-multiply filter blur-[120px] opacity-70 pointer-events-none" aria-hidden="true"></div>

      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. All Services Grid */}
      <ServicesSection />

      {/* 3. ABOUT SECTION - Editorial Layout */}
      <section className="py-14 sm:py-20 md:py-28 overflow-hidden relative">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="flex flex-col lg:flex-row items-center gap-8 sm:gap-14 lg:gap-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="w-full lg:w-1/2 relative"
            >
              <div className="aspect-[4/3] sm:aspect-[4/5] overflow-hidden rounded-2xl sm:rounded-[2rem] md:rounded-[3rem] shadow-2xl relative">
                <img
                  src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&fm=webp&w=760&q=78"
                  alt="Workshop"
                  loading="lazy"
                  decoding="async"
                  onError={handleImageFallback}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/60 via-transparent to-transparent"></div>
              </div>
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="absolute -bottom-10 -right-10 bg-white/90 dark:bg-[#1B1714]/95 backdrop-blur-md p-10 rounded-[2.5rem] shadow-2xl hidden md:block border border-white dark:border-white/15"
              >
                <span className="block text-6xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-primary dark:to-[#E5C99E] mb-2">{t('home.story.yearsBadge')}</span>
                <span className="text-sm font-bold text-gray-500 dark:text-gray-300 uppercase tracking-widest">{t('home.story.yearsLine1')}<br />{t('home.story.yearsLine2')}</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="w-full lg:w-1/2"
            >
              <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-6">
                <div className="w-10 sm:w-16 h-[1px] bg-accent"></div>
                <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base inline-block">{t('home.story.badge')}</p>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-4 sm:mb-8 leading-[1.1]">
                {t('home.story.titleStart')}<br/><span className="italic font-light text-primary dark:text-accent">{t('home.story.titleAccent')}</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-300 text-sm sm:text-lg leading-relaxed mb-4 sm:mb-6 font-light">
                {t('home.story.p1')}
              </p>
              <p className="text-gray-500 dark:text-gray-300 text-sm sm:text-lg leading-relaxed mb-6 sm:mb-12 font-light">
                {t('home.story.p2')}
              </p>
              <Link to="/about" className="group relative inline-flex items-center justify-center gap-3 sm:gap-4 bg-dark dark:bg-accent text-white dark:text-dark px-7 py-3.5 sm:px-10 sm:py-5 rounded-full overflow-hidden transition-all shadow-xl hover:shadow-2xl hover:shadow-accent/20 text-sm sm:text-base">
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <span className="relative z-10 font-bold tracking-wide group-hover:text-white transition-colors">{t('home.story.cta')}</span>
                <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 group-hover:text-white transition-all" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS - Luxury Grid */}
      <section className="py-14 sm:py-20 md:py-28 bg-white dark:bg-[#161311] relative transition-colors duration-300">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-14 md:mb-20 gap-4 sm:gap-8"
          >
            <div>
              <div className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-4">
                <div className="w-10 sm:w-16 h-[1px] bg-accent"></div>
                <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base inline-block">{t('home.featuredProducts.badge')}</p>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                {t('home.featuredProducts.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.featuredProducts.titleAccent')}</span>
              </h2>
            </div>
            <Link to="/products" className="inline-flex items-center gap-3 font-bold text-dark dark:text-[#F5EFE6] hover:text-accent transition-colors pb-1.5 border-b border-dark dark:border-white/30 hover:border-accent uppercase tracking-widest text-xs sm:text-sm self-start md:self-auto">
              {t('home.featuredProducts.viewAll')} <ArrowRight size={16} />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 lg:gap-10">
            {(featuredProducts.length > 0 ? featuredProducts : [
              { _id: '1', name: 'Classic Wooden Sofa', description: 'Handcrafted teak wood sofa with premium upholstery.', price: 45000, images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&fm=webp&w=720&q=78'] },
              { _id: '2', name: 'Minimalist Dining Set', description: 'Modern 6-seater dining table perfect for family gatherings.', price: 65000, images: ['https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&fm=webp&w=720&q=78'] },
              { _id: '3', name: 'Luxury King Bed', description: 'Solid wood bed frame with intricate carved details.', price: 85000, images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&fm=webp&w=720&q=78'] }
            ]).map((product, index) => {
              const prodName = t(`home.featuredProducts.fallbackItems.${product._id}.name`, product.name);
              return (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className="group relative bg-bg dark:bg-[#1B1714] rounded-2xl sm:rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 border border-transparent dark:border-white/10"
                >
                  <div className="relative h-[260px] sm:h-[340px] md:h-[400px] overflow-hidden">
                    <img
                      src={product.images && product.images[0] ? resolveOptimizedImage(product.images[0], 720) : ''}
                      alt={prodName}
                      loading="lazy"
                      decoding="async"
                      onError={handleImageFallback}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    {/* Floating Action */}
                    <div className="hidden md:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 backdrop-blur-[2px]">
                      <Link to="/products" className="translate-y-8 group-hover:translate-y-0 transition-transform duration-500 bg-white/20 backdrop-blur-md border border-white/40 text-white font-bold tracking-widest uppercase text-xs px-8 py-4 rounded-full hover:bg-white hover:text-dark">
                        {t('home.featuredProducts.discover')}
                      </Link>
                    </div>
                  </div>
                  
                  <Link to="/products" className="block absolute bottom-0 left-0 w-full p-4 sm:p-6 md:p-8 translate-y-0 md:translate-y-4 md:group-hover:translate-y-0 transition-transform duration-500 z-10">
                    <div className="bg-white/95 dark:bg-[#1B1714]/95 backdrop-blur-md p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg border border-white/50 dark:border-white/15 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-lg sm:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-0.5 truncate">{prodName}</h3>
                        <p className="text-accent font-bold text-base sm:text-lg">₹{product.price?.toLocaleString()}</p>
                      </div>
                      <ArrowRight size={18} className="md:hidden text-accent shrink-0" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <Suspense fallback={<SectionFallback />}>
        {/* 5. INTERACTIVE TIMELINE */}
        <InteractiveTimeline />

        {/* 5.5 Before & After Slider */}
        <BeforeAfterSlider />

        {/* NEW PHASE 3 SECTIONS */}
        {/* 5a. Furniture By Material */}
        <FurnitureByMaterial />
        
        {/* 5b. Finish Explorer */}
        <FinishExplorer />
        
        {/* 5c. Material Comparison */}
        <MaterialComparison />
        
        {/* 5d. Luxury Brands Slider */}
        <LuxuryBrandsSlider />

        {/* 6. WHY CHOOSE US */}
        <WhyChooseUs />
      </Suspense>

      {/* 7. FEATURED PROJECTS - Magazine Style */}
      <section className="py-14 sm:py-24 md:py-32 bg-dark text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-20 mix-blend-overlay pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]"></div>
        <div className="absolute top-0 right-0 w-[50vw] h-full bg-gradient-to-l from-primary/20 to-transparent pointer-events-none"></div>

        <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row justify-between md:items-end mb-8 sm:mb-14 md:mb-20 gap-4 sm:gap-8"
          >
            <div className="max-w-2xl">
              <div className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-3 sm:mb-5 flex items-center gap-3 sm:gap-4">
                <span className="w-8 sm:w-12 h-[1px] bg-accent inline-block"></span> {t('home.portfolioCta.badge')}
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-heading font-bold text-white leading-tight">
                {t('home.portfolioCta.titleStart')} <span className="italic font-light text-accent">{t('home.portfolioCta.titleAccent')}</span>
              </h2>
            </div>
            <Link to="/projects" className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 sm:px-8 sm:py-4 rounded-full font-bold hover:bg-white hover:text-dark transition-all duration-300 text-xs sm:text-base self-start md:self-auto">
              {t('home.portfolioCta.exploreGallery')} <ArrowRight size={18} />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-8">
            {(featuredProjects.length > 0 ? featuredProjects : [
              { _id: 'p1', title: 'Modern Villa', description: 'Custom woodwork for luxury villa.', location: 'Mumbai', images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'] },
              { _id: 'p2', title: 'Corporate HQ', description: 'Ergonomic office setup.', location: 'Pune', images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'] },
              { _id: 'p3', title: 'Boutique Hotel', description: 'Statement reception desk.', location: 'Goa', images: ['https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80'] }
            ]).slice(0, 3).map((project, index) => {
              const projTitle = t(`home.featuredProducts.fallbackProjects.${project._id}.title`, project.title);
              const projDesc = t(`home.featuredProducts.fallbackProjects.${project._id}.description`, project.description);
              const projLoc = project.location
                ? t(`home.featuredProducts.fallbackProjects.${project._id}.location`, project.location)
                : '';
              return (
                <motion.div
                  key={project._id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2, duration: 0.8 }}
                  className={`group relative overflow-hidden rounded-2xl sm:rounded-[2rem] cursor-pointer ${
                    index === 0 ? 'md:col-span-12 aspect-[16/10] md:aspect-[21/9]' : 'md:col-span-6 aspect-[16/10] sm:aspect-[4/3]'
                  }`}
                >
                  <img
                    src={project.images && project.images[0] ? resolveOptimizedImage(project.images[0], index === 0 ? 1100 : 720) : ''}
                    alt={projTitle}
                    loading="lazy"
                    decoding="async"
                    onError={handleImageFallback}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/45 to-transparent opacity-80 sm:opacity-60 group-hover:opacity-80 transition-opacity duration-700"></div>

                  <div className="absolute bottom-0 left-0 w-full p-5 sm:p-10 md:p-14 translate-y-0 md:translate-y-8 md:group-hover:translate-y-0 transition-transform duration-700">
                    <div className="overflow-hidden mb-1 sm:mb-2">
                      <h3 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-white drop-shadow-lg">{projTitle}</h3>
                    </div>
                    {projLoc && (
                      <span className="md:hidden inline-block text-accent text-xs font-semibold tracking-wider uppercase">{projLoc}</span>
                    )}
                    <div className="hidden md:block overflow-hidden h-0 group-hover:h-auto opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100">
                      <p className="text-gray-300 mt-4 mb-6 font-light max-w-xl text-lg">{projDesc}</p>
                      {projLoc && (
                        <span className="inline-block border border-accent/50 text-accent px-5 py-2 rounded-full text-sm tracking-widest uppercase font-bold">
                          {projLoc}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <Suspense fallback={<SectionFallback />}>
        {/* 8. CUSTOMER REVIEWS SLIDER */}
        <CustomerReviewsSection />

        {/* 9. TEAM SECTION */}
        <TeamSection />

        {/* 10. FAQ SECTION */}
        <FAQSection />
      </Suspense>

      {/* 11. CONTACT CTA - Immersive Block */}
      <section className="py-8 sm:py-12 bg-bg relative">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-2xl sm:rounded-[3rem] overflow-hidden bg-dark shadow-2xl"
          >
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&fm=webp&w=1200&q=75"
                alt="CTA Background"
                loading="lazy"
                decoding="async"
                onError={handleImageFallback}
                className="w-full h-full object-cover opacity-30 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/80 to-primary/40"></div>
            </div>

            <div className="relative z-10 p-6 sm:p-12 md:p-20 lg:p-24 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-12">
              <div className="md:w-2/3 text-center md:text-left">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-heading font-bold mb-3 sm:mb-6 text-white leading-tight">
                  {t('home.ctaBanner.titleLine1')}<br/>{t('home.ctaBanner.titleLine2')} <span className="italic font-light text-accent">{t('home.ctaBanner.titleAccent')}</span>
                </h2>
                <p className="text-gray-300 text-sm sm:text-lg md:text-xl font-light max-w-2xl leading-relaxed">
                  {t('home.ctaBanner.subtitle')}
                </p>
              </div>

              <div className="md:w-1/3 flex justify-center md:justify-end w-full">
                <Link to="/contact" className="group relative w-full md:w-auto bg-white text-dark px-8 py-4 sm:px-10 sm:py-5 rounded-full overflow-hidden transition-all shadow-xl hover:shadow-2xl text-center">
                  <div className="absolute inset-0 w-full h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <span className="relative z-10 font-bold text-base sm:text-lg group-hover:text-white transition-colors duration-500">{t('home.ctaBanner.contactUsToday')}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;

