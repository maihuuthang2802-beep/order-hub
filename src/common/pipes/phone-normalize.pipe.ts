export function normalizePhone(phone: string): string {
  const digits = phone.replace(/[\s\-\(\)]/g, '');
  if (digits.startsWith('+84')) return digits;
  if (digits.startsWith('84')) return '+' + digits;
  if (digits.startsWith('0')) return '+84' + digits.slice(1);
  return digits;
}
