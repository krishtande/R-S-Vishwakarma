import { Phone, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  CONTACT_CONFIG,
  getTelHref,
  getWhatsAppHref,
} from '../../config/contactConfig';
import { useLanguage } from '../../context/LanguageContext';

const FloatingContactButtons = () => {
  const { t } = useLanguage();
  const callTitle = t('floating.callNowTitle', { phone: CONTACT_CONFIG.primaryPhoneDisplay });
  const whatsappTitle = t('floating.whatsappTitle', { phone: CONTACT_CONFIG.primaryPhoneDisplay });

  return (
    <div
      className="fixed bottom-24 right-3.5 md:bottom-8 md:right-8 z-40 flex flex-col items-end gap-2.5 md:gap-3 pointer-events-none"
      aria-label={t('floating.ariaLabel')}
    >
      {/* Floating Call Now Button */}
      <motion.a
        href={getTelHref()}
        aria-label={callTitle}
        title={callTitle}
        className="pointer-events-auto group flex items-center gap-2 md:gap-2.5 pl-1.5 pr-3.5 py-1.5 md:pl-2 md:pr-4 md:py-2 rounded-full bg-dark/95 text-white border border-accent/45 shadow-[0_10px_28px_rgba(31,31,31,0.28)] hover:bg-primary hover:border-accent hover:shadow-[0_14px_32px_rgba(93,64,55,0.38)] backdrop-blur-md transition-colors duration-300"
        initial={{ opacity: 0, y: 16, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.45, type: 'spring', stiffness: 240, damping: 20 }}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.96 }}
      >
        <span className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-accent text-dark flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
          <Phone size={15} className="md:w-[17px] md:h-[17px]" />
        </span>
        <span className="text-xs md:text-sm font-semibold tracking-wide whitespace-nowrap">
          {t('floating.callNow')}
        </span>
      </motion.a>

      {/* Floating WhatsApp Button (Bottom-Right) */}
      <motion.a
        href={getWhatsAppHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('floating.chatOnWhatsapp')}
        title={whatsappTitle}
        className="pointer-events-auto group relative flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-[#25D366] text-white rounded-full border border-white/25 shadow-[0_12px_30px_rgba(37,211,102,0.38)] hover:shadow-[0_16px_36px_rgba(37,211,102,0.52)] transition-shadow duration-300"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 220, damping: 18 }}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageCircle
          size={24}
          className="md:w-[27px] md:h-[27px] relative z-10"
        />

        {/* Desktop hover label */}
        <span className="hidden md:flex items-center pointer-events-none opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-200 absolute right-full mr-3 px-3 py-1.5 rounded-full bg-dark/95 text-white text-xs font-medium whitespace-nowrap border border-accent/30 shadow-lg">
          {t('floating.chatOnWhatsapp')}
        </span>

        {/* Subtle Pulse Effect */}
        <span className="absolute inset-0 rounded-full border-2 border-[#25D366] animate-ping opacity-45 pointer-events-none"></span>
      </motion.a>
    </div>
  );
};

export default FloatingContactButtons;
