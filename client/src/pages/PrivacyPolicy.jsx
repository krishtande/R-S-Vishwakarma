import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Phone } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CONTACT_CONFIG, getTelHref } from '../config/contactConfig';
import { useLanguage } from '../context/LanguageContext';

const PrivacyPolicy = () => {
  const { t } = useLanguage();
  const translatedSections = t('legal.privacy.sections');
  const sections = Array.isArray(translatedSections) ? translatedSections : [];

  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title={t('legal.privacy.pageTitle')}
        subtitle={t('legal.privacy.pageSubtitle')}
        image="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-4xl mt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-[#1B1714] rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 shadow-xl dark:shadow-black/40 border border-gray-100 dark:border-white/10 space-y-6 sm:space-y-8"
        >
          <div className="flex items-center gap-3 text-primary dark:text-accent font-semibold text-sm border-b border-gray-100 dark:border-white/10 pb-6">
            <ShieldCheck className="text-accent shrink-0" size={22} />
            <span>{t('legal.privacy.lastUpdated', { year: new Date().getFullYear() })}</span>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="space-y-2">
              <h2 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6]">{section.title}</h2>
              <p className="text-gray-600 dark:text-[#B5ADA3] leading-relaxed font-light">
                {section.body
                  .replace('{email}', CONTACT_CONFIG.email)
                  .replace('{phone}', CONTACT_CONFIG.primaryPhoneDisplay)}
              </p>
            </div>
          ))}

          <div className="bg-bg dark:bg-[#161311] rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-start sm:items-center border border-gray-200/70 dark:border-white/10">
            <div className="flex items-center gap-2.5 sm:gap-3 text-sm text-dark dark:text-[#F5EFE6] font-medium min-w-0 max-w-full">
              <Mail size={18} className="text-accent shrink-0" />
              <a href={`mailto:${CONTACT_CONFIG.email}`} className="hover:text-primary dark:hover:text-accent transition-colors break-all">
                {CONTACT_CONFIG.email}
              </a>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3 text-sm text-dark dark:text-[#F5EFE6] font-medium shrink-0">
              <Phone size={18} className="text-accent shrink-0" />
              <a href={getTelHref()} className="hover:text-primary dark:hover:text-accent transition-colors">
                {CONTACT_CONFIG.primaryPhoneDisplay}
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
