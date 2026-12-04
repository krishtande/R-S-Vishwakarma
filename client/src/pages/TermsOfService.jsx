import { motion } from 'framer-motion';
import { FileCheck2, MapPin } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CONTACT_CONFIG } from '../config/contactConfig';
import { useLanguage } from '../context/LanguageContext';

const TermsOfService = () => {
  const { t } = useLanguage();
  const translatedTerms = t('legal.terms.sections');
  const terms = Array.isArray(translatedTerms) ? translatedTerms : [];

  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title={t('legal.terms.pageTitle')}
        subtitle={t('legal.terms.pageSubtitle')}
        image="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-4xl mt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#1B1714] rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 shadow-xl dark:shadow-black/40 border border-gray-100 dark:border-white/10 space-y-6 sm:space-y-8"
        >
          <div className="flex items-center gap-3 text-primary dark:text-accent font-semibold text-sm border-b border-gray-100 dark:border-white/10 pb-6">
            <FileCheck2 className="text-accent shrink-0" size={22} />
            <span>{t('legal.terms.bannerNote')}</span>
          </div>

          {terms.map((item) => (
            <div key={item.title} className="space-y-2">
              <h2 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6]">{item.title}</h2>
              <p className="text-gray-600 dark:text-[#B5ADA3] leading-relaxed font-light">
                {item.body
                  .replace('{phone}', CONTACT_CONFIG.primaryPhoneDisplay)
                  .replace('{email}', CONTACT_CONFIG.email)}
              </p>
            </div>
          ))}

          <div className="bg-bg dark:bg-[#161311] rounded-2xl p-4 sm:p-6 flex items-start gap-3 text-sm text-gray-600 dark:text-[#B5ADA3] border border-gray-200/70 dark:border-white/10 min-w-0">
            <MapPin size={18} className="text-accent mt-0.5 shrink-0" />
            <span className="break-words min-w-0">
              {t('legal.terms.officePrefix')} {CONTACT_CONFIG.office.address} · {t('legal.terms.workshopPrefix')} {CONTACT_CONFIG.workshop.address}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
