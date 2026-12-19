import { describe, expect, it } from 'vitest';
import { extractIpfsCidFromHeaders } from '@/hooks/useServedIpfsCid';

const SITE_CID = 'bafybeid7e3sa5rlqe3npfrieyhauvrq3dojwid6d4c362ffkgkszxeru5i';
const SITE_IPNS_NAME =
  'k2k4r8ng8uzrtqb5ham8kao889m8qezu96z4w3lpinyqghum43veb6n3';

const headers = (values: Record<string, string>) => ({
  get: (name: string) => values[name.toLowerCase()] ?? null,
});

describe('extractIpfsCidFromHeaders', () => {
  it('reads the CID from an /ipfs/ path header', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({ 'x-ipfs-path': `/ipfs/${SITE_CID}/` }),
    );
    expect(cid).toBe(SITE_CID);
  });

  it('ignores an /ipns/ path header and falls back to roots', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({
        'x-ipfs-path': `/ipns/${SITE_IPNS_NAME}/`,
        'x-ipfs-roots': SITE_CID,
      }),
    );
    expect(cid).toBe(SITE_CID);
  });

  it('reads the CID from a roots header', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({ 'x-ipfs-roots': SITE_CID }),
    );
    expect(cid).toBe(SITE_CID);
  });

  it('takes the first entry of a comma-separated roots header', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({ 'x-ipfs-roots': `${SITE_CID},bafybeiabc` }),
    );
    expect(cid).toBe(SITE_CID);
  });

  it('reads the CID from a quoted etag header', () => {
    const cid = extractIpfsCidFromHeaders(headers({ etag: `"${SITE_CID}"` }));
    expect(cid).toBe(SITE_CID);
  });

  it('reads the CID from a weak etag header', () => {
    const cid = extractIpfsCidFromHeaders(headers({ etag: `W/"${SITE_CID}"` }));
    expect(cid).toBe(SITE_CID);
  });

  it('prefers the path header over roots and etag', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({
        'x-ipfs-path': `/ipfs/${SITE_CID}/`,
        'x-ipfs-roots': 'bafybeiabc',
        etag: '"bafybeiabc"',
      }),
    );
    expect(cid).toBe(SITE_CID);
  });

  it('returns null when no header carries a CID', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({ 'content-type': 'text/html' }),
    );
    expect(cid).toBeNull();
  });

  it('returns null for empty headers', () => {
    expect(extractIpfsCidFromHeaders(headers({}))).toBeNull();
  });

  it('returns null when the etag is not a CID', () => {
    const cid = extractIpfsCidFromHeaders(headers({ etag: '"abc/def"' }));
    expect(cid).toBeNull();
  });
});
