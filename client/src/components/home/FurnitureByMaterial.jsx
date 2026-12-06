import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { resolveOptimizedImage } from '../../utils/imageUtils';

const materials = [
  { id: 'plywood', name: 'Plywood Furniture', desc: 'Durable, versatile, and structurally superior for long-lasting interiors.', icon: '🪵', image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80' },
  { id: 'solidwood', name: 'Solid Wood Furniture', desc: 'Timeless elegance and unmatched strength with premium teak and oak.', icon: '🪚', image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1200&q=80' },
  { id: 'pvc', name: 'PVC Furniture', desc: '100% waterproof and termite-proof, perfect for wet areas.', icon: '🟩', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80' },
  { id: 'mdf-hdhmr', name: 'MDF & HDHMR Furniture', desc: 'Smooth finish for intricate designs, combined with highly moisture-resistant engineered wood for durability.', icon: '🟨', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80' }
];

const FurnitureByMaterial = () => {
  const { t } = useLanguage();
  const [activeId, setActiveId] = useState(materials[0].id);
  const activeBase = materials.find((m) => m.id === activeId) || materials[0];
  const activeName = t(`home.materials.items.${activeBase.id}.name`, activeBase.name);
  const activeDesc = t(`home.materials.items.${activeBase.id}.desc`, activeBase.desc);

  return (
    <section className="py-12 sm:py-20 md:py-28 bg-white dark:bg-[#161311] relative overflow-hidden transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-12 lg:gap-16">
          {/* Left: Interactive List */}
          <div className="lg:w-1/3 flex flex-col justify-center">
            <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4 inline-block">{t('home.materials.badge')}</p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-5 sm:mb-10">
              {t('home.materials.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.materials.titleAccent')}</span>
            </h2>
            
            <div className="grid grid-cols-2 lg:flex lg:flex-col gap-2.5 sm:gap-3 lg:gap-2">
              {materials.map((mat) => {
                const matName = t(`home.materials.items.${mat.id}.name`, mat.name);
                return (
                  <button
                    key={mat.id}
                    onMouseEnter={() => setActiveId(mat.id)}
                    onClick={() => setActiveId(mat.id)}
                    className={`flex items-center justify-between p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl transition-all duration-300 text-left ${
                      activeId === mat.id 
                        ? 'bg-primary dark:bg-accent text-white dark:text-dark shadow-xl lg:translate-x-2' 
                        : 'bg-bg dark:bg-[#241F1B] hover:bg-gray-100 dark:hover:bg-[#2E2722] text-dark dark:text-[#F5EFE6] lg:hover:translate-x-1 border border-transparent dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                      <span className="text-lg sm:text-2xl shrink-0">{mat.icon}</span>
                      <span className="font-bold text-xs sm:text-base lg:text-lg leading-tight truncate">{matName}</span>
                    </div>
                    {activeId === mat.id && (
                      <ArrowRight size={16} className="hidden lg:block text-accent dark:text-dark animate-pulse shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamic Display */}
          <div className="lg:w-2/3 relative min-h-[340px] sm:min-h-[460px] lg:min-h-[600px] rounded-2xl sm:rounded-[3rem] overflow-hidden shadow-2xl group">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBase.id}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
              >
                <img 
                  src={resolveOptimizedImage(activeBase.image, 900)} 
                  alt={activeName} 
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/45 to-transparent"></div>
                
                <div className="absolute bottom-0 left-0 w-full p-5 sm:p-10 md:p-14">
                  <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                  >
                    <span className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-accent/20 border border-accent/50 text-accent font-bold text-[10px] sm:text-xs uppercase tracking-widest mb-2.5 sm:mb-4 backdrop-blur-md">
                      {t('home.materials.featuredTag')}
                    </span>
                    <h3 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold text-white mb-2 sm:mb-4">
                      {activeName}
                    </h3>
                    <p className="text-gray-300 text-xs sm:text-base md:text-lg max-w-xl mb-5 sm:mb-8 font-light line-clamp-3 sm:line-clamp-none">
                      {activeDesc}
                    </p>
                    <Link 
                      to={`/projects?material=${activeBase.id}`}
                      className="inline-flex items-center gap-2 sm:gap-3 bg-white text-dark px-5 py-3 sm:px-8 sm:py-4 rounded-full font-bold hover:bg-accent hover:text-white transition-all duration-300 shadow-lg text-xs sm:text-base"
                    >
                      {t('home.materials.ctaTemplate', { material: activeName })} <ArrowRight size={16} />
                    </Link>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FurnitureByMaterial;
