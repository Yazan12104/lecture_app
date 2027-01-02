export const SUPPORT_WHATSAPP_NUMBER = '+963986633903';

const WHATSAPP_DIGITS = SUPPORT_WHATSAPP_NUMBER.replace(/\D/g, '');

/** Opens a WhatsApp chat with the support team, optionally prefilled. */
export function supportWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_DIGITS}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
