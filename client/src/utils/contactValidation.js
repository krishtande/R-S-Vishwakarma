const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;

export const VALIDATION_MESSAGE_KEYS = {
  'Please enter your full name.': 'validation.nameRequired',
  'Full name must be at least 2 characters.': 'validation.nameMinLength',
  'Full name cannot exceed 100 characters.': 'validation.nameMaxLength',
  'Please enter your phone number.': 'validation.phoneRequired',
  'Please enter a valid 10 to 15 digit phone number.': 'validation.phoneInvalid',
  'Please enter your email address.': 'validation.emailRequired',
  'Please enter a valid email address.': 'validation.emailInvalid',
  'Please select a service.': 'validation.serviceRequired',
  'Please select a valid service option.': 'validation.serviceInvalid',
  'Please enter your project details.': 'validation.detailsRequired',
  'Please enter your message.': 'validation.messageRequired',
  'Project details must be at least 10 characters long.': 'validation.detailsMinLength',
  'Message must be at least 10 characters long.': 'validation.messageMinLength',
  'Message cannot exceed 2000 characters.': 'validation.messageMaxLength',
};

export const translateValidationError = (message, t) => {
  if (!message || typeof t !== 'function') return message || '';
  const key = VALIDATION_MESSAGE_KEYS[message];
  return key ? t(key, message) : message;
};

/**
 * Validates a single field of the Contact / Quote form.
 * Options: `{ requireEmail?: boolean, requireService?: boolean, isQuote?: boolean }`.
 * Returns an error string if invalid, or empty string when valid.
 */
export const validateContactField = (field, rawValue, options = {}) => {
  const {
    requireEmail = true,
    requireService = false,
    isQuote = false,
  } = options;
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';

  switch (field) {
    case 'name': {
      if (!value) return 'Please enter your full name.';
      if (value.length < 2) return 'Full name must be at least 2 characters.';
      if (value.length > 100) return 'Full name cannot exceed 100 characters.';
      return '';
    }
    case 'phone': {
      const digits = value.replace(/\D/g, '');
      if (!value) return 'Please enter your phone number.';
      if (
        !PHONE_ALLOWED_REGEX.test(value) ||
        digits.length < 10 ||
        digits.length > 15
      ) {
        return 'Please enter a valid 10 to 15 digit phone number.';
      }
      return '';
    }
    case 'email': {
      const normalized = value.toLowerCase();
      if (!normalized) {
        return requireEmail ? 'Please enter your email address.' : '';
      }
      if (normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
        return 'Please enter a valid email address.';
      }
      return '';
    }
    case 'service': {
      if (!value) {
        return requireService ? 'Please select a service.' : '';
      }
      if (value.length < 2 || value.length > 100) {
        return 'Please select a valid service option.';
      }
      return '';
    }
    case 'message': {
      if (!value) {
        return isQuote
          ? 'Please enter your project details.'
          : 'Please enter your message.';
      }
      if (value.length < 10) {
        return isQuote
          ? 'Project details must be at least 10 characters long.'
          : 'Message must be at least 10 characters long.';
      }
      if (value.length > 2000) return 'Message cannot exceed 2000 characters.';
      return '';
    }
    default:
      return '';
  }
};

/**
 * Validates Contact or Quote submission fields.
 */
export const validateContactForm = (formData, options = {}) => {
  const { requireService = false } = options;
  const fields = requireService
    ? ['name', 'phone', 'service', 'email', 'message']
    : ['name', 'phone', 'email', 'message'];
  const errors = {};

  for (const field of fields) {
    const error = validateContactField(field, formData?.[field], options);
    if (error) {
      errors[field] = error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
