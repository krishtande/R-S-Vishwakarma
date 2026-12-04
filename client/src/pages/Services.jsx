import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sofa,
  PenTool,
  Building2,
  Zap,
  Palette,
  Paintbrush,
  Droplets,
  Hammer,
  GlassWater,
  Blinds,
  Wind,
  ArrowRight,
  Phone,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { companyServices } from '../data/servicesData';
import { CONTACT_CONFIG, getTelHref } from '../config/contactConfig';
import { useLanguage } from '../context/LanguageContext';

const FALLBACK_SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';

const iconMap = {
  Sofa,
  PenTool,
  Building2,
  Zap,
  Palette,
  Paintbrush,
  Droplets,
  Hammer,
  GlassWater,
  Blinds,
  Wind,
};

const Services = () => {
  const { t } = useLanguage();
  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title={t('services.pageTitle')}
        subtitle={t('services.pageSubtitle')}
        image="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-12 sm:mt-16">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm block mb-2">
            {t('services.introBadge')}
          </span>
          <h2 className="text-2xl sm:text-4xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-3">
            {t('services.introTitle')}
          </h2>
          <p className="text-gray-500 dark:text-[#A9A197] text-sm sm:text-base font-light">
            {t('services.introSubtitle')}
          </p>
        </div>

        {/* Responsive Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {companyServices.map((service, index) => {
            const Icon = iconMap[service.iconName] || Sofa;
            const localizedTitle = t(`services.items.${service.id}.title`, service.title);
            const localizedShortDesc = t(`services.items.${service.id}.shortDescription`, service.shortDescription);
            const localizedFeatures = t(`services.items.${service.id}.features`);
            const featuresList = Array.isArray(localizedFeatures) ? localizedFeatures : (service.items || []);
            const visibleItems = featuresList.slice(0, 4);
            const remainingCount = featuresList.length - visibleItems.length;
            const quoteHref = `/quote?service=${encodeURIComponent(service.title)}`;

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: (index % 3) * 0.08, duration: 0.5 }}
                className="bg-white dark:bg-[#1B1714] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl dark:shadow-black/40 border border-gray-100/90 dark:border-white/10 flex flex-col transition-all duration-300 group"
              >
                {/* Service Image */}
                <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-gray-100 dark:bg-[#241F1B] shrink-0">
                  <img
                    src={service.image || FALLBACK_SERVICE_IMAGE}
                    alt={localizedTitle}
                    loading="lazy"
                    onError={(e) => {
                      if (e.currentTarget.src !== FALLBACK_SERVICE_IMAGE) {
                        e.currentTarget.src = FALLBACK_SERVICE_IMAGE;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark/50 via-dark/10 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 w-11 h-11 rounded-2xl bg-white/95 dark:bg-[#1B1714]/95 backdrop-blur-md text-primary dark:text-accent group-hover:bg-primary dark:group-hover:bg-accent group-hover:text-white dark:group-hover:text-dark flex items-center justify-center shadow-lg transition-colors duration-300 border border-white/70 dark:border-white/15">
                    <Icon size={21} />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7 flex flex-col flex-grow">
                  <h3 className="text-xl sm:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2.5 group-hover:text-primary dark:group-hover:text-accent transition-colors">
                    {localizedTitle}
                  </h3>
                  <p className="text-gray-500 dark:text-[#A9A197] text-sm font-light leading-relaxed mb-5">
                    {localizedShortDesc}
                  </p>

                  {visibleItems.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {visibleItems.map((item) => (
                        <span
                          key={item}
                          className="text-xs font-medium text-dark/80 dark:text-[#E5DED4] bg-bg dark:bg-[#241F1B] px-2.5 py-1 rounded-full border border-accent/20 dark:border-white/10"
                        >
                          {item}
                        </span>
                      ))}
                      {remainingCount > 0 && (
                        <span className="text-xs font-medium text-primary dark:text-accent bg-accent/15 px-2.5 py-1 rounded-full">
                          {t('services.moreTemplate', { count: remainingCount })}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-gray-100 dark:border-white/10">
                    <Link
                      to={quoteHref}
                      className="w-full inline-flex items-center justify-between px-5 py-3 rounded-2xl bg-dark dark:bg-accent hover:bg-primary dark:hover:bg-white text-white dark:text-dark font-semibold text-sm transition-colors duration-300 shadow-sm"
                    >
                      <span>{t('services.getQuoteBtn')}</span>
                      <ArrowRight
                        size={16}
                        className="text-accent dark:text-dark group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Turnkey Consultation CTA */}
        <div className="mt-16 bg-dark text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div>
            <p className="text-accent uppercase tracking-widest text-xs font-bold mb-2">
              {t('services.consultationBadge')}
            </p>
            <h3 className="text-2xl md:text-4xl font-heading font-bold text-white mb-2">
              {t('services.consultationTitle')}
            </h3>
            <p className="text-gray-300 text-sm md:text-base font-light max-w-2xl">
              {t('services.consultationSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={getTelHref()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white hover:text-dark font-semibold text-sm transition-colors"
            >
              <Phone size={16} /> {CONTACT_CONFIG.primaryPhoneDisplay}
            </a>
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-accent text-white hover:bg-white hover:text-dark font-bold text-sm transition-colors"
            >
              {t('services.consultationBtn')} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;
