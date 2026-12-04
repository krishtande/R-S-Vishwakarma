import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, MapPin, Phone, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MagneticButton from '../ui/MagneticButton';
import LanguageSwitch from '../ui/LanguageSwitch';
import ThemeToggle from '../ui/ThemeToggle';
import { CONTACT_CONFIG, getTelHref, getWhatsAppHref } from '../../config/contactConfig';
import { useLanguage } from '../../context/LanguageContext';

const Navbar = () => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.trim().length > 0) {
        try {
          const res = await fetch(`/api/products?keyword=${searchQuery}&pageSize=5`);
          const data = await res.json();
          if (data.success) {
            setSuggestions(data.data);
            setShowSuggestions(true);
          }
        } catch (error) {
          console.error("Failed to fetch suggestions");
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };
    
    const timeoutId = setTimeout(() => {
      fetchSuggestions();
    }, 150); // Reduced debounce for faster suggestions
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${searchQuery}`);
      setIsSearchOpen(false);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };
  
  const isHome = location.pathname === '/';
  const isSolid = !isHome || isScrolled;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.about'), path: '/about' },
    { name: t('nav.services'), path: '/services' },
    { name: t('nav.products'), path: '/products' },
    { name: t('nav.projects'), path: '/projects' },
    { name: t('nav.gallery'), path: '/gallery' },
    { name: t('nav.blog'), path: '/blogs' },
    { name: t('nav.contact'), path: '/contact' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${isSolid ? 'bg-white/75 dark:bg-[#14110F]/85 backdrop-blur-xl shadow-lg shadow-gray-200/20 dark:shadow-black/40 py-4 border-b border-white/50 dark:border-white/10' : 'bg-gradient-to-b from-dark/60 to-transparent py-6'}`}>
      <div className="container mx-auto px-4 md:px-8 xl:px-12 flex justify-between items-center gap-3">
        {/* Logo */}
        <Link to="/" className={`font-heading font-bold flex items-center gap-2 transition-colors duration-300 shrink-0 whitespace-nowrap ${isSolid ? 'text-primary dark:text-[#F5EFE6]' : 'text-white drop-shadow-md'}`}>
          <span className="text-base sm:text-lg lg:text-xl xl:text-2xl tracking-tight">{t('common.brandName')}</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-5">
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} className={`font-medium whitespace-nowrap text-sm xl:text-[15px] relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:transition-all after:duration-300 hover:after:w-full transition-colors ${isSolid ? 'text-text dark:text-stone-200 hover:text-primary dark:hover:text-accent after:bg-primary dark:after:bg-accent' : 'text-white hover:text-white after:bg-accent drop-shadow-md'}`}>
              {link.name}
            </Link>
          ))}
          <div className="flex items-center relative">
            <AnimatePresence>
              {isSearchOpen && (
                <motion.form 
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 220, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  onSubmit={handleSearchSubmit}
                  className="mr-2"
                >
                  <input 
                    type="text"
                    placeholder={t('nav.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full px-4 py-1.5 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-accent ${isSolid ? 'bg-gray-100 dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] placeholder-gray-400' : 'bg-white/20 text-white placeholder-white/70 backdrop-blur-sm'}`}
                    autoFocus
                    autoComplete="off"
                    name="searchQueryInput"
                  />
                </motion.form>
              )}
            </AnimatePresence>
            <button 
              type="button"
              aria-label={t('nav.searchButton')}
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`transition-colors ${isSolid ? 'text-text dark:text-stone-200 hover:text-primary dark:hover:text-accent' : 'text-white hover:text-accent drop-shadow-md'} p-1`}
            >
              <Search size={20} />
            </button>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {isSearchOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full mt-4 right-0 w-80 bg-white dark:bg-[#1B1714] rounded-2xl shadow-xl border border-gray-100 dark:border-white/10 overflow-hidden z-50"
                >
                  {searchQuery.trim().length > 0 && (
                    <>
                      {suggestions.length > 0 ? (
                        <>
                          {suggestions.map(product => (
                            <div 
                              key={product._id} 
                              onClick={() => {
                                navigate(`/products?keyword=${product.name}`);
                                setIsSearchOpen(false);
                                setShowSuggestions(false);
                                setSearchQuery('');
                              }}
                              className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer border-b border-gray-50 dark:border-white/5 transition-colors"
                            >
                              {product.images && product.images[0] ? (
                                <img src={product.images[0]} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-white/10 flex-shrink-0"></div>
                              )}
                              <div>
                                <p className="text-sm font-bold text-dark dark:text-[#F5EFE6] line-clamp-1">{product.name}</p>
                                <p className="text-xs text-primary dark:text-accent font-medium">₹{product.price?.toLocaleString()}</p>
                              </div>
                            </div>
                          ))}
                          <div 
                            onClick={handleSearchSubmit}
                            className="p-3 text-center text-sm text-gray-500 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-white/5 hover:text-primary dark:hover:text-accent cursor-pointer transition-colors bg-gray-50/50 dark:bg-[#241F1B] border-b border-gray-100 dark:border-white/10"
                          >
                            {t('nav.viewAllResults', { query: searchQuery })}
                          </div>
                        </>
                      ) : (
                        <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-white/10">{t('nav.noProductsFound')}</div>
                      )}
                    </>
                  )}
                  
                  {/* Contact Info always shows when search is open */}
                  <div className="p-5 bg-white dark:bg-[#1B1714]">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">{t('nav.quickContact')}</p>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="text-accent mt-0.5 flex-shrink-0" />
                        <a href={CONTACT_CONFIG.office.mapUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent transition-colors leading-relaxed">
                          {t('contact.locations.office.address', CONTACT_CONFIG.office.address)}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone size={16} className="text-accent flex-shrink-0" />
                        <div className="flex flex-col gap-1">
                          <a href={getTelHref(CONTACT_CONFIG.primaryPhone)} className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent transition-colors font-medium">{CONTACT_CONFIG.primaryPhoneDisplay}</a>
                          <a href={getTelHref(CONTACT_CONFIG.secondaryPhone)} className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent transition-colors font-medium">{CONTACT_CONFIG.secondaryPhoneDisplay}</a>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail size={16} className="text-accent flex-shrink-0" />
                        <a href={`mailto:${CONTACT_CONFIG.email}`} className="text-sm text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent transition-colors font-medium">{CONTACT_CONFIG.email}</a>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle isSolid={isSolid} />
            <LanguageSwitch isSolid={isSolid} />
            <MagneticButton>
              <Link to="/quote" className={`px-4 lg:px-5 py-2.5 rounded-full font-medium transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 block whitespace-nowrap text-sm lg:text-base ${isSolid ? 'bg-primary text-white hover:bg-dark dark:bg-accent dark:text-dark dark:hover:bg-white shadow-primary/20' : 'bg-white text-dark hover:bg-accent hover:text-white shadow-black/20'}`}>
                {t('nav.getQuote')}
              </Link>
            </MagneticButton>
          </div>
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle isSolid={isSolid} />
          <LanguageSwitch isSolid={isSolid} />
          <button
            type="button"
            aria-label={isOpen ? t('nav.closeMenuAria') : t('nav.openMenuAria')}
            className={`focus:outline-none transition-colors ${isSolid ? 'text-text dark:text-[#F5EFE6]' : 'text-white drop-shadow-md'}`}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-[#161311] shadow-2xl border-t border-gray-100 dark:border-white/10 overflow-hidden max-h-[85vh] overflow-y-auto"
          >
            <div className="flex flex-col px-6 pt-5 pb-24 gap-4">
              {/* Theme & Language Switches in Mobile Drawer */}
              <div className="space-y-2.5">
                <ThemeToggle variant="drawer" />
                <LanguageSwitch variant="drawer" />
              </div>

              {/* Mobile Search Input */}
              <form onSubmit={(e) => { handleSearchSubmit(e); setIsOpen(false); }} className="relative w-full">
                <input 
                  type="text"
                  placeholder={t('nav.mobileSearchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 text-sm rounded-xl bg-gray-50 dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 focus:bg-white dark:focus:bg-[#2A241F] focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-accent text-dark dark:text-[#F5EFE6] placeholder-gray-400"
                  autoComplete="off"
                />
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              </form>

              {/* Quick Categories */}
              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">{t('nav.popularCollections')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: t('nav.chips.sofa'), kw: 'sofa' },
                    { label: t('nav.chips.bed'), kw: 'bed' },
                    { label: t('nav.chips.kitchen'), kw: 'kitchen' },
                    { label: t('nav.chips.office'), kw: 'office' },
                    { label: t('nav.chips.dining'), kw: 'dining' }
                  ].map((cat) => (
                    <button
                      key={cat.kw}
                      type="button"
                      onClick={() => {
                        navigate(`/products?keyword=${cat.kw}`);
                        setIsOpen(false);
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-[#241F1B] hover:bg-primary hover:text-white dark:hover:bg-accent dark:hover:text-dark rounded-full transition-colors text-gray-700 dark:text-gray-200"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation Links */}
              <div className="border-t border-gray-100 dark:border-white/10 pt-2 space-y-1">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link 
                      key={link.path} 
                      to={link.path} 
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-between text-base font-semibold py-2.5 px-3 rounded-xl transition-colors ${
                        isActive ? 'bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent' : 'text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{link.name}</span>
                      {isActive && <span className="w-2 h-2 rounded-full bg-primary dark:bg-accent"></span>}
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Quick Action Buttons */}
              <div className="border-t border-gray-100 dark:border-white/10 pt-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={getTelHref()}
                    className="flex items-center justify-center gap-2 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors"
                  >
                    <Phone size={14} /> {t('common.callNow')}
                  </a>
                  <a
                    href={getWhatsAppHref('Hello R.S. Vishwakarma & Company! I want to discuss a project.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-green-50 dark:bg-emerald-950/60 hover:bg-green-100 dark:hover:bg-emerald-900/60 text-[#1da851] dark:text-emerald-400 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#25D366]"></span> {t('common.whatsapp')}
                  </a>
                </div>

                <Link 
                  to="/quote" 
                  onClick={() => setIsOpen(false)} 
                  className="block bg-primary dark:bg-accent text-white dark:text-dark text-center py-3 rounded-xl text-sm font-bold shadow-md shadow-primary/20 hover:bg-dark dark:hover:bg-white transition-colors"
                >
                  {t('common.requestFreeEstimate')}
                </Link>
              </div>

              {/* Location Tag */}
              <div className="bg-gray-50 dark:bg-[#241F1B] rounded-xl p-3 text-[11px] text-gray-500 dark:text-gray-400 flex items-start gap-2">
                <MapPin size={14} className="text-accent mt-0.5 shrink-0" />
                <span>{t('nav.locationBanner')}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;

