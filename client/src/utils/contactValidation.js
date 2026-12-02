const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s()-]+$/;

/**
 * Validates a single field of the Contact / Quote form.
 * Returns an error string if invalid, or empty string when valid.
 */
export const validateContactField = (field, rawValue) => {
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
      if (!normalized) return 'Please enter your email address.';
      if (normalized.length > 254 || !EMAIL_REGEX.test(normalized)) {
        return 'Please enter a valid email address.';
      }
      return '';
    }
    case 'message': {
      if (!value) return 'Please enter your message.';
      if (value.length < 10) {
        return 'Message must be at least 10 characters long.';
      }
      if (value.length > 2000) return 'Message cannot exceed 2000 characters.';
      return '';
    }
    default:
      return '';
  }
};

/**
 * Validates the full Contact form object (`name`, `phone`, `email`, `message`).
 */
export const validateContactForm = (formData) => {
  const fields = ['name', 'phone', 'email', 'message'];
  const errors = {};

  for (const field of fields) {
    const error = validateContactField(field, formData?.[field]);
    if (error) {
      errors[field] = error;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
