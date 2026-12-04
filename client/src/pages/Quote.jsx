import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  User,
  Mail,
  Phone,
  MessageSquare,
  ChevronDown,
  ShieldCheck,
  Clock,
  Award,
  Hammer,
  Wrench,
} from 'lucide-react';
import { companyServices } from '../data/servicesData';
import { useServices, getLocalizedService } from '../hooks/useServices';
import {
  validateContactField,
  validateContactForm,
  translateValidationError,
} from '../utils/contactValidation';
import { useLanguage } from '../context/LanguageContext';

const EXTRA_SERVICE_OPTIONS = [
  'Custom Furniture',
  'Bulk Order',
  'Repair & Restoration',
  'Other',
];

const DEFAULT_SERVICE = companyServices[0]?.title || 'Furniture Work';

const resolveServiceFromParams = (searchParams, servicesList = companyServices) => {
  const serviceParam = (searchParams.get('service') || '').trim();
  const interestParam = (searchParams.get('interest') || '').trim();
  const availableOptions = Array.from(
    new Set([...servicesList.map((s) => s.title), ...EXTRA_SERVICE_OPTIONS])
  );

  if (serviceParam) {
    const byId = servicesList.find(
      (s) => s.id && s.id.toLowerCase() === serviceParam.toLowerCase()
    );
    if (byId) return byId.title;

    const byTitle = availableOptions.find(
      (opt) => opt.toLowerCase() === serviceParam.toLowerCase()
    );
    if (byTitle) return byTitle;
  }

  if (interestParam) {
    const byInterest = availableOptions.find(
      (opt) => opt.toLowerCase() === interestParam.toLowerCase()
    );
    if (byInterest) return byInterest;
  }

  return servicesList[0]?.title || DEFAULT_SERVICE;
};

const QUOTE_VALIDATION_OPTIONS = {
  requireEmail: false,
  requireService: true,
  isQuote: true,
};

const DIFFERENCE_ICONS = [Award, ShieldCheck, Hammer, Clock];

