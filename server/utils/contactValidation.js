const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;

/**
 * Normalizes and validates Contact / Quote submission fields.
 * For `Message` (Contact page): name, phone, email, and message are required.
 * For `Quote` (Request a Free Quote page): name, phone, service, and message are required; email is optional (validated when provided).
 */
export const validateContactPayload = (payload = {}, options = {}) => {
  const type =
    options.forceType || (payload.type === 'Quote' ? 'Quote' : 'Message');
  const isQuote = type === 'Quote';

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const service =
    typeof payload.service === 'string' ? payload.service.trim() : '';
  const message =
    typeof payload.message === 'string' ? payload.message.trim() : '';

  const errors = {};

  if (!name) {
    errors.name = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (name.length > 100) {
    errors.name = 'Full name cannot exceed 100 characters.';
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Please enter your phone number.';
  } else if (
    !PHONE_ALLOWED_REGEX.test(phone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = 'Please enter a valid 10 to 15 digit phone number.';
  }

  if (email) {
    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
  } else if (!isQuote) {
    errors.email = 'Please enter your email address.';
  }

  if (isQuote) {
    if (!service && !message.startsWith('Interested In:')) {
      errors.service = 'Please select a service.';
    } else if (service && (service.length < 2 || service.length > 100)) {
      errors.service = 'Please select a valid service option.';
    }
  }

  if (!message) {
    errors.message = isQuote
      ? 'Please enter your project details.'
      : 'Please enter your message.';
  } else if (message.length < 10) {
    errors.message = isQuote
      ? 'Project details must be at least 10 characters long.'
      : 'Message must be at least 10 characters long.';
  } else if (message.length > 2000) {
    errors.message = 'Message cannot exceed 2000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, phone, service, message, type },
  };
};
