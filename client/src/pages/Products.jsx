import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Search, Filter, X, Eye, SlidersHorizontal, MessageCircle } from 'lucide-react';
import TiltCard from '../components/ui/TiltCard';
import { getWhatsAppHref } from '../config/contactConfig';
import { useLanguage } from '../context/LanguageContext';
import { resolveOptimizedImage, handleImageFallback } from '../utils/imageUtils';

const getRelativeUrl = (url, width = 720) => resolveOptimizedImage(url, width);

const fallbackCategories = [
  { _id: 'cat_1', name: 'Chairs & Seating' },
  { _id: 'cat_2', name: 'Tables & Desks' },
  { _id: 'cat_3', name: 'Sofas & Couches' },
  { _id: 'cat_4', name: 'Beds & Wardrobes' },
  { _id: 'cat_5', name: 'Storage & Cabinets' }
];

const fallbackProducts = [
  {
    _id: 'prod_1',
    name: 'The Royal Teak Sofa',
    material: 'Premium Teak Wood, Velvet Upholstery',
    description: 'A masterpiece of classic design, this 3-seater sofa features hand-carved teak wood detailing and plush velvet seating.',
    price: 85000,
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80'],
    category: { _id: 'cat_3', name: 'Sofas & Couches' }
  },
  {
    _id: 'prod_2',
    name: 'Minimalist Oak Dining Set',
    material: 'Solid Oak Wood',
    description: 'A stunning 6-seater dining table with sleek, modern lines. Crafted from sustainably sourced solid oak.',
    price: 110000,
    images: ['https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=1200&q=80'],
    category: { _id: 'cat_2', name: 'Tables & Desks' }
  },
  {
    _id: 'prod_3',
    name: 'Executive Walnut Desk',
    material: 'Walnut Veneer, Solid Wood Frame',
    description: 'Command attention with this commanding executive desk. Features built-in cable management and soft-close drawers.',
    price: 65000,
    images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=80'],
    category: { _id: 'cat_2', name: 'Tables & Desks' }
  },
  {
    _id: 'prod_4',
    name: 'Hand-Carved Accent Chair',
    material: 'Rosewood, Linen',
    description: 'An exquisite accent chair featuring traditional floral carvings. A perfect statement piece.',
    price: 28000,
    images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'],
    category: { _id: 'cat_1', name: 'Chairs & Seating' }
  },
  {
    _id: 'prod_5',
    name: 'Modern Platform Bed',
    material: 'Mahogany, Leather Headboard',
    description: 'A luxurious king-size platform bed with a tufted genuine leather headboard and integrated nightstands.',
    price: 145000,
    images: ['https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&fm=webp&w=800&q=78'],
    category: { _id: 'cat_4', name: 'Beds & Wardrobes' }
  },
  {
    _id: 'prod_6',
    name: 'Custom Modular Wardrobe',
    material: 'Marine Grade Plywood, Acrylic Finish',
    description: 'Floor-to-ceiling modular wardrobe system with soft-close hinges, glass display drawers, and concealed LED strip lighting.',
    price: 185000,
    images: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&fm=webp&w=800&q=78'],
    category: { _id: 'cat_4', name: 'Beds & Wardrobes' }
  }
];

