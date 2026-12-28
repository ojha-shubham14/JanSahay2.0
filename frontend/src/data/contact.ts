/**
 * Single source of truth for public contact details.
 *
 * The phone value is intentionally a placeholder until a real number exists.
 * Render it as plain text, never as a `tel:` link.
 */
export const CONTACT = {
  email: 'janSahay@gmail.com',
  phone: '+91 xxxxx xxxxx',
  warning: 'Do not send Aadhaar, PAN, bank details or OTPs.',
} as const
