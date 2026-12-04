import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Building,
  Clock,
  Navigation,
} from 'lucide-react';
import {
  CONTACT_CONFIG,
  getTelHref,
  getWhatsAppHref,
} from '../config/contactConfig';
import {
  validateContactField,
  validateContactForm,
  translateValidationError,
} from '../utils/contactValidation';
import { useLanguage } from '../context/LanguageContext';

const INITIAL_FORM = { name: '', phone: '', email: '', message: '' };

const Contact = () => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [feedback, setFeedback] = useState(null);
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback(null);
    }

    if (fieldErrors[field]) {
      const nextErr = validateContactField(field, value);
      setFieldErrors((prev) => {
        if (!nextErr) {
          const updated = { ...prev };
          delete updated[field];
          return updated;
        }
        return { ...prev, [field]: nextErr };
      });
    }
  };

  const handleFieldBlur = (field) => {
    const err = validateContactField(field, formData[field]);
    setFieldErrors((prev) => {
      if (!err) {
        if (!prev[field]) return prev;
        const updated = { ...prev };
        delete updated[field];
        return updated;
      }
      return { ...prev, [field]: err };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }

    const { isValid, errors } = validateContactForm(formData);
    if (!isValid) {
      setFieldErrors(errors);
      setStatus('error');
      setFeedback({ key: 'contact.form.validationBanner' });
      const firstInvalidField = Object.keys(errors)[0];
      if (firstInvalidField) {
        document.getElementById(`contact-${firstInvalidField}`)?.focus();
      }
      return;
    }

    setStatus('loading');
    setFeedback(null);
    setFieldErrors({});

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
          type: 'Message',
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (res.ok && data.success) {
        setStatus('success');
        setFeedback({ key: 'contact.form.successFallback' });
        setFormData(INITIAL_FORM);
        setFieldErrors({});
        successTimerRef.current = setTimeout(() => {
          setStatus('idle');
          setFeedback(null);
        }, 7000);
      } else {
        if (data.errors && typeof data.errors === 'object') {
          setFieldErrors(data.errors);
        }
        setStatus('error');
        setFeedback(
          data.message
            ? { text: data.message }
            : { key: 'contact.form.errorFallback' }
        );
      }
    } catch {
      setStatus('error');
      setFeedback({ key: 'contact.form.networkError' });
    }
  };

  const getInputClassName = (field, extra = '') =>
    `w-full px-6 py-4 bg-bg/50 dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] border focus:bg-white dark:focus:bg-[#2C2621] focus:outline-none focus:ring-4 rounded-2xl transition-all shadow-sm ${
      fieldErrors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-900/40'
        : 'border-white dark:border-white/10 focus:border-accent focus:ring-accent/10'
    } ${extra}`.trim();

  const feedbackDisplay = feedback?.key
    ? t(feedback.key)
    : feedback?.text || '';

  const officeLabel = t('contact.locations.office.label', CONTACT_CONFIG.office.label);
  const officeShortName = t('contact.locations.office.shortName', CONTACT_CONFIG.office.shortName);
  const officeAddress = t('contact.locations.office.address', CONTACT_CONFIG.office.address);
  const workshopLabel = t('contact.locations.workshop.label', CONTACT_CONFIG.workshop.label);
  const workshopShortName = t('contact.locations.workshop.shortName', CONTACT_CONFIG.workshop.shortName);
  const workshopAddress = t('contact.locations.workshop.address', CONTACT_CONFIG.workshop.address);
  const workingDays = t('contact.locations.hours.days', CONTACT_CONFIG.workingHours.days);
  const workingHoliday = t('contact.locations.hours.holiday', CONTACT_CONFIG.workingHours.holiday);
  const workingSummary = t('contact.locations.hours.summary', CONTACT_CONFIG.workingHours.summary);

  const contactCards = [
    {
      icon: <Building size={28} />,
      title: officeLabel,
      desc: officeAddress,
      link: CONTACT_CONFIG.office.mapUrl,
    },
    {
      icon: <MapPin size={28} />,
      title: workshopLabel,
      desc: workshopAddress,
      link: CONTACT_CONFIG.workshop.mapUrl,
    },
    {
      icon: <Phone size={28} />,
      title: t('contact.cards.callTitle'),
      desc: `${CONTACT_CONFIG.primaryPhoneDisplay}\n${CONTACT_CONFIG.secondaryPhoneDisplay}`,
      link: getTelHref(),
    },
    {
      icon: <MessageCircle size={28} />,
      title: t('contact.cards.whatsappTitle'),
      desc: `${CONTACT_CONFIG.primaryPhoneDisplay}\n${t('contact.cards.whatsappSubtitle')}`,
      link: getWhatsAppHref(),
    },
    {
      icon: <Mail size={28} />,
      title: t('contact.cards.emailTitle'),
      desc: `${CONTACT_CONFIG.email}\n${t('contact.cards.emailSubtitle')}`,
      link: `mailto:${CONTACT_CONFIG.email}`,
    },
    {
      icon: <Clock size={28} />,
      title: t('contact.cards.hoursTitle'),
      desc: `${workingDays}\n${workingHoliday}`,
      link: '#contact-locations-map',
    },
  ];

  const locationsList = [
    {
      key: 'office',
      label: officeLabel,
      shortName: officeShortName,
      address: officeAddress,
      mapUrl: CONTACT_CONFIG.office.mapUrl,
      embedUrl: CONTACT_CONFIG.office.embedUrl,
    },
    {
      key: 'workshop',
      label: workshopLabel,
      shortName: workshopShortName,
      address: workshopAddress,
      mapUrl: CONTACT_CONFIG.workshop.mapUrl,
      embedUrl: CONTACT_CONFIG.workshop.embedUrl,
    },
  ];

  const messageLength = formData.message.trim().length;

  return (
    <div className="pt-24 pb-16 bg-bg min-h-screen relative overflow-hidden">
      {/* Decorative Background */}
      <div className="hidden md:block absolute top-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] -z-10 pointer-events-none" aria-hidden="true"></div>
      <div className="hidden md:block absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] -z-10 pointer-events-none" aria-hidden="true"></div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10 sm:mb-16"
        >
          <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm mb-2 sm:mb-4">
            {t('contact.introBadge')}
          </p>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-4 sm:mb-6">
            {t('contact.pageTitle')}
          </h1>
          <p className="text-gray-600 dark:text-[#B5ADA3] max-w-2xl mx-auto text-sm sm:text-lg font-light leading-relaxed">
            {t('contact.introSubtitle')}
          </p>
        </motion.div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 mb-12 sm:mb-16">
          {contactCards.map((card, index) => {
            const isExternalHttp = card.link.startsWith('http');
            return (
              <motion.a
                key={index}
                href={card.link}
                target={isExternalHttp ? '_blank' : undefined}
                rel={isExternalHttp ? 'noopener noreferrer' : undefined}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -6 }}
                className="bg-white dark:bg-[#1B1714] p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-lg shadow-gray-200/50 dark:shadow-black/40 border border-white dark:border-white/10 flex flex-col items-center text-center group transition-all duration-300 cursor-pointer hover:shadow-xl hover:border-accent/30 dark:hover:border-accent/40"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-bg dark:bg-[#241F1B] rounded-xl sm:rounded-2xl flex items-center justify-center text-accent mb-4 sm:mb-6 group-hover:bg-accent group-hover:text-white transition-colors duration-500 shadow-sm">
                  {card.icon}
                </div>
                <h2 className="text-xl sm:text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2 sm:mb-4">
                  {card.title}
                </h2>
                <p className="text-gray-500 dark:text-[#A9A197] text-xs sm:text-sm whitespace-pre-line leading-relaxed group-hover:text-dark dark:group-hover:text-[#F5EFE6] transition-colors">
                  {card.desc}
                </p>
              </motion.a>
            );
          })}
        </div>

        {/* Contact Form Section */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 bg-white/80 dark:bg-[#1B1714]/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl lg:rounded-[3rem] shadow-2xl shadow-primary/5 dark:shadow-black/50 overflow-hidden border border-white/60 dark:border-white/10">
          <div className="w-full lg:w-2/5 relative min-h-[280px] sm:min-h-[350px] lg:min-h-[400px]">
            <div className="absolute inset-0">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&fm=webp&w=800&q=78"
                alt="Showroom"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-dark/85 to-dark/50"></div>
            </div>

            <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex flex-col h-full justify-end text-white">
              <h2 className="text-2xl sm:text-3xl font-heading font-bold mb-2 sm:mb-4 drop-shadow-md text-white">
                {t('contact.workshopCard.title')}
              </h2>
              <p className="text-gray-200 text-xs sm:text-sm font-light leading-relaxed max-w-sm mb-4 drop-shadow-md">
                {t('contact.workshopCard.desc')}
              </p>
              <p className="text-accent text-xs font-semibold mb-6 flex items-center gap-2 drop-shadow-sm">
                <Clock size={14} className="shrink-0" />
                <span>{workingSummary}</span>
              </p>
              <a
                href={CONTACT_CONFIG.workshop.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white hover:text-dark text-white w-max px-6 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-500 shadow-lg inline-flex items-center gap-2"
              >
                <Navigation size={14} /> {t('contact.workshopCard.getDirections')}
              </a>
            </div>
          </div>

          <div className="w-full lg:w-3/5 p-6 sm:p-10 lg:p-16">
            <h2 className="text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2">
              {t('contact.form.title')}
            </h2>
            <p className="text-gray-500 dark:text-[#A9A197] mb-8 font-light">
              {t('contact.form.subtitle')}
            </p>

            {status === 'success' && (
              <motion.div
                role="status"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-8 p-5 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800/50 text-green-800 dark:text-green-200 rounded-2xl flex items-start gap-3.5 shadow-sm"
              >
                <CheckCircle2
                  size={22}
                  className="text-green-600 dark:text-green-400 shrink-0 mt-0.5"
                />
                <span className="font-medium text-sm sm:text-base">
                  {feedbackDisplay}
                </span>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-8 p-5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 rounded-2xl flex items-start gap-3.5 shadow-sm"
              >
                <AlertCircle
                  size={22}
                  className="text-red-500 dark:text-red-400 shrink-0 mt-0.5"
                />
                <span className="font-medium text-sm sm:text-base">
                  {feedbackDisplay}
                </span>
              </motion.div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-bold text-dark dark:text-[#F5EFE6] mb-3 tracking-wide"
                  >
                    {t('contact.form.nameLabel')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={formData.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    onBlur={() => handleFieldBlur('name')}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? 'contact-name-error' : undefined
                    }
                    className={getInputClassName('name')}
                    placeholder={t('contact.form.namePlaceholder')}
                  />
                  {fieldErrors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {translateValidationError(fieldErrors.name, t)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-bold text-dark dark:text-[#F5EFE6] mb-3 tracking-wide"
                  >
                    {t('contact.form.phoneLabel')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    maxLength={20}
                    value={formData.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    onBlur={() => handleFieldBlur('phone')}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? 'contact-phone-error' : undefined
                    }
                    className={getInputClassName('phone')}
                    placeholder={t('contact.form.phonePlaceholder')}
                  />
                  {fieldErrors.phone && (
                    <p
                      id="contact-phone-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {translateValidationError(fieldErrors.phone, t)}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-bold text-dark dark:text-[#F5EFE6] mb-3 tracking-wide"
                >
                  {t('contact.form.emailLabel')} <span className="text-red-500">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  value={formData.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'contact-email-error' : undefined
                  }
                  className={getInputClassName('email')}
                  placeholder={t('contact.form.emailPlaceholder')}
                />
                {fieldErrors.email && (
                  <p
                    id="contact-email-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {translateValidationError(fieldErrors.email, t)}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-bold text-dark dark:text-[#F5EFE6] tracking-wide"
                  >
                    {t('contact.form.messageLabel')} <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400 dark:text-[#8E857B]">
                    {messageLength} / 2000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  required
                  maxLength={2000}
                  value={formData.message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  onBlur={() => handleFieldBlur('message')}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={
                    fieldErrors.message ? 'contact-message-error' : undefined
                  }
                  className={getInputClassName('message', 'resize-none')}
                  placeholder={t('contact.form.messagePlaceholder')}
                ></textarea>
                {fieldErrors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {translateValidationError(fieldErrors.message, t)}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full md:w-auto bg-dark dark:bg-accent text-white dark:text-dark px-10 py-4 rounded-2xl font-bold tracking-wide hover:bg-accent dark:hover:bg-white hover:shadow-xl hover:shadow-accent/30 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-70 mt-4 cursor-pointer"
              >
                {status === 'loading' ? t('contact.form.submittingBtn') : t('contact.form.submitBtn')}{' '}
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>

        {/* Interactive Office & Workshop Google Map Section */}
        <section
          id="contact-locations-map"
          aria-labelledby="locations-heading"
          className="mt-14 sm:mt-20"
        >
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <p className="text-accent font-bold tracking-[0.2em] uppercase text-xs sm:text-sm mb-2">
              {t('contact.maps.badge')}
            </p>
            <h2
              id="locations-heading"
              className="text-2xl sm:text-4xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-2"
            >
              {t('contact.maps.title')}
            </h2>
            <p className="text-gray-500 dark:text-[#A9A197] text-sm sm:text-base font-light">
              {workingDays} &bull;{' '}
              <span className="font-medium text-primary dark:text-accent">
                {workingHoliday}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {locationsList.map((loc) => (
              <div
                key={loc.key}
                className="bg-white dark:bg-[#1B1714] rounded-3xl overflow-hidden shadow-lg dark:shadow-black/40 border border-gray-100 dark:border-white/10 flex flex-col"
              >
                <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-white/10 flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-widest text-accent">
                      {loc.label}
                    </p>
                    <h3 className="text-lg sm:text-xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                      {loc.shortName}
                    </h3>
                  </div>
                  <a
                    href={loc.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark dark:bg-accent hover:bg-primary dark:hover:bg-white text-white dark:text-dark text-xs font-bold uppercase tracking-wider transition-colors shrink-0 self-start min-[380px]:self-auto shadow-sm"
                  >
                    <Navigation size={13} /> {t('contact.maps.getDirections')}
                  </a>
                </div>

                <iframe
                  title={`${t('common.brandFull')} ${loc.label}`}
                  src={loc.embedUrl}
                  className="w-full h-64 sm:h-72 border-0 dark:brightness-90 dark:contrast-105"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />

                <div className="p-5 sm:p-6 space-y-3.5 text-sm bg-white dark:bg-[#1B1714] mt-auto border-t border-gray-100 dark:border-white/10">
                  <div className="flex items-start gap-3">
                    <MapPin
                      size={18}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <p className="text-gray-700 dark:text-[#D4CCC2] leading-relaxed font-normal">
                      {loc.address}
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock
                      size={18}
                      className="text-accent shrink-0 mt-0.5"
                    />
                    <div>
                      <p className="text-dark dark:text-[#F5EFE6] font-semibold">
                        {workingDays}
                      </p>
                      <p className="text-xs text-primary dark:text-accent font-medium mt-0.5">
                        {workingHoliday}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contact;
