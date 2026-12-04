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
    <section className="py-28 bg-white dark:bg-[#161311] relative transition-colors duration-300">
      <div className="container mx-auto px-6 md:px-12 max-w-6xl">
        <div className="text-center mb-16">
          <h4 className="text-accent font-bold tracking-[0.2em] uppercase text-xl md:text-2xl mb-4 inline-block">{t('home.materialComparison.badge')}</h4>
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-6">
            {t('home.materialComparison.titleStart')} <span className="italic font-light text-primary dark:text-accent">{t('home.materialComparison.titleAccent')}</span>
          </h2>
          <p className="text-gray-500 dark:text-[#A9A197] text-lg leading-relaxed max-w-xl mx-auto font-light">
            {t('home.materialComparison.subtitle')}
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl shadow-xl dark:shadow-black/40 border border-gray-100 dark:border-white/10">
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
