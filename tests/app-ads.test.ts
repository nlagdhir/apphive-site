import { describe, expect, it } from 'vitest';
import { GOOGLE_CERT_AUTHORITY_ID, buildAppAdsTxt } from '../src/lib/app-ads.ts';

const records = (txt: string) => txt.split('\n').filter((line) => line && !line.startsWith('#'));

describe('buildAppAdsTxt', () => {
  it('writes the AdMob DIRECT record with Google certification id', () => {
    const txt = buildAppAdsTxt({ publisherId: 'pub-1234567890123456', domain: 'apps.acme.in' });
    expect(records(txt)).toEqual(['google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0']);
    expect(GOOGLE_CERT_AUTHORITY_ID).toBe('f08c47fec0942fa0');
    expect(txt.endsWith('\n')).toBe(true);
  });

  it('accepts the placeholder id so unconfigured builds still render', () => {
    const txt = buildAppAdsTxt({ publisherId: 'pub-XXXXXXXXXXXXXXXX', domain: 'example.com' });
    expect(records(txt)).toEqual(['google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0']);
  });

  it('trims whitespace around the id', () => {
    expect(records(buildAppAdsTxt({ publisherId: ' pub-1234567890123456 ', domain: 'a.in' }))[0]).toBe(
      'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0',
    );
  });

  it.each(['ca-app-pub-1234567890123456', 'pub-123', '1234567890123456', 'pub-12345678901234567', ''])('rejects invalid id %j', (id) => {
    expect(() => buildAppAdsTxt({ publisherId: id, domain: 'a.in' })).toThrow(/publisher id/);
  });

  it('appends extra network records and rejects malformed ones', () => {
    const txt = buildAppAdsTxt({
      publisherId: 'pub-1234567890123456',
      domain: 'a.in',
      extraLines: ['', 'example-network.com, 12345, RESELLER', '# comment'],
    });
    expect(records(txt)).toEqual(['google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0', 'example-network.com, 12345, RESELLER']);
    expect(() => buildAppAdsTxt({ publisherId: 'pub-1234567890123456', domain: 'a.in', extraLines: ['bogus'] })).toThrow(/Invalid app-ads.txt record/);
  });
});
