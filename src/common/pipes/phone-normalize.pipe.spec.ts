import { normalizePhone } from './phone-normalize.pipe';

describe('normalizePhone', () => {
  it('converts 0912... to +84912...', () => {
    expect(normalizePhone('0912345678')).toBe('+84912345678');
  });
  it('keeps +84 format as-is', () => {
    expect(normalizePhone('+84912345678')).toBe('+84912345678');
  });
  it('strips spaces and dashes', () => {
    expect(normalizePhone('091 234-5678')).toBe('+84912345678');
  });
});
