import { motion } from 'framer-motion';
import { teamMembers } from '../../data/teamData';
import { useLanguage } from '../../context/LanguageContext';

const TeamSection = ({ bgClass = 'bg-bg' }) => {
  const { t } = useLanguage();
  return (
    <section
      className={`py-14 sm:py-20 md:py-28 ${bgClass} relative overflow-hidden`}
      aria-labelledby="team-section-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-8 sm:mb-16">
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm md:text-base mb-2 sm:mb-3 inline-block">
            {t('about.team.badge')}
          </p>
          <h2
            id="team-section-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-3 sm:mb-6 text-dark dark:text-[#F5EFE6]"
          >
            {t('about.team.title')}
          </h2>
          <p className="text-gray-500 dark:text-[#A9A197] max-w-2xl mx-auto text-sm sm:text-lg font-light">
            {t('about.team.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
          {teamMembers.map((member, index) => {
            const memberKey = member.id || `member-${index}`;
            const localizedName = t(`about.team.members.${memberKey}.name`, member.name);
            const localizedRole = t(`about.team.members.${memberKey}.role`, member.role);
            return (
              <motion.article
                key={member.id || member.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
                className="group relative rounded-2xl overflow-hidden shadow-lg bg-dark"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={member.image}
                    alt={localizedName}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300 pointer-events-none" />

                <div className="absolute bottom-0 left-0 w-full p-3 sm:p-5 md:p-6 translate-y-0 sm:translate-y-1 sm:group-hover:translate-y-0 transition-transform duration-300 text-center z-10">
                  <div className="w-8 sm:w-10 h-[1px] bg-accent mx-auto mb-1.5 sm:mb-2.5 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                  <h3 className="text-sm sm:text-xl md:text-2xl font-heading font-bold text-white mb-0.5 sm:mb-1 leading-tight">
                    {localizedName}
                  </h3>
                  <p className="text-accent text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest font-bold">
                    {localizedRole}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
