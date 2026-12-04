import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Compass } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const NotFound = () => {
  const { t } = useLanguage();
  return (
    <div className="min-h-[80vh] bg-bg flex items-center justify-center px-6 pt-28 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full bg-white rounded-3xl p-10 text-center shadow-xl border border-gray-100"
      >
        <div className="w-16 h-16 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mx-auto mb-6">
          <Compass size={32} />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-2">{t('notFound.badge')}</p>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-dark mb-4">{t('notFound.title')}</h1>
        <p className="text-gray-500 font-light mb-8">
          {t('notFound.subtitle')}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-dark text-white px-6 py-3.5 rounded-full font-semibold hover:bg-primary transition-colors text-sm"
          >
            <Home size={16} /> {t('notFound.goHome')}
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 bg-bg border border-gray-200 text-dark px-6 py-3.5 rounded-full font-semibold hover:border-accent transition-colors text-sm"
          >
            <ArrowLeft size={16} /> {t('notFound.viewProducts')}
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
