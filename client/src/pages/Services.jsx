import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sofa, PenTool, Building2, Zap, Palette, Paintbrush,
  Droplets, Hammer, GlassWater, Blinds, Wind, ArrowRight, CheckCircle2, Phone
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { companyServices } from '../data/servicesData';
import { CONTACT_CONFIG, getTelHref } from '../config/contactConfig';

const iconMap = {
  Sofa, PenTool, Building2, Zap, Palette, Paintbrush,
  Droplets, Hammer, GlassWater, Blinds, Wind,
};

const Services = () => {
  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title="Turnkey Services"
        subtitle="End-to-end custom furniture, architectural woodwork, civil construction, and interior finishing under one roof"
        image="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {companyServices.map((service, index) => {
            const Icon = iconMap[service.iconName] || Sofa;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ delay: (index % 3) * 0.08, duration: 0.5 }}
                className="bg-white rounded-3xl p-7 sm:p-8 shadow-sm hover:shadow-xl border border-gray-100 flex flex-col justify-between transition-all duration-300 group"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-bg text-dark flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300 border border-gray-100">
                    <Icon size={28} />
                  </div>
                  <h2 className="text-2xl font-heading font-bold text-dark mb-3">{service.title}</h2>
                  <p className="text-gray-500 text-sm font-light leading-relaxed mb-6">{service.summary}</p>
                  <ul className="space-y-2 mb-8">
                    {service.items.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 size={15} className="text-accent shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/quote?interest=${encodeURIComponent(service.quoteInterest)}&product=${encodeURIComponent(service.title)}`}
                  className="inline-flex items-center justify-between px-5 py-3 rounded-2xl bg-bg hover:bg-dark hover:text-white text-dark font-semibold text-sm transition-colors"
                >
                  <span>Request Estimate</span>
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-16 bg-dark text-white rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div>
            <p className="text-accent uppercase tracking-widest text-xs font-bold mb-2">Turnkey Consultation</p>
            <h3 className="text-2xl md:text-4xl font-heading font-bold text-white mb-2">Need Complete Home or Commercial Execution?</h3>
            <p className="text-gray-300 text-sm md:text-base font-light max-w-2xl">
              Book a free site visit in Ahmedabad, Gandhinagar, or across Gujarat with our engineering and carpentry team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={getTelHref()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white hover:text-dark font-semibold text-sm transition-colors"
            >
              <Phone size={16} /> {CONTACT_CONFIG.primaryPhoneDisplay}
            </a>
            <Link
              to="/quote"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-accent text-white hover:bg-white hover:text-dark font-bold text-sm transition-colors"
            >
              Get Free Quote <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;
