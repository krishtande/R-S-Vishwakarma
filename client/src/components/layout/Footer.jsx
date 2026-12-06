import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle, Building } from 'lucide-react';
import { CONTACT_CONFIG, getTelHref, getWhatsAppHref } from '../../config/contactConfig';
import { useLanguage } from '../../context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-dark dark:bg-[#0B0908] text-white pt-12 sm:pt-16 pb-24 md:pb-8 border-t border-transparent dark:border-white/10">
      <div className="container mx-auto px-4 sm:px-6 md:px-12 grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 border-b border-gray-700 dark:border-white/10 pb-10 sm:pb-12">
        {/* Brand */}
        <div className="col-span-2 lg:col-span-1 space-y-4">
          <p className="text-2xl sm:text-3xl font-heading text-accent">{t('common.brandFull')}</p>
          <p className="text-sm sm:text-base text-gray-400 leading-relaxed">
            {t('footer.tagline')}
          </p>
          <div className="flex gap-4 pt-2">
            <a href={getTelHref()} aria-label={t('common.callNow')} title={`${t('common.callNow')} ${CONTACT_CONFIG.primaryPhoneDisplay}`} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-accent transition-colors"><Phone size={18} /></a>
            <a href={getWhatsAppHref()} target="_blank" rel="noopener noreferrer" aria-label={t('common.chatOnWhatsapp')} title={t('common.chatOnWhatsapp')} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-accent transition-colors"><MessageCircle size={18} /></a>
            <a href={`mailto:${CONTACT_CONFIG.email}`} aria-label={t('footer.emailLabel')} title={`${CONTACT_CONFIG.email}`} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-accent transition-colors"><Mail size={18} /></a>
            <a href={CONTACT_CONFIG.workshop.mapUrl} target="_blank" rel="noopener noreferrer" aria-label={t('footer.workshopLabel')} title={t('contact.maps.workshopTab')} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-accent transition-colors"><MapPin size={18} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-xl font-heading mb-6">{t('footer.quickLinksTitle')}</h2>
          <ul className="space-y-3 text-gray-400">
            <li><Link to="/about" className="hover:text-accent transition-colors">{t('footer.quickLinks.about')}</Link></li>
            <li><Link to="/services" className="hover:text-accent transition-colors">{t('footer.quickLinks.services')}</Link></li>
            <li><Link to="/projects" className="hover:text-accent transition-colors">{t('footer.quickLinks.projects')}</Link></li>
            <li><Link to="/products" className="hover:text-accent transition-colors">{t('footer.quickLinks.products')}</Link></li>
            <li><Link to="/blogs" className="hover:text-accent transition-colors">{t('footer.quickLinks.blogs')}</Link></li>
            <li><Link to="/contact" className="hover:text-accent transition-colors">{t('footer.quickLinks.contact')}</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h2 className="text-xl font-heading mb-6">{t('footer.categoriesTitle')}</h2>
          <ul className="space-y-3 text-gray-400">
            <li><Link to="/products?keyword=sofa" className="hover:text-accent transition-colors">{t('footer.categories.sofas')}</Link></li>
            <li><Link to="/products?keyword=bed" className="hover:text-accent transition-colors">{t('footer.categories.beds')}</Link></li>
            <li><Link to="/products?keyword=dining" className="hover:text-accent transition-colors">{t('footer.categories.dining')}</Link></li>
            <li><Link to="/products?keyword=desk" className="hover:text-accent transition-colors">{t('footer.categories.office')}</Link></li>
            <li><Link to="/products?keyword=chair" className="hover:text-accent transition-colors">{t('footer.categories.chairs')}</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="col-span-2 lg:col-span-1">
          <h2 className="text-xl font-heading mb-4 sm:mb-6">{t('footer.contactTitle')}</h2>
          <ul className="space-y-3.5 sm:space-y-4 text-sm sm:text-base text-gray-400">
            <li className="flex items-start gap-3">
              <Building className="text-accent mt-1 flex-shrink-0" size={20} />
              <a href={CONTACT_CONFIG.office.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{t('footer.officeLabel')} {t('contact.locations.office.address', CONTACT_CONFIG.office.address)}</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="text-accent mt-1 flex-shrink-0" size={20} />
              <a href={CONTACT_CONFIG.workshop.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{t('footer.workshopLabel')} {t('contact.locations.workshop.address', CONTACT_CONFIG.workshop.address)}</a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="text-accent flex-shrink-0" size={20} />
              <span>{t('footer.callLabel')} <a href={getTelHref(CONTACT_CONFIG.primaryPhone)} className="hover:text-accent transition-colors">{CONTACT_CONFIG.primaryPhoneDisplay}</a>, <a href={getTelHref(CONTACT_CONFIG.secondaryPhone)} className="hover:text-accent transition-colors">{CONTACT_CONFIG.secondaryPhoneShort}</a></span>
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="text-accent flex-shrink-0" size={20} />
              <a href={getWhatsAppHref()} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">{t('footer.whatsappLabel')} {CONTACT_CONFIG.primaryPhoneDisplay}</a>
            </li>
            <li className="flex items-center gap-3 min-w-0">
              <Mail className="text-accent flex-shrink-0" size={20} />
              <a href={`mailto:${CONTACT_CONFIG.email}`} className="hover:text-accent transition-colors break-all min-w-0">{CONTACT_CONFIG.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 pt-8 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm gap-4 text-center md:text-left">
        <p>&copy; {new Date().getFullYear()} {t('common.brandFull')}. {t('footer.copyright')}</p>
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          <Link to="/privacy" className="hover:text-white transition-colors">{t('footer.privacyPolicy')}</Link>
          <Link to="/terms" className="hover:text-white transition-colors">{t('footer.termsOfService')}</Link>
          <Link to="/admin" className="hover:text-white transition-colors opacity-30 hover:opacity-100">{t('footer.admin')}</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

