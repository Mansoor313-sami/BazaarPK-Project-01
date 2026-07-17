export const PHONE_REGEX = /^03[0-9]{9}$/;

export function validatePhone(phone) {
  return PHONE_REGEX.test(String(phone || '').trim());
}
