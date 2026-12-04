import { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ZoomIn,
  Images,
  MapPin,
} from 'lucide-react';
import TiltCard from '../components/ui/TiltCard';
import { getWhatsAppHref } from '../config/contactConfig';
import { useLanguage } from '../context/LanguageContext';

const BASE_CATEGORIES = [
  'All',
  'Residential',
  'Luxury Villas',
  'Commercial',
  'Office',
  'Hotels',
];

const FALLBACK_PROJECT_IMAGE =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80';

const getRelativeUrl = (url) => {
  if (!url) return '';
  const parts = url.split('/uploads/');
  if (parts.length > 1) {
    return `/uploads/${parts[1]}`;
  }
  return url;
};

const inferProjectCategory = (project) => {
  if (project?.category) return project.category;
  const hay = `${project?.title || ''} ${project?.description || ''}`.toLowerCase();
  if (hay.includes('villa')) return 'Luxury Villas';
  if (hay.includes('boardroom') || hay.includes('office')) return 'Office';
  if (hay.includes('hotel')) return 'Hotels';
  if (hay.includes('retail') || hay.includes('store') || hay.includes('boutique')) {
    return 'Commercial';
  }
  return 'Residential';
};

const fallbackProjects = [
  {
    _id: 'p1',
    title: 'Modern Luxury Villa',
    category: 'Luxury Villas',
    description:
      'Complete interior woodwork including a custom floating staircase, walk-in wardrobes, and a magnificent teak dining table for a 10,000 sq ft luxury villa.',
    location: 'Mumbai, Maharashtra',
    images: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    _id: 'p2',
    title: 'Corporate HQ Boardroom',
    category: 'Office',
    description:
      'Designed and installed a massive 20-seater conference table with integrated tech ports, along with acoustic wood paneling.',
    location: 'Pune, Maharashtra',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    _id: 'p3',
    title: 'Boutique Hotel Lobby',
    category: 'Hotels',
    description:
      "Statement reception desk crafted from reclaimed wood, paired with custom lounge seating that defines the hotel's rustic-luxury aesthetic.",
    location: 'Goa',
    images: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    _id: 'p4',
    title: 'Heritage Home Restoration',
    category: 'Residential',
    description:
      'Carefully restored 100-year-old carved wooden doors and pillars, maintaining historical integrity while adding modern durability.',
    location: 'Jaipur, Rajasthan',
    images: [
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    _id: 'p5',
    title: 'High-End Retail Store',
    category: 'Commercial',
    description:
      'Custom display cabinets with built-in lighting and a striking cash wrap counter for a luxury watch boutique.',
    location: 'Delhi',
    images: [
      'https://images.unsplash.com/photo-1604014237800-1c9102c219da?auto=format&fit=crop&w=1000&q=80',
    ],
  },
  {
    _id: 'p6',
    title: 'Minimalist Penthouse',
    category: 'Residential',
    description:
      'Space-saving built-in modular furniture with a seamless, handle-less design in matte oak finish.',
    location: 'Bangalore, Karnataka',
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
    ],
  },
];

const MATERIAL_KEYWORDS = {
  plywood: ['plywood', 'modular', 'wardrobe', 'kitchen', 'cabinet'],
  solidwood: ['teak', 'oak', 'sheesham', 'wood', 'carved', 'timber', 'reclaimed'],
  pvc: ['pvc', 'waterproof', 'vanity', 'washroom'],
  'mdf-hdhmr': ['mdf', 'hdhmr', 'matte', 'acoustic', 'paneling', 'panel', 'display'],
};

const LazyProjectImage = ({ src, alt, className = '' }) => {
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_PROJECT_IMAGE);

  useEffect(() => {
    setImgSrc(src || FALLBACK_PROJECT_IMAGE);
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gray-800/40 animate-pulse pointer-events-none"
        />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== FALLBACK_PROJECT_IMAGE) {
            setImgSrc(FALLBACK_PROJECT_IMAGE);
          } else {
            setLoaded(true);
          }
        }}
        className={className}
      />
    </>
  );
};

