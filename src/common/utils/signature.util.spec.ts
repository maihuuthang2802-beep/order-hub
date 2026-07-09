import { verifyHmacSha256 } from './signature.util';
import * as crypto from 'crypto';

describe('verifyHmacSha256', () => {
  it('returns true for valid signature', () => {
    const secret = 'test_secret';
    const payload = '{"event":"test"}';
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    expect(verifyHmacSha256(payload, secret, sig)).toBe(true);
  });
  it('returns false for wrong signature', () => {
    expect(verifyHmacSha256('payload', 'secret', 'wrong')).toBe(false);
  });
});
