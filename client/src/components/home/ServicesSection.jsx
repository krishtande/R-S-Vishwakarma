import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sofa, PenTool, Building2, Zap, Palette, Paintbrush, Droplets, Hammer, GlassWater, Blinds, Wind, Wrench, ArrowRight } from 'lucide-react';
import { useServices, getLocalizedService } from '../../hooks/useServices';
import { useLanguage } from '../../context/LanguageContext';

const iconMap = {
  Sofa, PenTool, Building2, Zap, Palette, Paintbrush,
  Droplets, Hammer, GlassWater, Blinds, Wind, Wrench,
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 }
};

const ServicesSection = () => {
  const { t } = useLanguage();
  const { services } = useServices();
  return (
    <section className="py-12 sm:py-20 md:py-28 bg-bg relative">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-8 sm:mb-16 md:mb-20">
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4">{t('home.servicesSection.badge')}</p>
          <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-3 sm:mb-6 leading-tight">
            {t('home.servicesSection.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.servicesSection.titleAccent')}</span>
          </h2>
          <p className="text-gray-500 dark:text-gray-300 max-w-2xl mx-auto text-sm sm:text-lg font-light leading-relaxed">
            {t('home.servicesSection.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {services.map((service, index) => {
            const Icon = iconMap[service.iconName] || Sofa;
            const { title: localizedTitle, items: itemsList } = getLocalizedService(service, t);
            return (
              <motion.div
                key={service._id || service.id}
                variants={fadeUpVariant}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: (index % 4) * 0.08, duration: 0.5 }}
                className="bg-white dark:bg-[#1B1714] p-3.5 sm:p-7 lg:p-8 rounded-2xl sm:rounded-3xl shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 dark:border-white/10 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-black/5 dark:from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-10 h-10 sm:w-16 sm:h-16 bg-gray-50 dark:bg-[#241F1B] rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-6 group-hover:bg-dark dark:group-hover:bg-accent group-hover:text-accent dark:group-hover:text-dark transition-colors duration-500 text-dark dark:text-accent border border-gray-100 dark:border-white/10">
                    <Icon className="w-5 h-5 sm:w-8 sm:h-8" />
                  </div>
                  <h3 className="text-sm sm:text-xl lg:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2 sm:mb-4 leading-snug">{localizedTitle}</h3>
                  <div className="flex flex-wrap gap-1 sm:block sm:space-y-2">
                    {itemsList.map((item, i) => (
                      <span
                        key={i}
                        className={`text-gray-600 dark:text-gray-300 text-[11px] sm:text-sm sm:flex sm:items-center sm:gap-2 bg-gray-50 dark:bg-[#241F1B] sm:bg-transparent dark:sm:bg-transparent px-2 py-0.5 sm:px-0 sm:py-0 rounded-md ${i >= 3 ? 'hidden sm:flex' : ''}`}
                      >
                        <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0"></span>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-8 sm:mt-12">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 bg-dark dark:bg-accent text-white dark:text-dark px-7 py-3.5 sm:px-8 sm:py-4 rounded-full font-semibold hover:bg-primary dark:hover:bg-white transition-colors shadow-lg text-sm"
          >
            {t('home.servicesSection.exploreAll')} <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
