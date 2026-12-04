/**
 * Centralized Contact, Location & Working Hours Configuration
 * for R.S. Vishwakarma & Company
 *
 * Update phone numbers, email, addresses, Google Maps links, embed URLs,
 * and working hours here in one place to update every page and component.
 */

const PRIMARY_PHONE = '+91 8808728154';
const SECONDARY_PHONE = '+91 9925482498';
const COMPANY_EMAIL = 'rsvishwakarmacompany@gmail.com';
const DEFAULT_WHATSAPP_MESSAGE =
  'Hello R.S. Vishwakarma & Company! I would like to inquire about your furniture and interior design services.';

const OFFICE_ADDRESS =
  'B11 Bhulabhai Park 3, Mansarovar Road, IOC Road, Chandkheda, Ahmedabad 382424';
const OFFICE_MAP_URL = 'https://maps.app.goo.gl/c7BTm2mbSACFJZNY9';
const OFFICE_MAP_EMBED_URL =
  'https://maps.google.com/maps?q=B11%20Bhulabhai%20Park%203%2C%20Chandkheda%2C%20Ahmedabad%20382424&t=&z=14&ie=UTF8&iwloc=&output=embed';

const WORKSHOP_ADDRESS =
  'Survey No.311/2, Nr. Madhav Homes & Nr. Small Under Pass, Sardar Patel Ring Rd, Zundal, Gujarat 382424';
const WORKSHOP_MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Survey+No.311/2,+Nr.+Madhav+Homes+%26+Nr.+Small+Under+Pass,+Sardar+Patel+Ring+Rd,+Zundal,+Gujarat+382424';
const WORKSHOP_MAP_EMBED_URL =
  'https://maps.google.com/maps?q=Sardar%20Patel%20Ring%20Rd%2C%20Zundal%2C%20Gujarat%20382424&t=&z=14&ie=UTF8&iwloc=&output=embed';

const WORKING_HOURS = {
  days: 'Monday – Sunday (Open on Sundays)',
  holiday: 'Closed only on Amavas (New Moon Day)',
  summary: 'Open All Days (Mon – Sun) · Holiday on Amavas',
};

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
  office: {
    label: 'Head Office',
    shortName: 'Chandkheda, Ahmedabad',
    address: OFFICE_ADDRESS,
    mapUrl: OFFICE_MAP_URL,
    embedUrl: OFFICE_MAP_EMBED_URL,
  },
  workshop: {
    label: 'Manufacturing Workshop',
    shortName: 'Zundal, Sardar Patel Ring Rd',
    address: WORKSHOP_ADDRESS,
    mapUrl: WORKSHOP_MAP_URL,
    embedUrl: WORKSHOP_MAP_EMBED_URL,
  },
  workingHours: WORKING_HOURS,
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
