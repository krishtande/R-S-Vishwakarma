import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Smile,
  Target,
  ShieldCheck,
  Hammer,
  ArrowRight,
} from 'lucide-react';
import TeamSection from '../components/home/TeamSection';
import { useLanguage } from '../context/LanguageContext';

const NUMBERS_STRIP = [
  {
    id: 'projects',
    icon: CheckCircle2,
    value: '500+',
    label: 'Projects Done',
  },
  {
    id: 'clients',
    icon: Smile,
    value: '450+',
    label: 'Happy Clients',
  },
  {
    id: 'years',
    icon: Clock,
    value: '20+',
    label: 'Years Experience',
  },
];

const MISSION_PILLAR_ICONS = [Target, ShieldCheck, Hammer];

const About = () => {
  const { t } = useLanguage();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const translatedPillars = t('about.pillars');
  const missionPillars = Array.isArray(translatedPillars) ? translatedPillars : [];

  return (
    <div className="bg-bg min-h-screen overflow-x-clip">
      {/* Parallax Hero */}
      <section
        ref={containerRef}
        className="relative h-[72vh] sm:h-[78vh] flex items-center justify-center overflow-hidden"
      >
        <motion.div style={{ y: y1 }} className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-dark/65 z-10" />
          <img
            src="https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&fm=webp&w=1400&q=78"
            alt="R.S. Vishwakarma Woodworking Workshop"
            fetchPriority="high"
            decoding="sync"
            className="w-full h-[120%] object-cover -mt-20"
          />
        </motion.div>

        <motion.div
          style={{ opacity }}
          className="relative z-20 text-center px-6 mt-14"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-accent font-bold tracking-[0.28em] uppercase text-xs sm:text-sm mb-4"
          >
            {t('about.heroBadge')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-4xl sm:text-6xl md:text-7xl font-heading font-bold text-white mb-4 sm:mb-6 drop-shadow-lg"
          >
            {t('about.heroTitleStart')}{' '}
            <span className="italic font-light text-accent">{t('about.heroTitleAccent')}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-gray-200 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto font-light px-2"
          >
            {t('about.heroSubtitle')}
          </motion.p>
        </motion.div>
      </section>

      {/* Compact Numbers Strip (Projects Done, Happy Clients, Years) */}
      <section
        id="about-numbers-strip"
        aria-label={t('about.numbersAriaLabel')}
        className="bg-dark text-white relative z-30 border-y border-accent/25"
      >
        <div className="container mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-10">
          <div className="grid grid-cols-3 gap-4 sm:gap-8 divide-x divide-white/10">
            {NUMBERS_STRIP.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id}
                  className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 px-2 text-center sm:text-left"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center shrink-0">
                    <Icon size={20} className="sm:w-[22px] sm:h-[22px]" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-4xl font-heading font-bold text-white leading-none">
                      {t(`about.numbers.${stat.id}.value`, stat.value)}
                    </div>
                    <div className="text-[11px] sm:text-xs uppercase tracking-widest text-gray-300 font-medium mt-1">
                      {t(`about.numbers.${stat.id}.label`, stat.label)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Company Story & Years of Experience */}
      <section className="py-16 md:py-24 relative z-20 bg-bg">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="w-full lg:w-1/2 relative"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl relative">
                <img
                  src="/master_quality.webp"
                  alt="Master Woodworking Craftsmanship"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <motion.div
                style={{ y: y2 }}
                className="absolute -bottom-8 right-2 sm:-right-6 bg-white dark:bg-[#1B1714] p-6 sm:p-7 rounded-3xl shadow-2xl dark:shadow-black/50 border border-gray-100 dark:border-white/15 max-w-xs hidden sm:block"
              >
                <div className="flex items-center gap-3 text-accent mb-3">
                  <Award size={32} />
                  <span className="font-heading font-bold text-2xl text-dark dark:text-[#F5EFE6]">
                    {t('about.qualityBadgeYears')}
                  </span>
                </div>
                <p className="font-heading font-bold text-lg text-dark dark:text-[#F5EFE6] mb-1">
                  {t('about.qualityBadgeTitle')}
                </p>
                <p className="text-gray-500 dark:text-[#A9A197] text-xs sm:text-sm leading-relaxed">
                  {t('about.qualityBadgeDesc')}
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="w-full lg:w-1/2"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-[2px] bg-accent" />
                <p className="text-accent font-bold tracking-[0.2em] uppercase text-sm sm:text-base">
                  {t('about.storyBadge')}
                </p>
              </div>
              <h2 className="text-3xl sm:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-6 leading-tight">
                {t('about.storyTitleStart')}{' '}
                <span className="italic font-light text-primary dark:text-accent">
                  {t('about.storyTitleAccent')}
                </span>
              </h2>
              <div className="space-y-5 text-base sm:text-lg text-gray-600 dark:text-[#B5ADA3] font-light leading-relaxed">
                <p>{t('about.storyP1')}</p>
                <p>{t('about.storyP2')}</p>
                <p>{t('about.storyP3')}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-20 sm:py-24 bg-white dark:bg-[#161311] relative transition-colors duration-300">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="flex items-center gap-4 mb-5">
                <div className="w-12 h-[2px] bg-accent" />
                <p className="text-accent font-bold tracking-[0.2em] uppercase text-sm sm:text-base">
                  {t('about.missionBadge')}
                </p>
              </div>
              <h2 className="text-3xl sm:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-6 leading-tight">
                {t('about.missionTitleStart')}{' '}
                <span className="italic font-light text-primary dark:text-accent">{t('about.missionTitleAccent')}</span>
              </h2>
              <p className="text-gray-600 dark:text-[#B5ADA3] text-base sm:text-lg font-light leading-relaxed mb-8">
                {t('about.missionDesc')}
              </p>

              <div className="space-y-4">
                {missionPillars.map((pillar, index) => {
                  const Icon = MISSION_PILLAR_ICONS[index] || Target;
                  return (
                    <div
                      key={pillar.title}
                      className="flex items-start gap-4 p-4 rounded-2xl bg-bg dark:bg-[#1B1714] border border-accent/15 dark:border-white/10"
                    >
                      <div className="w-11 h-11 rounded-xl bg-dark dark:bg-[#241F1B] border border-transparent dark:border-white/10 text-accent flex items-center justify-center shrink-0">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-dark dark:text-[#F5EFE6] text-lg mb-1">
                          {pillar.title}
                        </h3>
                        <p className="text-gray-600 dark:text-[#A9A197] text-sm font-light leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl relative group">
                <img
                  src="/craftsmanship.webp"
                  alt="Precision Carpentry & Wood Finish"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-[260px] sm:h-[380px] md:h-[480px] object-cover group-hover:scale-105 transition-transform duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <span className="inline-block px-3 py-1 rounded-full bg-accent text-dark text-xs font-bold uppercase tracking-wider mb-2">
                    {t('about.workshopTag')}
                  </span>
                  <p className="font-heading text-xl sm:text-2xl font-bold">
                    {t('about.workshopCaption')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Behind The Scenes - Workshop Gallery */}
      <section className="py-12 sm:py-20 bg-bg">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="text-center mb-8 sm:mb-16">
            <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-base mb-2 sm:mb-3">
              {t('about.behindBadge')}
            </p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
              {t('about.behindTitleStart')} <span className="italic text-primary dark:text-accent">{t('about.behindTitleAccent')}</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            <div className="col-span-2 md:col-span-2 aspect-[16/9] md:aspect-auto md:h-80 rounded-2xl sm:rounded-3xl overflow-hidden relative group shadow-md">
              <img
                src="https://images.unsplash.com/photo-1590494165264-1ebe3602eb80?auto=format&fit=crop&w=1200&q=80"
                alt="Timber Joinery at R.S. Vishwakarma Workshop"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            <div className="aspect-[4/3] sm:aspect-square md:aspect-auto md:h-80 rounded-2xl sm:rounded-3xl overflow-hidden relative group shadow-md">
              <img
                src="https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80"
                alt="Wood Polishing & Finishing"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            <div className="aspect-[4/3] sm:aspect-square md:aspect-auto md:h-72 rounded-2xl sm:rounded-3xl overflow-hidden relative group shadow-md">
              <img
                src="https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=800&q=80"
                alt="Custom Interior Styling"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>

            <div className="col-span-2 md:col-span-2 aspect-[16/9] md:aspect-auto md:h-72 rounded-2xl sm:rounded-3xl overflow-hidden relative group shadow-md">
              <img
                src="https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1200&q=80"
                alt="Completed Bespoke Bedroom Suite"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Team Section (Photo, Name, Role) */}
      <TeamSection bgClass="bg-white dark:bg-[#161311] transition-colors duration-300" />

      {/* Bottom Consultation CTA */}
      <section className="py-16 bg-bg">
        <div className="container mx-auto px-4 sm:px-6 md:px-12">
          <div className="bg-dark text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
            <div>
              <p className="text-accent uppercase tracking-widest text-xs font-bold mb-2">
                {t('about.cta.badge')}
              </p>
              <h2 className="text-2xl md:text-4xl font-heading font-bold text-white mb-2">
                {t('about.cta.title')}
              </h2>
              <p className="text-gray-300 text-sm md:text-base font-light max-w-2xl">
                {t('about.cta.subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white hover:text-dark font-semibold text-sm transition-colors"
              >
                {t('about.cta.viewProjects')}
              </Link>
              <Link
                to="/quote"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-accent text-white hover:bg-white hover:text-dark font-bold text-sm transition-colors"
              >
                {t('about.cta.requestQuote')} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
