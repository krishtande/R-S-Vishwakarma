import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Phone } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CONTACT_CONFIG, getTelHref } from '../config/contactConfig';

const sections = [
  {
    title: '1. Information We Collect',
    body: 'When you submit a contact inquiry or request a project estimate on our website, we collect your name, phone number, email address, and project requirements so our design and engineering team can respond with an accurate consultation or quotation.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'We use your contact details solely to schedule site visits, prepare bespoke furniture or interior estimates, provide after-sales warranty support, and communicate via phone, email, or WhatsApp at your request. We never sell, rent, or trade client data to third parties.',
  },
  {
    title: '3. Data Storage & Security',
    body: 'Submitted inquiry details are transmitted securely and handled by authorized R. S. Vishwakarma & Company personnel. Uploaded reference images or catalog assets are strictly validated and stored under protected administrative access.',
  },
  {
    title: '4. Third-Party Links & External Maps',
    body: 'Our website contains links to WhatsApp and Google Maps for direct communication and directions to our Chandkheda Office and Zundal Workshop. Interactions with external services are governed by their respective privacy policies.',
  },
  {
    title: '5. Contact Regarding Your Data',
    body: `To request updates or deletion of your inquiry records, please reach out to us at ${CONTACT_CONFIG.email} or call ${CONTACT_CONFIG.primaryPhoneDisplay}.`,
  },
];

const PrivacyPolicy = () => {
  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title="Privacy Policy"
        subtitle="How R. S. Vishwakarma & Company handles and protects your project inquiry information"
        image="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-4xl mt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100 space-y-8"
        >
          <div className="flex items-center gap-3 text-primary font-semibold text-sm border-b border-gray-100 pb-6">
            <ShieldCheck className="text-accent shrink-0" size={22} />
            <span>Last Updated: {new Date().getFullYear()} · R. S. Vishwakarma & Company, Ahmedabad, Gujarat</span>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="space-y-2">
              <h2 className="text-2xl font-heading font-bold text-dark">{section.title}</h2>
              <p className="text-gray-600 leading-relaxed font-light">{section.body}</p>
            </div>
          ))}

          <div className="bg-bg rounded-2xl p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center border border-gray-200/70">
            <div className="flex items-center gap-3 text-sm text-dark font-medium">
              <Mail size={18} className="text-accent" />
              <a href={`mailto:${CONTACT_CONFIG.email}`} className="hover:text-primary transition-colors">
                {CONTACT_CONFIG.email}
              </a>
            </div>
            <div className="flex items-center gap-3 text-sm text-dark font-medium">
              <Phone size={18} className="text-accent" />
              <a href={getTelHref()} className="hover:text-primary transition-colors">
                {CONTACT_CONFIG.primaryPhoneDisplay}
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
