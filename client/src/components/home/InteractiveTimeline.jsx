import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';

const InteractiveTimeline = () => {
  const { t } = useLanguage();
  const translatedSteps = t('home.timeline.steps');
  const timelineSteps = Array.isArray(translatedSteps) ? translatedSteps : [];

  return (
    <section className="py-14 sm:py-20 md:py-28 bg-dark text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      
      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-10 sm:mb-16 md:mb-20">
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4 inline-block">{t('home.timeline.badge')}</p>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold mb-3 sm:mb-6 text-white drop-shadow-md">
            {t('home.timeline.titleStart')} <span className="italic text-accent">{t('home.timeline.titleAccent')}</span>
          </h2>
        </div>

        <div className="relative max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 sm:gap-y-12 md:gap-y-16 gap-x-4 sm:gap-x-8 relative">
            {timelineSteps.map((step, index) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="relative flex flex-col items-center text-center group"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-dark border-2 border-accent text-accent flex items-center justify-center font-bold text-base sm:text-lg mb-3 sm:mb-6 relative z-10 group-hover:bg-accent group-hover:text-dark transition-colors duration-300">
                  {step.id}
                </div>
                <h3 className="text-base sm:text-xl font-heading font-bold mb-1 sm:mb-2 text-white">{step.title}</h3>
                <p className="text-gray-400 text-xs sm:text-sm max-w-[200px] leading-snug">{step.desc}</p>
                
                {/* Connector line for all but the last item in desktop, and all but last in every second item for mobile */}
                {index < timelineSteps.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-[calc(50%+24px)] w-[calc(100%-48px)] h-[2px] bg-white/20 group-hover:bg-accent/50 transition-colors duration-300"></div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveTimeline;
