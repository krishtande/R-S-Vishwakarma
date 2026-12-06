import { motion } from 'framer-motion';
import { Users, Gem, Clock, Shield, Headphones, IndianRupee } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const features = [
  { icon: <Users size={32} />, title: 'Skilled Team', desc: 'Master artisans and experienced engineers.' },
  { icon: <Gem size={32} />, title: 'Premium Material', desc: 'Sourced from the finest suppliers globally.' },
  { icon: <Clock size={32} />, title: 'On-time Delivery', desc: 'Strict adherence to project timelines.' },
  { icon: <Shield size={32} />, title: 'Warranty', desc: 'Comprehensive coverage for peace of mind.' },
  { icon: <Headphones size={32} />, title: 'After Sales Support', desc: 'Dedicated team for maintenance.' },
  { icon: <IndianRupee size={32} />, title: 'Transparent Pricing', desc: 'No hidden costs, clear quotations.' }
];

const WhyChooseUs = () => {
  const { t } = useLanguage();
  const translatedFeatures = t('home.whyChooseUs.features');
  const localizedFeatures = Array.isArray(translatedFeatures) ? translatedFeatures : [];

  return (
    <section className="py-12 sm:py-20 md:py-28 bg-white dark:bg-[#161311] relative transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col lg:flex-row items-center gap-8 sm:gap-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:w-1/2"
          >
            <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4 inline-block">{t('home.whyChooseUs.badge')}</p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-3 sm:mb-6">
              {t('home.whyChooseUs.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.whyChooseUs.titleAccent')}</span>
            </h2>
            <p className="text-gray-500 dark:text-[#A9A197] text-sm sm:text-lg leading-relaxed mb-6 sm:mb-8 font-light max-w-xl">
              {t('home.whyChooseUs.subtitle')}
            </p>
            
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 sm:gap-8">
              {features.map((feature, index) => {
                const loc = localizedFeatures[index] || {};
                return (
                  <div key={index} className="flex gap-3 sm:gap-4 items-start group">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-50 dark:bg-[#241F1B] flex items-center justify-center flex-shrink-0 group-hover:bg-accent group-hover:text-white transition-colors duration-300 text-dark dark:text-[#F5EFE6] border border-gray-100 dark:border-white/10">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-dark dark:text-[#F5EFE6] mb-0.5 sm:mb-1 group-hover:text-accent transition-colors duration-300">{loc.title || feature.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-[#A9A197] leading-snug">{loc.desc || feature.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.8 }}
            className="w-full lg:w-1/2 relative"
          >
            <div className="relative rounded-2xl sm:rounded-[2rem] overflow-hidden shadow-2xl aspect-[4/3] sm:aspect-square lg:aspect-auto lg:h-[600px]">
              <img
                src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&fm=webp&w=800&q=78"
                alt={t('home.whyChooseUs.guaranteeLabel')}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-dark/60 via-transparent to-transparent"></div>
              
              {/* Floating Badge */}
              <motion.div 
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 bg-white/95 dark:bg-[#1B1714]/95 backdrop-blur-md p-3.5 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl border border-white dark:border-white/15 max-w-[210px] sm:max-w-[250px]"
              >
                <div className="flex items-center gap-2.5 sm:gap-4 mb-1 sm:mb-2">
                  <Shield className="text-accent w-6 h-6 sm:w-8 sm:h-8 shrink-0" />
                  <span className="text-lg sm:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6]">{t('home.whyChooseUs.guaranteeValue')}</span>
                </div>
                <p className="text-[11px] sm:text-sm font-bold text-gray-500 dark:text-[#A9A197] uppercase tracking-widest">{t('home.whyChooseUs.guaranteeLabel')}</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
