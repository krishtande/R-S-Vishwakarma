import { motion } from 'framer-motion';
import { FileCheck2, MapPin } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CONTACT_CONFIG } from '../config/contactConfig';

const terms = [
  {
    title: '1. Quotations & Custom Measurements',
    body: 'Prices displayed in our Products showcase serve as starting indicators. Final project quotations depend on exact site measurements, timber/board grades, hardware brands, polish finishes, and customization scope confirmed after site inspection.',
  },
  {
    title: '2. Project Timelines & Execution',
    body: 'Manufacturing and installation schedules begin after mutual approval of 2D/3D designs, material samples, and milestone advance payment. Any mid-project structural or design revisions may adjust delivery dates and pricing.',
  },
  {
    title: '3. Materials, Craftsmanship & Warranty',
    body: 'We source genuine plywood, solid wood, laminates, acrylics, and branded hardware. Warranty coverage and post-installation support apply according to the agreed project specification sheet and proper usage conditions.',
  },
  {
    title: '4. Natural Variations in Wood & Finishes',
    body: 'Solid timber and natural veneers exhibit inherent grain and tonal variations, which are hallmarks of authentic wood craftsmanship rather than manufacturing defects.',
  },
  {
    title: '5. Jurisdiction & Inquiries',
    body: `All custom contracts and services are operated from our Ahmedabad office (Chandkheda) and Zundal Workshop, Gujarat, India. For clarifications, contact ${CONTACT_CONFIG.primaryPhoneDisplay} or ${CONTACT_CONFIG.email}.`,
  },
];

const TermsOfService = () => {
  return (
    <div className="bg-bg min-h-screen pb-24">
      <PageHeader
        title="Terms of Service"
        subtitle="Service guidelines, quotations, material craftsmanship, and warranty terms"
        image="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-4xl mt-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100 space-y-8"
        >
          <div className="flex items-center gap-3 text-primary font-semibold text-sm border-b border-gray-100 pb-6">
            <FileCheck2 className="text-accent shrink-0" size={22} />
            <span>R. S. Vishwakarma & Company · Standard Terms for Bespoke Furniture & Turnkey Interiors</span>
          </div>

          {terms.map((item) => (
            <div key={item.title} className="space-y-2">
              <h2 className="text-2xl font-heading font-bold text-dark">{item.title}</h2>
              <p className="text-gray-600 leading-relaxed font-light">{item.body}</p>
            </div>
          ))}

          <div className="bg-bg rounded-2xl p-6 flex items-start gap-3 text-sm text-gray-600 border border-gray-200/70">
            <MapPin size={18} className="text-accent mt-0.5 shrink-0" />
            <span>
              Office: B11 Bhulabhai Park 3, Mansarovar Road, IOC Road, Chandkheda, Ahmedabad 382424 · Workshop: Survey No.311/2, Sardar Patel Ring Rd, Zundal, Gujarat 382424
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