const Products = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Pagination
  const [searchParams, setSearchParams] = useSearchParams();
  const initialKeyword = searchParams.get('keyword') || '';
  const [keyword, setKeyword] = useState(initialKeyword);
  const [searchInput, setSearchInput] = useState(initialKeyword);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    // Fetch categories for the filter
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setCategories(data.data);
        } else {
          setCategories(fallbackCategories);
        }
      } catch (error) {
        console.warn('Failed to fetch categories, using fallback', error);
        setCategories(fallbackCategories);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const urlKeyword = searchParams.get('keyword') || '';
    setKeyword(urlKeyword);
    setSearchInput(urlKeyword);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          pageNumber: page,
          pageSize: 9,
          ...(keyword && { keyword }),
          ...(selectedCategory && { category: selectedCategory }),
          ...(appliedMinPrice && { minPrice: appliedMinPrice }),
          ...(appliedMaxPrice && { maxPrice: appliedMaxPrice })
        });
        
        const res = await fetch(`/api/products?${queryParams}`);
        const data = await res.json();
        if (data.success && data.data && data.data.length > 0) {
          setProducts(data.data);
          setTotalPages(data.pages || 1);
        } else if (!keyword && !selectedCategory && !appliedMinPrice && !appliedMaxPrice) {
          setProducts(fallbackProducts);
          setTotalPages(1);
        } else {
          setProducts(data.data || []);
          setTotalPages(data.pages || 1);
        }
      } catch (error) {
        console.warn('Failed to fetch products, using fallback', error);
        if (!keyword && !selectedCategory) {
          setProducts(fallbackProducts);
        } else {
          setProducts([]);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [keyword, selectedCategory, page, appliedMinPrice, appliedMaxPrice]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchInput !== keyword) {
        setKeyword(searchInput);
        setSearchParams(searchInput ? { keyword: searchInput } : {});
        setPage(1);
      }
    }, 400); // 400ms debounce
    return () => clearTimeout(timeoutId);
  }, [searchInput, keyword, setSearchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    setKeyword(searchInput);
    setSearchParams(searchInput ? { keyword: searchInput } : {});
    setPage(1);
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setPage(1);
  };

  const handleApplyFilters = () => {
    setAppliedMinPrice(minPriceInput);
    setAppliedMaxPrice(maxPriceInput);
    setPage(1);
  };

  return (
    <div className="pt-20 sm:pt-24 pb-16 bg-bg min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2 sm:mb-4">{t('products.pageTitle')}</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-[#B5ADA3] max-w-2xl mx-auto">{t('products.pageSubtitle')}</p>
        </div>

        {/* Search & Filter Bar - Sticky on Desktop, Normal Flow on Mobile */}
        <div className="bg-white/75 dark:bg-[#1B1714]/85 backdrop-blur-2xl p-3.5 sm:p-4 md:p-6 rounded-2xl sm:rounded-3xl shadow-xl shadow-primary/5 dark:shadow-black/40 border border-white/60 dark:border-white/10 mb-8 sm:mb-12 md:sticky md:top-24 z-30 flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-col md:flex-row gap-3 sm:gap-6 justify-between items-center">
            <form onSubmit={handleSearch} className="relative w-full md:w-1/2">
              <input 
                type="text"
                placeholder={t('products.searchPlaceholder')}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-24 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-white/50 dark:bg-[#241F1B] border border-white dark:border-white/10 text-sm sm:text-base text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] focus:bg-white dark:focus:bg-[#2C2621] focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all shadow-sm"
                autoComplete="off"
                name="mainSearchInput"
              />
              <Search className="absolute left-3.5 sm:left-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#9C9389]" size={18} />
              <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-dark dark:bg-accent text-white dark:text-dark px-4 sm:px-6 py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold tracking-wide hover:bg-accent dark:hover:bg-white hover:shadow-lg hover:shadow-accent/30 transition-all duration-300">
                {t('products.searchBtn')}
              </button>
            </form>

            <div className="flex items-center gap-2.5 sm:gap-4 w-full md:w-auto flex-1 justify-end">
              <div className="relative w-full md:w-64">
                <select 
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                  className="w-full appearance-none pl-10 sm:pl-12 pr-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-white/50 dark:bg-[#241F1B] border border-white dark:border-white/10 focus:bg-white dark:focus:bg-[#2C2621] focus:outline-none focus:border-accent focus:ring-4 focus:ring-accent/10 transition-all shadow-sm text-sm sm:text-base font-medium text-dark dark:text-[#F5EFE6] cursor-pointer"
                >
                  <option value="">{t('products.allCategories')}</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{t(`products.categories.${cat._id}`, cat.name)}</option>
                  ))}
                </select>
                <Filter className="absolute left-3.5 sm:left-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#9C9389] pointer-events-none" size={18} />
              </div>
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border transition-all flex items-center justify-center shrink-0 ${showFilters ? 'bg-accent text-white dark:text-dark border-accent shadow-lg shadow-accent/20' : 'bg-white/50 dark:bg-[#241F1B] border-white dark:border-white/10 text-gray-600 dark:text-[#D4CCC2] hover:bg-white dark:hover:bg-[#2C2621] hover:text-dark dark:hover:text-[#F5EFE6]'}`}
                title={t('products.advancedFiltersTitle')}
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-4 mt-2 border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-4 items-end">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 dark:text-[#9C9389] uppercase tracking-wider mb-2">{t('products.minPriceLabel')}</label>
                    <input 
                      type="number"
                      value={minPriceInput}
                      onChange={(e) => setMinPriceInput(e.target.value)}
                      placeholder={t('products.minPricePlaceholder')}
                      className="w-32 px-4 py-3 rounded-xl bg-white/50 dark:bg-[#241F1B] border border-white dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] focus:bg-white dark:focus:bg-[#2C2621] focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 dark:text-[#9C9389] uppercase tracking-wider mb-2">{t('products.maxPriceLabel')}</label>
                    <input 
                      type="number"
                      value={maxPriceInput}
                      onChange={(e) => setMaxPriceInput(e.target.value)}
                      placeholder={t('products.maxPricePlaceholder')}
                      className="w-32 px-4 py-3 rounded-xl bg-white/50 dark:bg-[#241F1B] border border-white dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] focus:bg-white dark:focus:bg-[#2C2621] focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all shadow-sm"
                    />
                  </div>
                  <button 
                    onClick={handleApplyFilters}
                    className="px-6 py-3 bg-dark dark:bg-accent text-white dark:text-dark rounded-xl font-bold tracking-wide hover:bg-accent dark:hover:bg-white transition-all shadow-sm"
                  >
                    {t('products.applyFilter')}
                  </button>
                  {(appliedMinPrice || appliedMaxPrice) && (
                    <button 
                      onClick={() => {
                        setMinPriceInput('');
                        setMaxPriceInput('');
                        setAppliedMinPrice('');
                        setAppliedMaxPrice('');
                        setPage(1);
                      }}
                      className="px-6 py-3 bg-gray-100 dark:bg-[#241F1B] text-gray-600 dark:text-[#D4CCC2] rounded-xl font-bold tracking-wide hover:bg-gray-200 dark:hover:bg-white/10 transition-all shadow-sm"
                    >
                      {t('products.clearFilter')}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <motion.div 
                key={item}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: item * 0.1 }}
                className="bg-white dark:bg-[#1B1714] p-4 rounded-xl shadow-sm border border-gray-100 dark:border-white/10"
              >
                <div className="bg-gray-200 dark:bg-[#241F1B] h-64 rounded-lg mb-4 animate-pulse flex items-center justify-center text-gray-400 dark:text-[#8E857B]">
                  {t('products.loadingText')}
                </div>
                <div className="h-6 bg-gray-200 dark:bg-[#241F1B] rounded w-3/4 mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-[#241F1B] rounded w-1/4 animate-pulse"></div>
              </motion.div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#1B1714] rounded-3xl border border-gray-100 dark:border-white/10 shadow-sm">
            <ShoppingBag className="mx-auto text-gray-300 dark:text-white/20 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-dark dark:text-[#F5EFE6] mb-2">{t('products.noProductsTitle')}</h2>
            <p className="text-gray-500 dark:text-[#A9A197]">{t('products.noProductsSubtitle')}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 mb-10 sm:mb-12">
              {products.map((product, index) => {
                const prodName = product._id ? t(`products.fallbackItems.${product._id}.name`, product.name) : product.name;
                const prodDesc = product._id ? t(`products.fallbackItems.${product._id}.description`, product.description) : product.description;
                const prodCatLabel = product.category?._id
                  ? t(`products.categories.${product.category._id}`, product.category.name || t('products.defaultCategoryLabel'))
                  : (product.category?.name || t('products.defaultCategoryLabel'));
                return (
                  <TiltCard key={product._id} className="h-full">
                    <motion.div 
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.8 }}
                      whileHover={{ y: -8 }}
                      className="group relative bg-bg dark:bg-[#1B1714] rounded-3xl md:rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl dark:shadow-black/40 transition-all duration-700 border border-white dark:border-white/10 hover:border-accent/20 dark:hover:border-accent/40 flex flex-col h-full"
                    >
                      {/* Product Image */}
                      <div 
                        onClick={() => setQuickViewProduct(product)}
                        className="relative h-[260px] sm:h-[320px] md:h-[380px] overflow-hidden cursor-pointer"
                      >
                        {product.images && product.images[0] ? (
                          <img src={getRelativeUrl(product.images[0], 720)} alt={prodName} loading="lazy" decoding="async" onError={handleImageFallback} className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-[#9C9389] font-medium bg-gray-100 dark:bg-[#241F1B]">{t('products.noImage')}</div>
                        )}
                        
                        {/* Desktop Hover Overlay */}
                        <div className="hidden md:flex absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex-col items-center justify-end pb-12 gap-4">
                          <Link 
                            to={`/quote?product=${encodeURIComponent(product.name)}`} 
                            onClick={(e) => e.stopPropagation()}
                            className="translate-y-8 group-hover:translate-y-0 transition-transform duration-500 bg-white text-dark font-bold tracking-widest uppercase text-xs px-8 py-3 rounded-full hover:bg-accent hover:text-white shadow-xl"
                          >
                            {t('products.requestQuote')}
                          </Link>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setQuickViewProduct(product); }} 
                            className="translate-y-8 group-hover:translate-y-0 transition-transform duration-500 delay-75 bg-transparent border border-white/50 text-white font-bold tracking-widest uppercase text-xs px-8 py-3 rounded-full hover:bg-white/20 hover:border-white backdrop-blur-sm" 
                            title={t('products.quickView')}
                          >
                            {t('products.quickView')}
                          </button>
                        </div>

                        {product.category && (
                          <div className="absolute top-4 left-4 md:top-6 md:left-6 bg-white/95 dark:bg-[#1B1714]/90 backdrop-blur-md px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[10px] md:text-xs font-bold text-dark dark:text-[#F5EFE6] shadow-md border border-white/50 dark:border-white/15 uppercase tracking-wider">
                            {prodCatLabel}
                          </div>
                        )}
                      </div>
                      
                      {/* Product Content */}
                      <div className="p-5 sm:p-6 md:p-8 flex flex-col flex-grow relative bg-white dark:bg-[#1B1714]">
                        <h2 
                          onClick={() => setQuickViewProduct(product)}
                          className="text-lg sm:text-xl md:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2 leading-snug group-hover:text-primary dark:group-hover:text-accent transition-colors duration-300 truncate cursor-pointer"
                        >
                          {prodName}
                        </h2>
                        <p className="text-gray-500 dark:text-[#A9A197] text-xs sm:text-sm mb-4 sm:mb-6 line-clamp-2 flex-grow leading-relaxed font-light">{prodDesc}</p>
                        
                        <div className="flex justify-between items-end mt-auto pt-3 border-t border-gray-100 dark:border-white/10">
                          <div>
                            <p className="text-[10px] sm:text-xs text-gray-400 dark:text-[#9C9389] uppercase tracking-widest font-bold mb-0.5">{t('products.startingAt')}</p>
                            <p className="text-dark dark:text-[#F5EFE6] font-heading font-bold text-xl sm:text-2xl">₹{product.price?.toLocaleString() || 0}</p>
                          </div>
                          
                          <button 
                            onClick={() => setQuickViewProduct(product)} 
                            className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full border border-gray-200 dark:border-white/15 text-gray-500 dark:text-[#D4CCC2] hover:border-accent hover:bg-accent hover:text-white dark:hover:text-dark transition-all shadow-sm"
                            title={t('products.quickView')}
                          >
                            <Eye size={18} />
                          </button>
                        </div>

                        {/* Direct Mobile Action Buttons */}
                        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-white/10">
                          <a
                            href={getWhatsAppHref(t('products.modal.whatsappMessage', { name: prodName, price: product.price?.toLocaleString() || 0 }))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 bg-green-50 dark:bg-[#132A1C] hover:bg-green-100 dark:hover:bg-[#193825] text-[#1da851] dark:text-[#4ade80] py-2 px-2 rounded-xl text-xs font-bold transition-colors"
                          >
                            <MessageCircle size={15} /> {t('products.whatsapp')}
                          </a>
                          <Link
                            to={`/quote?product=${encodeURIComponent(product.name)}`}
                            className="flex items-center justify-center gap-1 bg-dark dark:bg-accent hover:bg-primary dark:hover:bg-white text-white dark:text-dark py-2 px-2 rounded-xl text-xs font-bold transition-colors"
                          >
                            {t('products.getQuote')} <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  </TiltCard>
                );
              })}
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1B1714] text-dark dark:text-[#F5EFE6] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  {t('products.prevPage')}
                </button>
                <span className="font-medium text-gray-600 dark:text-[#B5ADA3]">
                  {t('products.pageOf', { current: page, total: totalPages })}
                </span>
                <button 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#1B1714] text-dark dark:text-[#F5EFE6] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                >
                  {t('products.nextPage')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Quick View Modal */}
      {createPortal(
        <AnimatePresence>
          {quickViewProduct && (() => {
            const modalName = quickViewProduct._id
              ? t(`products.fallbackItems.${quickViewProduct._id}.name`, quickViewProduct.name)
              : quickViewProduct.name;
            const modalDesc = quickViewProduct._id
              ? t(`products.fallbackItems.${quickViewProduct._id}.description`, quickViewProduct.description)
              : quickViewProduct.description;
            const modalMaterial = quickViewProduct._id
              ? t(
                  `products.fallbackItems.${quickViewProduct._id}.material`,
                  quickViewProduct.material || (quickViewProduct.materials ? quickViewProduct.materials.join(', ') : '')
                )
              : (quickViewProduct.material || (quickViewProduct.materials ? quickViewProduct.materials.join(', ') : ''));
            const modalCatLabel = quickViewProduct.category?._id
              ? t(`products.categories.${quickViewProduct.category._id}`, quickViewProduct.category.name || t('products.defaultCategoryLabel'))
              : (quickViewProduct.category?.name || t('products.defaultCategoryLabel'));

            return (
              <div className="fixed inset-0 z-[100] overflow-y-auto flex items-center justify-center p-4 sm:p-6">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-dark/70 backdrop-blur-sm"
                  onClick={() => setQuickViewProduct(null)}
                ></motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative bg-white dark:bg-[#1B1714] rounded-3xl md:rounded-[2rem] shadow-2xl border border-transparent dark:border-white/10 overflow-hidden w-full max-w-5xl flex flex-col md:flex-row max-h-[90vh] md:max-h-[80vh]"
                >
                  <button 
                    onClick={() => setQuickViewProduct(null)}
                    aria-label={t('common.close')}
                    className="absolute top-4 right-4 md:top-6 md:right-6 z-20 p-2.5 sm:p-3 bg-white/80 dark:bg-[#241F1B]/90 backdrop-blur-md hover:bg-white dark:hover:bg-accent text-dark dark:text-[#F5EFE6] dark:hover:text-dark rounded-full shadow-sm transition-all border border-white/50 dark:border-white/15"
                  >
                    <X size={20} />
                  </button>
                  
                  <div className="w-full md:w-1/2 bg-gray-50 dark:bg-[#14110F] h-56 sm:h-64 md:h-auto shrink-0 relative overflow-hidden group">
                    <span className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-[#8E857B] text-sm animate-pulse z-0">{t('products.loadingText')}</span>
                    {quickViewProduct.images && quickViewProduct.images[0] ? (
                      <img src={getRelativeUrl(quickViewProduct.images[0])} alt={modalName} className="relative z-10 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                    ) : (
                      <div className="relative z-10 w-full h-full flex items-center justify-center text-gray-400 dark:text-[#8E857B] bg-gray-100 dark:bg-[#241F1B] font-medium">{t('products.noImageAvailable')}</div>
                    )}
                    {quickViewProduct.category && (
                      <div className="absolute top-4 left-4 md:top-6 md:left-6 bg-white/95 dark:bg-[#1B1714]/90 backdrop-blur-md px-3 py-1 md:px-4 md:py-1.5 rounded-full text-[10px] md:text-xs font-bold text-dark dark:text-[#F5EFE6] uppercase tracking-wider shadow-lg border border-white/50 dark:border-white/15">
                        {modalCatLabel}
                      </div>
                    )}
                  </div>
                  
                  <div className="w-full md:w-1/2 p-5 sm:p-8 md:p-12 lg:p-16 flex flex-col overflow-y-auto bg-white dark:bg-[#1B1714]">
                    <div className="mb-4 sm:mb-8">
                      <h2 className="text-2xl sm:text-4xl lg:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2 sm:mb-4 leading-tight">{modalName}</h2>
                      <p className="text-2xl sm:text-3xl font-heading font-bold text-accent">₹{quickViewProduct.price?.toLocaleString() || 0}</p>
                    </div>
                    
                    <div className="prose text-gray-500 dark:text-[#A9A197] mb-6 sm:mb-10 max-w-none font-light leading-relaxed text-sm sm:text-base">
                      <p>{modalDesc}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
                      {quickViewProduct.dimensions && (
                        <div className="border-b border-gray-100 dark:border-white/10 pb-3">
                          <span className="block text-[11px] sm:text-xs uppercase tracking-wider font-bold text-gray-400 dark:text-[#9C9389] mb-1 flex items-center gap-2">
                            <SlidersHorizontal size={14} /> {t('products.modal.dimensions')}
                          </span>
                          <span className="text-dark dark:text-[#F5EFE6] font-medium text-sm">{quickViewProduct.dimensions}</span>
                        </div>
                      )}
                      {modalMaterial && (
                        <div className="border-b border-gray-100 dark:border-white/10 pb-3">
                          <span className="block text-[11px] sm:text-xs uppercase tracking-wider font-bold text-gray-400 dark:text-[#9C9389] mb-1">{t('products.modal.materials')}</span>
                          <span className="text-dark dark:text-[#F5EFE6] font-medium text-sm">
                            {modalMaterial}
                          </span>
                        </div>
                      )}
                      <div className="border-b border-gray-100 dark:border-white/10 pb-3">
                        <span className="block text-[11px] sm:text-xs uppercase tracking-wider font-bold text-gray-400 dark:text-[#9C9389] mb-1">{t('products.modal.availability')}</span>
                        <span className={`font-bold flex items-center gap-2 text-sm ${quickViewProduct.stock > 0 ? 'text-primary dark:text-accent' : 'text-accent'}`}>
                          <span className={`w-2 h-2 rounded-full ${quickViewProduct.stock > 0 ? 'bg-primary dark:bg-accent animate-pulse' : 'bg-accent'}`}></span>
                          {quickViewProduct.stock > 0 ? t('products.modal.inStock') : t('products.modal.madeToOrder')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-auto pt-4 flex flex-col sm:flex-row gap-3">
                      <a
                        href={getWhatsAppHref(t('products.modal.whatsappMessage', { name: modalName, price: quickViewProduct.price?.toLocaleString() || 0 }))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-[#25D366] hover:bg-[#20ba59] text-white text-center py-3.5 sm:py-4 rounded-full font-bold uppercase tracking-wider text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 transition-all"
                      >
                        <MessageCircle size={18} /> {t('products.modal.inquireWhatsapp')}
                      </a>
                      <Link 
                        to={`/quote?product=${encodeURIComponent(quickViewProduct.name)}`} 
                        className="flex-1 bg-dark dark:bg-accent text-white dark:text-dark text-center py-3.5 sm:py-4 rounded-full font-bold uppercase tracking-wider text-xs sm:text-sm hover:bg-accent dark:hover:bg-white transition-all duration-300 shadow-xl flex items-center justify-center gap-2"
                      >
                        {t('products.requestQuote')} <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })()}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default Products;
