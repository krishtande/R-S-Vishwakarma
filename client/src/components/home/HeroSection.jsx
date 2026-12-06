import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import MagneticButton from '../ui/MagneticButton';
import { useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const HeroSection = () => {
  const { t } = useLanguage();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <section ref={ref} className="relative min-h-[86vh] md:h-screen flex items-center justify-center pt-20 pb-10 sm:pt-24 sm:pb-16 md:py-20 overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&fm=webp&w=1280&q=78"
          srcSet="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&fm=webp&w=720&q=74 720w, https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&fm=webp&w=1280&q=78 1280w, https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&fm=webp&w=1600&q=80 1600w"
          sizes="100vw"
          alt="Luxury Architecture"
          fetchPriority="high"
          decoding="sync"
          className="w-full h-full object-cover object-center scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark/70 via-dark/50 to-dark/95"></div>
      </motion.div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10 text-center text-white mt-4 sm:mt-8">
        <motion.h1
          initial={false}
          className="text-3xl xs:text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-heading font-bold mb-4 sm:mb-6 max-w-5xl mx-auto leading-tight drop-shadow-2xl text-[#F5EFE6]"
        >
          {t('home.hero.titleLine1')}{' '}
          <span className="text-accent italic">{t('home.hero.titleAccent')}</span>
          {t('home.hero.titleLine2') ? ` ${t('home.hero.titleLine2')}` : ''}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="text-sm sm:text-lg md:text-xl text-gray-200 mb-6 sm:mb-10 max-w-3xl mx-auto drop-shadow-lg font-light tracking-wide px-2"
        >
          {t('home.hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-6 justify-center mb-10 sm:mb-16 max-w-sm sm:max-w-none mx-auto"
        >
          <MagneticButton>
            <Link to="/projects" className="group bg-accent text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-medium hover:bg-white hover:text-dark transition-all duration-500 flex items-center justify-center gap-2 sm:gap-3 shadow-xl hover:shadow-2xl hover:-translate-y-1 relative overflow-hidden text-sm sm:text-base w-full sm:w-auto">
              <span className="relative z-10 flex items-center gap-2">{t('home.hero.exploreProjects')} <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" /></span>
              <div className="absolute inset-0 bg-white translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500 ease-in-out"></div>
            </Link>
          </MagneticButton>
          <MagneticButton>
            <Link to="/quote" className="bg-white/10 backdrop-blur-md border border-white/30 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-medium hover:bg-white hover:text-dark transition-all duration-500 shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center text-sm sm:text-base w-full sm:w-auto">
              {t('home.hero.getEstimate')}
            </Link>
          </MagneticButton>
        </motion.div>

        {/* Animated Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-6 max-w-5xl mx-auto border-t border-white/10 pt-5 sm:pt-8"
        >
          {[
            { value: t('home.hero.stats.projects.value'), label: t('home.hero.stats.projects.label') },
            { value: t('home.hero.stats.artisans.value'), label: t('home.hero.stats.artisans.label') },
            { value: t('home.hero.stats.experience.value'), label: t('home.hero.stats.experience.label') },
            { value: t('home.hero.stats.satisfaction.value'), label: t('home.hero.stats.satisfaction.label') }
          ].map((stat, index) => (
            <div key={index} className="text-center group bg-white/8 backdrop-blur-sm p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-white/10">
              <p className="text-xl sm:text-3xl md:text-5xl font-heading text-accent mb-0.5 sm:mb-1 group-hover:scale-105 transition-transform duration-500">{stat.value}</p>
              <p className="text-[10px] sm:text-xs md:text-base text-gray-300 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
