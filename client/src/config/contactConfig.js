/**
 * Centralized Contact Configuration for R.S. Vishwakarma & Company
 *
 * Update PRIMARY_PHONE (or SECONDARY_PHONE / COMPANY_EMAIL) here in one place
 * to update Call Now links, floating WhatsApp buttons, Header, Footer,
 * Contact cards, Service/Legal pages, and Product/Project WhatsApp inquiries.
 */

const PRIMARY_PHONE = '+91 8808728154';
const SECONDARY_PHONE = '+91 9925482498';
const COMPANY_EMAIL = 'Rsvishwakarmacompany@gmail.com';
const DEFAULT_WHATSAPP_MESSAGE =
  'Hello R.S. Vishwakarma & Company! I would like to inquire about your furniture and interior design services.';

const sanitizeTel = (phone) => String(phone || '').replace(/[^\d+]/g, '');

const extractWhatsappDigits = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  // If user enters a bare 10-digit Indian mobile number, prefix country code 91 for wa.me
  return digits.length === 10 ? `91${digits}` : digits;
};

export const CONTACT_CONFIG = {
  companyName: 'R.S. Vishwakarma & Company',
  primaryPhone: sanitizeTel(PRIMARY_PHONE),
  primaryPhoneDisplay: PRIMARY_PHONE.trim(),
  secondaryPhone: sanitizeTel(SECONDARY_PHONE),
  secondaryPhoneDisplay: SECONDARY_PHONE.trim(),
  secondaryPhoneShort: SECONDARY_PHONE.replace(/^\+91\s*/, '').trim(),
  whatsappNumber: extractWhatsappDigits(PRIMARY_PHONE),
  defaultWhatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
  email: COMPANY_EMAIL,
};

/**
 * Returns a clean `tel:` href for any phone number (defaults to PRIMARY_PHONE).
 */
export const getTelHref = (phone = CONTACT_CONFIG.primaryPhone) => {
  return `tel:${sanitizeTel(phone)}`;
};

/**
 * Returns a `https://wa.me/...` URL using the centralized WhatsApp number.
 */
export const getWhatsAppHref = (
  message = CONTACT_CONFIG.defaultWhatsappMessage
) => {
  const baseUrl = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
};
