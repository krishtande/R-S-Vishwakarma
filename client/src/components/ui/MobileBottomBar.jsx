import { Link, useLocation } from 'react-router-dom';
import { Phone, MessageCircle, Sofa, FileText } from 'lucide-react';
import { getTelHref, getWhatsAppHref } from '../../config/contactConfig';
import { useLanguage } from '../../context/LanguageContext';

const MobileBottomBar = () => {
  const location = useLocation();
  const { t } = useLanguage();
  const whatsappUrl = getWhatsAppHref();

  // Hide on admin routes
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const isCurrent = (path) => location.pathname === path;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#161311]/95 backdrop-blur-xl border-t border-gray-200/80 dark:border-white/10 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_25px_rgba(0,0,0,0.45)] px-2 py-1.5 safe-area-pb">
      <div className="flex items-center justify-around gap-1 max-w-md mx-auto">
        {/* Direct Call Button */}
        <a
          href={getTelHref()}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl text-dark dark:text-[#F5EFE6] hover:bg-gray-50 dark:hover:bg-white/5 active:scale-95 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-0.5 shadow-sm">
            <Phone size={18} />
          </div>
          <span className="text-[11px] font-bold text-gray-700 dark:text-gray-200 leading-tight">{t('mobileBar.callNow')}</span>
        </a>

        {/* WhatsApp Direct Chat */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl text-dark dark:text-[#F5EFE6] hover:bg-green-50 dark:hover:bg-emerald-950/40 active:scale-95 transition-all text-center"
        >
          <div className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center mb-0.5 shadow-sm shadow-green-500/30">
            <MessageCircle size={20} />
          </div>
          <span className="text-[11px] font-bold text-[#1da851] dark:text-emerald-400 leading-tight">{t('mobileBar.whatsapp')}</span>
        </a>

        {/* Explore Products / Catalog */}
        <Link
          to="/products"
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl active:scale-95 transition-all text-center ${
            isCurrent('/products') ? 'text-primary dark:text-accent' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
          }`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-0.5 shadow-sm ${
            isCurrent('/products') ? 'bg-primary/10 dark:bg-accent/20 text-primary dark:text-accent' : 'bg-gray-100 dark:bg-[#241F1B] text-gray-600 dark:text-gray-300'
          }`}>
            <Sofa size={18} />
          </div>
          <span className="text-[11px] font-bold leading-tight">{t('mobileBar.catalog')}</span>
        </Link>

        {/* Free Estimate / Quote */}
        <Link
          to="/quote"
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl active:scale-95 transition-all text-center ${
            isCurrent('/quote') ? 'text-accent' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
          }`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-0.5 shadow-sm ${
            isCurrent('/quote') ? 'bg-accent/15 text-accent' : 'bg-accent/10 text-accent'
          }`}>
            <FileText size={18} />
          </div>
          <span className="text-[11px] font-bold text-accent leading-tight">{t('mobileBar.getQuote')}</span>
        </Link>
      </div>
    </div>
  );
};

export default MobileBottomBar;

