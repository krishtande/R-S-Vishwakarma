import { motion } from 'framer-motion';
import { teamMembers } from '../../data/teamData';

const TeamSection = ({ bgClass = 'bg-bg' }) => {
  return (
    <section
      className={`py-20 sm:py-28 ${bgClass} relative overflow-hidden`}
      aria-labelledby="team-section-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <div className="text-center mb-12 sm:mb-16">
          <h4 className="text-accent font-bold tracking-[0.2em] uppercase text-sm sm:text-base md:text-lg mb-3 inline-block">
            Our People
          </h4>
          <h2
            id="team-section-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold mb-4 sm:mb-6 text-dark"
          >
            Meet The <span className="italic text-primary">Experts</span>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-sm sm:text-lg font-light">
            Behind every masterpiece is a team of dedicated professionals. From
            visionary architects to master craftsmen, our team is our greatest
            asset.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {teamMembers.map((member, index) => (
            <motion.article
              key={member.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              className="group relative rounded-2xl overflow-hidden shadow-lg bg-dark"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300 pointer-events-none" />

              <div className="absolute bottom-0 left-0 w-full p-5 sm:p-6 translate-y-1 group-hover:translate-y-0 transition-transform duration-300 text-center z-10">
                <div className="w-10 h-[1px] bg-accent mx-auto mb-2.5 opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                <h3 className="text-xl sm:text-2xl font-heading font-bold text-white mb-1">
                  {member.name}
                </h3>
                <p className="text-accent text-xs uppercase tracking-widest font-bold">
                  {member.role}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
