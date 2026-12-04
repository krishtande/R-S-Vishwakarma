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
    <section className="py-28 bg-white relative">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        <div className="text-center mb-16">
          <h4 className="text-accent font-bold tracking-[0.2em] uppercase text-xl md:text-2xl mb-4 inline-block">{t('home.faq.badge')}</h4>
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-dark">
            {t('home.faq.titleStart')} <span className="italic font-light text-primary">{t('home.faq.titleAccent')}</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="border border-gray-200 rounded-2xl overflow-hidden bg-bg"
            >
              <button 
                onClick={() => toggleFAQ(index)}
                className={`w-full px-8 py-6 flex justify-between items-center text-left transition-all duration-300 ${activeIndex === index ? 'bg-primary/5 border-l-4 border-primary' : 'hover:bg-gray-50 border-l-4 border-transparent'}`}
              >
                <span className={`font-bold text-lg pr-8 transition-colors ${activeIndex === index ? 'text-primary' : 'text-dark'}`}>{faq.q}</span>
                <ChevronDown 
                  className={`flex-shrink-0 transition-transform duration-300 ${activeIndex === index ? 'rotate-180 text-primary' : 'text-accent'}`} 
                  size={24} 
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
                    <div className="px-8 pb-6 pt-2 text-gray-500 leading-relaxed border-t border-gray-100">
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