const Quote = () => {
  const { t } = useLanguage();
  const { services } = useServices();
  const [searchParams] = useSearchParams();
  const initialProduct =
    searchParams.get('product') || searchParams.get('project') || '';

  const [formData, setFormData] = useState(() => ({
    name: '',
    phone: '',
    email: '',
    service: resolveServiceFromParams(searchParams, companyServices),
    message: initialProduct
      ? t('quote.prefillTemplate', { product: initialProduct })
      : '',
  }));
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

  useEffect(() => {
    const serviceParam = searchParams.get('service');
    const interestParam = searchParams.get('interest');
    const product =
      searchParams.get('product') || searchParams.get('project') || '';

    if (serviceParam || interestParam || product) {
      const nextService = resolveServiceFromParams(searchParams, services);
      setFormData((prev) => ({
        ...prev,
        service: serviceParam || interestParam ? nextService : prev.service,
        message:
          product && !prev.message
            ? t('quote.prefillTemplate', { product })
            : prev.message,
      }));
      setFieldErrors((prev) => {
        if (!prev.service) return prev;
        const updated = { ...prev };
        delete updated.service;
        return updated;
      });
    }
  }, [searchParams, services, t]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback(null);
    }

    if (fieldErrors[field]) {
      const nextErr = validateContactField(
        field,
        value,
        QUOTE_VALIDATION_OPTIONS
      );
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
    const err = validateContactField(
      field,
      formData[field],
      QUOTE_VALIDATION_OPTIONS
    );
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

    const { isValid, errors } = validateContactForm(
      formData,
      QUOTE_VALIDATION_OPTIONS
    );

    if (!isValid) {
      setFieldErrors(errors);
      setStatus('error');
      setFeedback({ key: 'quote.validationBanner' });
      const firstInvalid = Object.keys(errors)[0];
      if (firstInvalid) {
        document.getElementById(`quote-${firstInvalid}`)?.focus();
      }
      return;
    }

    setStatus('loading');
    setFeedback(null);
    setFieldErrors({});

    try {
      const trimmedDetails = formData.message.trim();
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          service: formData.service,
          message: trimmedDetails,
          type: 'Quote',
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
        setFeedback({ key: 'quote.successFallback' });
        setFormData({
          name: '',
          phone: '',
          email: '',
          service: DEFAULT_SERVICE,
          message: '',
        });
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
            : { key: 'quote.errorFallback' }
        );
      }
    } catch {
      setStatus('error');
      setFeedback({ key: 'quote.networkError' });
    }
  };

  const getFieldClassName = (field, baseClass) =>
    `${baseClass} ${
      fieldErrors[field]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-900/40'
        : 'border-gray-200 dark:border-white/10 focus:border-accent focus:ring-accent/10'
    }`;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  };

  const detailsLength = formData.message.trim().length;
  const feedbackDisplay = feedback?.key
    ? t(feedback.key)
    : feedback?.text || '';
  const translatedDifference = t('quote.differenceItems');
  const differenceItems = Array.isArray(translatedDifference)
    ? translatedDifference
    : [];

  return (
    <div className="pt-28 pb-20 bg-bg min-h-screen relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="hidden md:block absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full mix-blend-multiply dark:mix-blend-normal filter blur-3xl opacity-70 dark:opacity-30 pointer-events-none" aria-hidden="true"></div>
      <div className="hidden md:block absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full mix-blend-multiply dark:mix-blend-normal filter blur-3xl opacity-70 dark:opacity-30 pointer-events-none" aria-hidden="true"></div>
      <div className="hidden md:block absolute -bottom-32 left-1/2 w-96 h-96 bg-secondary/10 rounded-full mix-blend-multiply dark:mix-blend-normal filter blur-3xl opacity-70 dark:opacity-20 pointer-events-none" aria-hidden="true"></div>

      <div className="container mx-auto px-4 sm:px-6 md:px-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10 sm:mb-16"
        >
          <span className="inline-block py-1 px-3 rounded-full bg-accent/10 text-accent font-bold tracking-widest uppercase text-xs mb-3 border border-accent/20">
            {t('quote.badge')}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-heading font-bold text-dark dark:text-[#F5EFE6] mb-4 sm:mb-6 drop-shadow-sm">
            {t('quote.titleStart')} <span className="text-primary dark:text-accent italic">{t('quote.titleAccent')}</span>
          </h1>
          <p className="text-gray-500 dark:text-[#A9A197] max-w-2xl mx-auto text-sm sm:text-lg leading-relaxed font-light">
            {t('quote.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto bg-white/80 dark:bg-[#1B1714]/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl lg:rounded-[3rem] shadow-2xl shadow-primary/5 dark:shadow-black/50 overflow-hidden border border-white dark:border-white/10 flex flex-col lg:flex-row">
          {/* Left Sidebar */}
          <div className="w-full lg:w-2/5 relative min-h-[260px] sm:min-h-[350px] lg:min-h-[400px] bg-dark text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&fm=webp&w=900&q=78"
                alt="Craftsmanship"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-40 mix-blend-luminosity"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-dark/95 via-dark/80 to-primary/90"></div>
            </div>

            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="w-12 h-12 sm:w-16 sm:h-16 bg-white/10 backdrop-blur-md rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-8 border border-white/20"
              >
                <ClipboardList size={26} className="text-accent" />
              </motion.div>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold mb-4 sm:mb-8 leading-snug">
                {t('quote.differenceStart')}{' '}
                <span className="text-accent italic">{t('quote.differenceAccent')}</span>
              </h2>

              <ul className="space-y-4 sm:space-y-6">
                {differenceItems.map((item, index) => {
                  const IconComponent = DIFFERENCE_ICONS[index] || Award;
                  return (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      className="flex items-start gap-4"
                    >
                      <div className="mt-1 bg-accent/20 p-2 rounded-lg text-accent border border-accent/20">
                        <IconComponent size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg">
                          {item.title}
                        </h3>
                        <p className="text-white/60 text-sm font-light">
                          {item.desc}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            <div className="relative z-10 mt-12 pt-8 border-t border-white/10">
              <p className="text-white/70 text-sm font-light italic">
                {t('quote.quoteMotto')}
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="w-full lg:w-3/5 p-6 sm:p-10 lg:p-14 bg-white/50 dark:bg-[#1B1714]">
            <AnimatePresence>
              {status === 'success' && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, height: 0, mb: 0 }}
                  animate={{ opacity: 1, height: 'auto', mb: 24 }}
                  exit={{ opacity: 0, height: 0, mb: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 bg-green-50/90 dark:bg-green-950/50 backdrop-blur-sm border border-green-200 dark:border-green-800/50 text-green-800 dark:text-green-200 rounded-2xl flex items-start gap-4 shadow-sm">
                    <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-full shrink-0">
                      <CheckCircle2 size={22} className="text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-green-900 dark:text-green-100">
                        {t('quote.successHeading')}
                      </h3>
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {feedbackDisplay}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {status === 'error' && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, height: 0, mb: 0 }}
                  animate={{ opacity: 1, height: 'auto', mb: 24 }}
                  exit={{ opacity: 0, height: 0, mb: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 bg-red-50/90 dark:bg-red-950/50 backdrop-blur-sm border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300 rounded-2xl flex items-start gap-3.5 shadow-sm">
                    <AlertCircle size={20} className="text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                    <span className="font-medium text-sm">
                      {feedbackDisplay || t('quote.genericError')}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.form
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-6"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div variants={itemVariants} className="space-y-2">
                  <label
                    htmlFor="quote-name"
                    className="text-sm font-medium text-gray-700 dark:text-[#E5DED4] ml-1 block"
                  >
                    {t('quote.fields.nameLabel')} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-[#9C9389] group-focus-within:text-accent transition-colors">
                      <User size={18} />
                    </div>
                    <input
                      id="quote-name"
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      value={formData.name}
                      onChange={(e) =>
                        handleFieldChange('name', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('name')}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? 'quote-name-error' : undefined
                      }
                      className={getFieldClassName(
                        'name',
                        'w-full pl-11 pr-4 py-3.5 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] border rounded-2xl focus:outline-none focus:ring-4 transition-all shadow-sm placeholder:text-gray-400 dark:placeholder:text-[#8E857B]'
                      )}
                      placeholder={t('quote.fields.namePlaceholder')}
                    />
                  </div>
                  {fieldErrors.name && (
                    <p
                      id="quote-name-error"
                      role="alert"
                      className="text-xs font-medium text-red-600 dark:text-red-400 ml-1"
                    >
                      {translateValidationError(fieldErrors.name, t)}
                    </p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <label
                    htmlFor="quote-phone"
                    className="text-sm font-medium text-gray-700 dark:text-[#E5DED4] ml-1 block"
                  >
                    {t('quote.fields.phoneLabel')} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-[#9C9389] group-focus-within:text-accent transition-colors">
                      <Phone size={18} />
                    </div>
                    <input
                      id="quote-phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={20}
                      value={formData.phone}
                      onChange={(e) =>
                        handleFieldChange('phone', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('phone')}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={
                        fieldErrors.phone ? 'quote-phone-error' : undefined
                      }
                      className={getFieldClassName(
                        'phone',
                        'w-full pl-11 pr-4 py-3.5 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] border rounded-2xl focus:outline-none focus:ring-4 transition-all shadow-sm placeholder:text-gray-400 dark:placeholder:text-[#8E857B]'
                      )}
                      placeholder={t('quote.fields.phonePlaceholder')}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p
                      id="quote-phone-error"
                      role="alert"
                      className="text-xs font-medium text-red-600 dark:text-red-400 ml-1"
                    >
                      {translateValidationError(fieldErrors.phone, t)}
                    </p>
                  )}
                </motion.div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div variants={itemVariants} className="space-y-2">
                  <label
                    htmlFor="quote-service"
                    className="text-sm font-medium text-gray-700 dark:text-[#E5DED4] ml-1 block"
                  >
                    {t('quote.fields.serviceLabel')} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-[#9C9389] group-focus-within:text-accent transition-colors">
                      <Wrench size={18} />
                    </div>
                    <select
                      id="quote-service"
                      name="service"
                      value={formData.service}
                      onChange={(e) =>
                        handleFieldChange('service', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('service')}
                      aria-invalid={Boolean(fieldErrors.service)}
                      aria-describedby={
                        fieldErrors.service ? 'quote-service-error' : undefined
                      }
                      className={getFieldClassName(
                        'service',
                        'w-full pl-11 pr-10 py-3.5 bg-white dark:bg-[#241F1B] border rounded-2xl focus:outline-none focus:ring-4 transition-all appearance-none shadow-sm text-gray-700 dark:text-[#F5EFE6] cursor-pointer'
                      )}
                    >
                      <optgroup label={t('quote.optgroupServices')}>
                        {services.map((svc) => {
                          const { title: localizedTitle } = getLocalizedService(svc, t);
                          return (
                            <option key={svc._id || svc.id} value={svc.title}>
                              {localizedTitle}
                            </option>
                          );
                        })}
                      </optgroup>
                      <optgroup label={t('quote.optgroupOther')}>
                        {EXTRA_SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {t(`quote.extraServices.${opt}`, opt)}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400 dark:text-[#9C9389]">
                      <ChevronDown size={18} />
                    </div>
                  </div>
                  {fieldErrors.service && (
                    <p
                      id="quote-service-error"
                      role="alert"
                      className="text-xs font-medium text-red-600 dark:text-red-400 ml-1"
                    >
                      {translateValidationError(fieldErrors.service, t)}
                    </p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <label
                    htmlFor="quote-email"
                    className="text-sm font-medium text-gray-700 dark:text-[#E5DED4] ml-1 block"
                  >
                    {t('quote.fields.emailLabel')}{' '}
                    <span className="text-gray-400 dark:text-[#8E857B] font-normal text-xs">
                      {t('quote.fields.optionalTag')}
                    </span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-[#9C9389] group-focus-within:text-accent transition-colors">
                      <Mail size={18} />
                    </div>
                    <input
                      id="quote-email"
                      name="email"
                      type="email"
                      maxLength={254}
                      value={formData.email}
                      onChange={(e) =>
                        handleFieldChange('email', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? 'quote-email-error' : undefined
                      }
                      className={getFieldClassName(
                        'email',
                        'w-full pl-11 pr-4 py-3.5 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] border rounded-2xl focus:outline-none focus:ring-4 transition-all shadow-sm placeholder:text-gray-400 dark:placeholder:text-[#8E857B]'
                      )}
                      placeholder={t('quote.fields.emailPlaceholder')}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p
                      id="quote-email-error"
                      role="alert"
                      className="text-xs font-medium text-red-600 dark:text-red-400 ml-1"
                    >
                      {translateValidationError(fieldErrors.email, t)}
                    </p>
                  )}
                </motion.div>
              </div>

              <motion.div variants={itemVariants} className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label
                    htmlFor="quote-message"
                    className="text-sm font-medium text-gray-700 dark:text-[#E5DED4]"
                  >
                    {t('quote.fields.detailsLabel')} <span className="text-red-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400 dark:text-[#8E857B]">
                    {detailsLength} / 2000
                  </span>
                </div>
                <div className="relative group">
                  <div className="absolute top-4 left-0 pl-4 flex items-start pointer-events-none text-gray-400 dark:text-[#9C9389] group-focus-within:text-accent transition-colors">
                    <MessageSquare size={18} />
                  </div>
                  <textarea
                    id="quote-message"
                    name="message"
                    rows="5"
                    required
                    maxLength={2000}
                    value={formData.message}
                    onChange={(e) =>
                      handleFieldChange('message', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('message')}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? 'quote-message-error' : undefined
                    }
                    className={getFieldClassName(
                      'message',
                      'w-full pl-11 pr-4 py-3.5 bg-white dark:bg-[#241F1B] text-dark dark:text-[#F5EFE6] border rounded-2xl focus:outline-none focus:ring-4 transition-all shadow-sm placeholder:text-gray-400 dark:placeholder:text-[#8E857B] resize-none'
                    )}
                    placeholder={t('quote.fields.detailsPlaceholder')}
                  ></textarea>
                </div>
                {fieldErrors.message && (
                  <p
                    id="quote-message-error"
                    role="alert"
                    className="text-xs font-medium text-red-600 dark:text-red-400 ml-1"
                  >
                    {translateValidationError(fieldErrors.message, t)}
                  </p>
                )}
              </motion.div>

              <motion.div variants={itemVariants} className="pt-2">
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="group relative w-full bg-dark dark:bg-accent text-white dark:text-dark dark:hover:text-white px-8 py-4 rounded-2xl font-bold overflow-hidden transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-lg cursor-pointer"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    {status === 'loading'
                      ? t('quote.submittingBtn')
                      : t('quote.submitBtn')}
                    <Send
                      size={18}
                      className={`transition-transform duration-300 ${
                        status !== 'loading'
                          ? 'group-hover:translate-x-1 group-hover:-translate-y-1'
                          : ''
                      }`}
                    />
                  </div>
                </button>
              </motion.div>
            </motion.form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quote;
