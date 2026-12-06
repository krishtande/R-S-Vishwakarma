import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const FAQSection = () => {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(null);
  const translatedFaqs = t('home.faq.items');
  const faqs = Array.isArray(translatedFaqs) ? translatedFaqs : [];

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="py-12 sm:py-20 md:py-28 bg-white dark:bg-[#161311] relative transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-4xl">
        <div className="text-center mb-8 sm:mb-16">
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4 inline-block">{t('home.faq.badge')}</p>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
            {t('home.faq.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.faq.titleAccent')}</span>
          </h2>
        </div>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="border border-gray-200 dark:border-white/10 rounded-xl sm:rounded-2xl overflow-hidden bg-bg dark:bg-[#1B1714]"
            >
              <button 
                onClick={() => toggleFAQ(index)}
                className={`w-full px-4 py-4 sm:px-8 sm:py-6 flex justify-between items-center text-left transition-all duration-300 ${activeIndex === index ? 'bg-primary/5 dark:bg-accent/10 border-l-4 border-primary dark:border-accent' : 'hover:bg-gray-50 dark:hover:bg-white/5 border-l-4 border-transparent'}`}
              >
                <span className={`font-bold text-sm sm:text-lg pr-4 sm:pr-8 transition-colors ${activeIndex === index ? 'text-primary dark:text-accent' : 'text-dark dark:text-[#F5EFE6]'}`}>{faq.q}</span>
                <ChevronDown 
                  className={`flex-shrink-0 transition-transform duration-300 ${activeIndex === index ? 'rotate-180 text-primary dark:text-accent' : 'text-accent'}`} 
                  size={20} 
                />
              </button>
              
              <AnimatePresence>
                {activeIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-4 sm:px-8 pb-4 sm:pb-6 pt-2 text-xs sm:text-base text-gray-500 dark:text-[#A9A197] leading-relaxed border-t border-gray-100 dark:border-white/10">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
