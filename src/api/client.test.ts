import { describe, expect, it } from 'vitest';
import { isSessionExpired } from './client';

describe('isSessionExpired', () => {
  it('recognises both ways the API rejects a token', () => {
    expect(isSessionExpired(401)).toBe(true);
    expect(isSessionExpired(403, 'Invalid or expired token')).toBe(true);
  });

  it('keeps the session for other refusals', () => {
    expect(isSessionExpired(403, 'You are not authorised to run simulation')).toBe(false);
    expect(isSessionExpired(500, 'Token service unavailable')).toBe(false);
  });
});
