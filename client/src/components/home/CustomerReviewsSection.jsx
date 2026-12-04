import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { customerReviews } from '../../data/reviewsData';
import { useLanguage } from '../../context/LanguageContext';

const MAX_STARS = 5;

const clampRating = (rating) => {
  const num = Number(rating);
  if (Number.isNaN(num)) return MAX_STARS;
  return Math.min(MAX_STARS, Math.max(1, Math.round(num)));
};

const CustomerReviewsSection = () => {
  const { t } = useLanguage();
  const swiperRef = useRef(null);

  if (!customerReviews || customerReviews.length === 0) {
    return null;
  }

  return (
    <section
      className="py-20 sm:py-28 bg-bg relative overflow-hidden"
      aria-labelledby="customer-reviews-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        {/* Header + Slider Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="text-center md:text-left">
            <h4 className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-3">
              {t('home.reviews.badge')}
            </h4>
            <h2
              id="customer-reviews-heading"
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] leading-tight"
            >
              {t('home.reviews.title')}
            </h2>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-3">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={t('home.reviews.prevAria')}
              className="w-11 h-11 rounded-full bg-white dark:bg-[#1B1714] border border-gray-200 dark:border-white/15 text-dark dark:text-[#F5EFE6] hover:bg-dark hover:text-white hover:border-dark dark:hover:bg-accent dark:hover:text-dark dark:hover:border-accent flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label={t('home.reviews.nextAria')}
              className="w-11 h-11 rounded-full bg-white dark:bg-[#1B1714] border border-gray-200 dark:border-white/15 text-dark dark:text-[#F5EFE6] hover:bg-dark hover:text-white hover:border-dark dark:hover:bg-accent dark:hover:text-dark dark:hover:border-accent flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Responsive Review Slider */}
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          modules={[Pagination, Autoplay, A11y]}
          grabCursor={true}
          loop={customerReviews.length > 2}
          spaceBetween={24}
          slidesPerView={1}
          breakpoints={{
            768: {
              slidesPerView: 2,
              spaceBetween: 24,
            },
          }}
          pagination={{ clickable: true }}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          className="customer-reviews-swiper !pb-14"
        >
          {customerReviews.map((review, index) => {
            const stars = clampRating(review.rating);
            const localizedName = t(`home.reviews.items.${review.id}.name`, review.customerName || '');
            const localizedRole = review.role
              ? t(`home.reviews.items.${review.id}.role`, review.role)
              : t(`home.reviews.items.${review.id}.project`, '');
            const localizedText = t(`home.reviews.items.${review.id}.text`, review.reviewText || '');
            const initial = (localizedName || 'C').trim().charAt(0).toUpperCase();

            return (
              <SwiperSlide key={review.id || index} className="!h-auto">
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.45 }}
                  className="bg-white dark:bg-[#1B1714] rounded-3xl p-7 sm:p-9 shadow-sm hover:shadow-xl dark:shadow-black/40 border border-gray-100 dark:border-white/10 h-full flex flex-col justify-between relative overflow-hidden transition-all duration-300 group"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -top-6 -right-6 text-primary/5 dark:text-white/[0.04] group-hover:text-accent/10 transition-colors duration-500 pointer-events-none"
                  >
                    <Quote size={120} />
                  </div>

                  <div>
                    {/* Star Rating */}
                    <div
                      className="flex items-center gap-1 mb-5 relative z-10"
                      aria-label={t('home.reviews.starAria', { rating: stars })}
                    >
                      {Array.from({ length: MAX_STARS }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={18}
                          className={
                            idx < stars
                              ? 'text-accent fill-current'
                              : 'text-gray-200 dark:text-white/20'
                          }
                        />
                      ))}
                    </div>

                    {/* Review Text */}
                    <p className="text-dark/85 dark:text-[#E5DED4] font-heading italic text-lg sm:text-xl leading-relaxed mb-8 relative z-10">
                      &ldquo;{localizedText}&rdquo;
                    </p>
                  </div>

                  {/* Customer Info */}
                  <div className="flex items-center gap-4 pt-5 border-t border-gray-100 dark:border-white/10 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-dark to-primary flex items-center justify-center font-bold text-white text-lg shadow-sm shrink-0">
                      {initial}
                    </div>
                    <div>
                      <h3 className="font-bold text-dark dark:text-[#F5EFE6] text-base sm:text-lg leading-snug">
                        {localizedName}
                      </h3>
                      {localizedRole && (
                        <p className="text-xs text-gray-500 dark:text-[#A9A197] uppercase tracking-wider mt-0.5">
                          {localizedRole}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.article>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
};

export default CustomerReviewsSection;
