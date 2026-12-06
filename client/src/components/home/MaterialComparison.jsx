import { motion } from 'framer-motion';
import { Star, ShieldCheck, Droplets, Gem } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const comparisons = [
  { material: 'Plywood', waterproof: 5, strength: 5, premium: 5, desc: 'Top choice for modular kitchens and heavy-duty furniture.' },
  { material: 'MDF', waterproof: 2, strength: 3, premium: 3, desc: 'Great for dry areas and intricate routing/painting work.' },
  { material: 'PVC Board', waterproof: 5, strength: 4, premium: 4, desc: '100% waterproof, best for bathroom vanities.' },
  { material: 'WPC Board', waterproof: 5, strength: 5, premium: 5, desc: 'Wood Polymer Composite. The ultimate weatherproof material.' },
];

const renderStars = (count) => {
  return [...Array(5)].map((_, i) => (
    <Star 
      key={i} 
      size={18} 
      className={`${i < count ? 'text-accent fill-accent' : 'text-gray-300 dark:text-white/20'}`} 
    />
  ));
};

const MaterialComparison = () => {
  const { t } = useLanguage();
  const translatedRows = t('home.materialComparison.rows');
  const localizedRows = Array.isArray(translatedRows) ? translatedRows : [];

  return (
    <section className="py-12 sm:py-20 md:py-28 bg-white dark:bg-[#161311] relative transition-colors duration-300">
      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-6xl">
        <div className="text-center mb-8 sm:mb-16">
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-4 inline-block">{t('home.materialComparison.badge')}</p>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-3 sm:mb-6">
            {t('home.materialComparison.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.materialComparison.titleAccent')}</span>
          </h2>
          <p className="text-gray-500 dark:text-[#A9A197] text-sm sm:text-lg leading-relaxed max-w-xl mx-auto font-light">
            {t('home.materialComparison.subtitle')}
          </p>
        </div>

        {/* Mobile Card View (no horizontal table scrolling) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:hidden">
          {comparisons.map((row, index) => {
            const loc = localizedRows[index] || {};
            return (
              <div
                key={index}
                className="bg-bg dark:bg-[#1B1714] rounded-2xl p-4 border border-gray-100 dark:border-white/10 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-white/10 pb-2">
                  <h3 className="font-heading font-bold text-dark dark:text-[#F5EFE6] text-base">
                    {loc.material || row.material}
                  </h3>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-[#A9A197] font-medium">
                      <Droplets size={14} className="text-accent" /> {t('home.materialComparison.headers.waterProof')}
                    </span>
                    <div className="flex gap-0.5 scale-90 origin-right">{renderStars(row.waterproof)}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-[#A9A197] font-medium">
                      <ShieldCheck size={14} className="text-accent" /> {t('home.materialComparison.headers.strength')}
                    </span>
                    <div className="flex gap-0.5 scale-90 origin-right">{renderStars(row.strength)}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-gray-600 dark:text-[#A9A197] font-medium">
                      <Gem size={14} className="text-accent" /> {t('home.materialComparison.headers.premiumFeel')}
                    </span>
                    <div className="flex gap-0.5 scale-90 origin-right">{renderStars(row.premium)}</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-[#A9A197] pt-1 leading-relaxed">
                  {loc.desc || row.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto rounded-3xl shadow-xl dark:shadow-black/40 border border-gray-100 dark:border-white/10">
          <table className="w-full text-left bg-white dark:bg-[#1B1714] border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-dark dark:bg-[#0C0A09] text-white">
                <th className="p-6 font-heading text-xl rounded-tl-3xl">{t('home.materialComparison.headers.material')}</th>
                <th className="p-6">
                  <div className="flex items-center gap-2"><Droplets size={20} className="text-accent" /> {t('home.materialComparison.headers.waterProof')}</div>
                </th>
                <th className="p-6">
                  <div className="flex items-center gap-2"><ShieldCheck size={20} className="text-accent" /> {t('home.materialComparison.headers.strength')}</div>
                </th>
                <th className="p-6">
                  <div className="flex items-center gap-2"><Gem size={20} className="text-accent" /> {t('home.materialComparison.headers.premiumFeel')}</div>
                </th>
                <th className="p-6 rounded-tr-3xl">{t('home.materialComparison.headers.bestFor')}</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((row, index) => {
                const loc = localizedRows[index] || {};
                return (
                  <motion.tr 
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className={`border-b border-gray-100 dark:border-white/10 hover:bg-primary/5 dark:hover:bg-accent/10 hover:shadow-md transition-all duration-300 relative group ${index === comparisons.length - 1 ? 'border-0' : ''}`}
                  >
                    <td className="p-6 font-bold text-dark dark:text-[#F5EFE6] text-lg">{loc.material || row.material}</td>
                    <td className="p-6">
                      <div className="flex gap-1">{renderStars(row.waterproof)}</div>
                    </td>
                    <td className="p-6">
                      <div className="flex gap-1">{renderStars(row.strength)}</div>
                    </td>
                    <td className="p-6">
                      <div className="flex gap-1">{renderStars(row.premium)}</div>
                    </td>
                    <td className="p-6 text-sm text-gray-500 dark:text-[#A9A197]">{loc.desc || row.desc}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default MaterialComparison;