const Projects = () => {
  const { t } = useLanguage();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxImageLoaded, setLightboxImageLoaded] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'All';
  const activeMaterial = (searchParams.get('material') || '').toLowerCase();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setProjects(data.data);
        } else {
          setProjects(fallbackProjects);
        }
      } catch (error) {
        console.error('Failed to fetch projects', error);
        setProjects(fallbackProjects);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const normalizedProjects = useMemo(
    () =>
      projects.map((p) => ({
        ...p,
        resolvedCategory: inferProjectCategory(p),
      })),
    [projects]
  );

  const categories = useMemo(() => {
    const extras = new Set(
      normalizedProjects
        .map((p) => p.resolvedCategory)
        .filter((cat) => cat && !BASE_CATEGORIES.includes(cat))
    );
    return [...BASE_CATEGORIES, ...extras];
  }, [normalizedProjects]);

  const categoryCounts = useMemo(() => {
    const counts = { All: normalizedProjects.length };
    for (const p of normalizedProjects) {
      counts[p.resolvedCategory] = (counts[p.resolvedCategory] || 0) + 1;
    }
    return counts;
  }, [normalizedProjects]);

  const displayedProjects = useMemo(() => {
    const keywords =
      MATERIAL_KEYWORDS[activeMaterial] ||
      (activeMaterial ? [activeMaterial] : null);

    return normalizedProjects.filter((p) => {
      if (activeCategory !== 'All' && p.resolvedCategory !== activeCategory) {
        return false;
      }
      if (keywords) {
        const hay = `${p.title || ''} ${p.description || ''}`.toLowerCase();
        if (!keywords.some((kw) => hay.includes(kw))) return false;
      }
      return true;
    });
  }, [normalizedProjects, activeCategory, activeMaterial]);

  const handleCategoryChange = (category) => {
    const nextParams = {};
    if (category !== 'All') {
      nextParams.category = category;
    }
    setSearchParams(nextParams);
  };

  const openProjectModal = (project) => {
    setSelectedProject(project);
    setCurrentImageIndex(0);
    setLightboxImageLoaded(false);
    document.body.style.overflow = 'hidden';
  };

  const closeProjectModal = useCallback(() => {
    setSelectedProject(null);
    document.body.style.overflow = 'auto';
  }, []);

  const nextImage = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (selectedProject?.images?.length > 1) {
        setLightboxImageLoaded(false);
        setCurrentImageIndex((prev) => (prev + 1) % selectedProject.images.length);
      }
    },
    [selectedProject]
  );

  const prevImage = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (selectedProject?.images?.length > 1) {
        setLightboxImageLoaded(false);
        setCurrentImageIndex(
          (prev) =>
            (prev - 1 + selectedProject.images.length) %
            selectedProject.images.length
        );
      }
    },
    [selectedProject]
  );

  useEffect(() => {
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeProjectModal();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      } else if (e.key === 'ArrowLeft') {
        prevImage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, closeProjectModal, nextImage, prevImage]);

  const activeLightboxSrc =
    selectedProject?.images?.length > 0
      ? getRelativeUrl(selectedProject.images[currentImageIndex])
      : FALLBACK_PROJECT_IMAGE;

  return (
    <div className="bg-bg min-h-screen">
      {/* Header */}
      <section className="pt-28 pb-10 sm:pt-32 sm:pb-14 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[50%] h-[500px] bg-gradient-to-bl from-accent/5 to-transparent rounded-bl-full pointer-events-none"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/5 rounded-full blur-[50px] pointer-events-none"></div>

        <div className="container mx-auto px-4 sm:px-6 md:px-12 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 sm:gap-4 mb-4 sm:mb-6"
          >
            <div className="w-8 sm:w-12 h-[1px] bg-accent"></div>
            <h4 className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-base md:text-lg">
              {t('projects.sectionBadge')}
            </h4>
            <div className="w-8 sm:w-12 h-[1px] bg-accent"></div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-7xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-4 sm:mb-6 leading-tight"
          >
            {t('projects.titleStart')}{' '}
            <span className="italic font-light text-primary dark:text-accent">{t('projects.titleAccent')}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 dark:text-[#A9A197] text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed"
          >
            {t('projects.pageSubtitle')}
          </motion.p>
        </div>
      </section>

      {/* Category Filter Buttons */}
      <section className="pb-10 px-4 sm:px-6 md:px-8">
        <div className="container mx-auto flex flex-col items-center gap-4">
          <div
            className="flex flex-wrap justify-center gap-2.5 sm:gap-3"
            role="group"
            aria-label={t('projects.filterAriaLabel')}
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  aria-pressed={isActive}
                  className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-300 cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'bg-dark dark:bg-accent text-white dark:text-dark border-dark dark:border-accent shadow-lg shadow-dark/20 dark:shadow-black/30'
                      : 'bg-white dark:bg-[#1B1714] text-gray-600 dark:text-[#D4CCC2] border-gray-200 dark:border-white/10 hover:border-primary dark:hover:border-accent hover:text-dark dark:hover:text-[#F5EFE6]'
                  }`}
                >
                  <span>{t(`projects.categories.${cat}`, cat)}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 dark:bg-dark/15 text-accent dark:text-dark'
                        : 'bg-bg dark:bg-[#241F1B] text-gray-500 dark:text-[#A9A197]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {activeMaterial && (
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span className="px-4 py-1.5 rounded-full bg-primary/10 dark:bg-accent/15 text-primary dark:text-accent text-xs font-bold uppercase tracking-wider border border-primary/20 dark:border-accent/30">
                {t('projects.materialBadgeTemplate', {
                  material: t(
                    `projects.materialsMap.${activeMaterial}`,
                    activeMaterial.replace('-', ' & ')
                  ),
                })}
              </span>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="px-4 py-1.5 rounded-full bg-white dark:bg-[#1B1714] border border-gray-200 dark:border-white/15 text-gray-700 dark:text-[#D4CCC2] hover:border-dark dark:hover:border-accent text-xs font-semibold transition-colors cursor-pointer"
              >
                {t('projects.clearFilter')}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Completed Work Photo Grid */}
      <section className="pb-24 md:pb-32 px-4 sm:px-6 md:px-8">
        <div className="container mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="aspect-[4/3] bg-gray-200 dark:bg-[#241F1B] animate-pulse rounded-3xl"
                />
              ))}
            </div>
          ) : displayedProjects.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#1B1714] rounded-3xl border border-gray-100 dark:border-white/10 shadow-sm max-w-xl mx-auto px-6">
              <h3 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2">
                {t('projects.noProjectsTitle')}
              </h3>
              <p className="text-gray-500 dark:text-[#A9A197] text-sm mb-6">
                {t('projects.noProjectsSubtitle')}
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="px-6 py-2.5 rounded-full bg-dark dark:bg-accent text-white dark:text-dark text-sm font-semibold hover:bg-primary dark:hover:bg-white transition-colors cursor-pointer"
              >
                {t('projects.showAllProjects')}
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            >
              <AnimatePresence mode="popLayout">
                {displayedProjects.map((project, index) => {
                  const primaryImage =
                    project.images && project.images[0]
                      ? getRelativeUrl(project.images[0])
                      : FALLBACK_PROJECT_IMAGE;
                  const photoCount = project.images?.length || 1;
                  const projTitle = project._id
                    ? t(`projects.fallbackItems.${project._id}.title`, project.title)
                    : project.title;
                  const projDesc = project._id
                    ? t(`projects.fallbackItems.${project._id}.description`, project.description)
                    : project.description;
                  const projLoc = project.location
                    ? (project._id ? t(`projects.fallbackItems.${project._id}.location`, project.location) : project.location)
                    : '';
                  const projCat = t(`projects.categories.${project.resolvedCategory}`, project.resolvedCategory);

                  return (
                    <motion.div
                      key={project._id || index}
                      layout
                      initial={{ opacity: 0, scale: 0.96, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35 }}
                      className="h-full"
                    >
                      <TiltCard className="group h-full">
                        <article
                          role="button"
                          tabIndex={0}
                          onClick={() => openProjectModal(project)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openProjectModal(project);
                            }
                          }}
                          aria-label={projTitle}
                          className="relative aspect-[4/3] overflow-hidden rounded-3xl cursor-pointer shadow-md hover:shadow-2xl transition-shadow duration-500 bg-dark focus:outline-none focus:ring-4 focus:ring-accent/40"
                        >
                          <LazyProjectImage
                            src={primaryImage}
                            alt={projTitle}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                          />

                          {/* Gradient Scrim */}
                          <div className="absolute inset-0 bg-gradient-to-t from-dark/95 via-dark/35 to-dark/10 group-hover:from-dark/95 group-hover:via-dark/55 transition-colors duration-500" />

                          {/* Top Bar Badges */}
                          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2">
                            <span className="px-3 py-1 rounded-full bg-dark/75 backdrop-blur-md text-accent text-[11px] font-bold uppercase tracking-wider border border-white/15">
                              {projCat}
                            </span>
                            <div className="flex items-center gap-2">
                              {photoCount > 1 && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-dark/75 backdrop-blur-md text-white text-[11px] font-semibold border border-white/15">
                                  <Images size={12} /> {photoCount}
                                </span>
                              )}
                              <span className="w-9 h-9 rounded-full bg-white/90 text-dark flex items-center justify-center shadow-md opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                                <ZoomIn size={16} />
                              </span>
                            </div>
                          </div>

                          {/* Bottom Details */}
                          <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6">
                            {projLoc && (
                              <p className="inline-flex items-center gap-1.5 text-accent uppercase tracking-[0.15em] text-[11px] font-bold mb-1.5">
                                <MapPin size={12} />
                                {projLoc}
                              </p>
                            )}
                            <h3 className="font-heading font-bold text-white text-xl sm:text-2xl leading-snug mb-1.5 drop-shadow">
                              {projTitle}
                            </h3>
                            <p className="text-gray-200 text-xs sm:text-sm font-light line-clamp-2 leading-relaxed">
                              {projDesc}
                            </p>
                          </div>
                        </article>
                      </TiltCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedProject && (() => {
            const selTitle = selectedProject._id
              ? t(`projects.fallbackItems.${selectedProject._id}.title`, selectedProject.title)
              : selectedProject.title;
            const selDesc = selectedProject._id
              ? t(`projects.fallbackItems.${selectedProject._id}.description`, selectedProject.description)
              : selectedProject.description;
            const selLoc = selectedProject.location
              ? (selectedProject._id ? t(`projects.fallbackItems.${selectedProject._id}.location`, selectedProject.location) : selectedProject.location)
              : '';
            const selCat = t(`projects.categories.${selectedProject.resolvedCategory}`, selectedProject.resolvedCategory);

            return (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={selTitle}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 backdrop-blur-md p-4 md:p-8 overflow-y-auto"
                onClick={closeProjectModal}
              >
                <button
                  type="button"
                  aria-label={t('projects.lightbox.closeAria')}
                  onClick={closeProjectModal}
                  className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[110] text-white/75 hover:text-white bg-black/60 hover:bg-white/15 rounded-full p-2.5 transition-all cursor-pointer border border-white/15"
                >
                  <X size={26} />
                </button>

                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className="w-full max-w-5xl my-auto flex flex-col items-center relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative w-full h-[50vh] sm:h-[60vh] md:h-[68vh] flex items-center justify-center mb-5 bg-dark/50 rounded-2xl overflow-hidden border border-white/10">
                    {selectedProject.images &&
                      selectedProject.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label={t('projects.lightbox.prevPhotoAria')}
                            onClick={prevImage}
                            className="absolute left-3 z-20 text-white/80 hover:text-white bg-black/55 hover:bg-black/80 rounded-full p-2.5 transition-all cursor-pointer border border-white/15"
                          >
                            <ChevronLeft size={26} />
                          </button>
                          <button
                            type="button"
                            aria-label={t('projects.lightbox.nextPhotoAria')}
                            onClick={nextImage}
                            className="absolute right-3 z-20 text-white/80 hover:text-white bg-black/55 hover:bg-black/80 rounded-full p-2.5 transition-all cursor-pointer border border-white/15"
                          >
                            <ChevronRight size={26} />
                          </button>
                        </>
                      )}

                    {!lightboxImageLoaded && (
                      <span className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm animate-pulse">
                        {t('projects.lightbox.loadingHighRes')}
                      </span>
                    )}

                    <img
                      src={activeLightboxSrc}
                      alt={`${selTitle} - ${currentImageIndex + 1}`}
                      decoding="async"
                      className={`relative z-10 w-full h-full object-contain rounded-2xl transition-opacity duration-300 ${
                        lightboxImageLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ WebkitUserDrag: 'none' }}
                      onLoad={() => setLightboxImageLoaded(true)}
                    />

                    {selectedProject.images &&
                      selectedProject.images.length > 1 && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-black/65 backdrop-blur-md px-3.5 py-1.5 rounded-full text-white text-xs font-semibold border border-white/10">
                          {currentImageIndex + 1} / {selectedProject.images.length}
                        </div>
                      )}
                  </div>

                  {/* Multi-image Thumbnail Strip */}
                  {selectedProject.images && selectedProject.images.length > 1 && (
                    <div className="flex items-center justify-center gap-2.5 mb-5 flex-wrap">
                      {selectedProject.images.map((thumb, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`${selTitle} ${idx + 1}`}
                          onClick={() => {
                            if (idx !== currentImageIndex) {
                              setLightboxImageLoaded(false);
                              setCurrentImageIndex(idx);
                            }
                          }}
                          className={`w-16 h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                            idx === currentImageIndex
                              ? 'border-accent scale-105 shadow-lg'
                              : 'border-white/20 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={getRelativeUrl(thumb)}
                            alt={`${selTitle} ${idx + 1}`}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="text-center w-full max-w-3xl px-2">
                    <div className="flex items-center justify-center gap-2.5 flex-wrap mb-2.5">
                      <span className="px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold uppercase tracking-wider border border-accent/30">
                        {selCat}
                      </span>
                      {selLoc && (
                        <span className="inline-flex items-center gap-1 text-gray-300 text-xs sm:text-sm font-medium">
                          <MapPin size={13} className="text-accent" />
                          {selLoc}
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-white mb-2.5">
                      {selTitle}
                    </h3>
                    <p className="text-gray-300 text-sm sm:text-base font-light leading-relaxed mb-6">
                      {selDesc}
                    </p>

                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={getWhatsAppHref(
                          t('projects.lightbox.whatsappTemplate', { title: selTitle })
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-xl transition-all"
                      >
                        <MessageCircle size={16} /> {t('projects.lightbox.discussWhatsapp')}
                      </a>
                      <Link
                        to={`/quote?project=${encodeURIComponent(
                          selectedProject.title
                        )}&interest=${encodeURIComponent('Interior Design')}`}
                        onClick={closeProjectModal}
                        className="inline-flex items-center gap-2 bg-white text-dark hover:bg-accent hover:text-white px-6 py-3 rounded-full text-xs sm:text-sm font-bold shadow-xl transition-all"
                      >
                        {t('projects.lightbox.requestSimilarQuote')} <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default Projects;
