import { describe, expect, it } from 'vitest';
import { extractIpfsCidFromHeaders } from '@/utils/ipfs-cid';

const SITE_CID = 'bafybeid7e3sa5rlqe3npfrieyhauvrq3dojwid6d4c362ffkgkszxeru5i';
const SYNTHETIC_IPNS_NAME =
  'ksyntheticipnsname00000000000000000000000000000000000000';
const IPNS_NAME_IN_ROOTS_HEADER =
  'ksyntheticrootsname0000000000000000000000000000000000000';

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
        'x-ipfs-path': `/ipns/${SYNTHETIC_IPNS_NAME}/`,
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

  it('reads the base36 name an /ipns/ gateway serves in its roots header', () => {
    const cid = extractIpfsCidFromHeaders(
      headers({ 'x-ipfs-roots': IPNS_NAME_IN_ROOTS_HEADER }),
    );
    expect(cid).toBe(IPNS_NAME_IN_ROOTS_HEADER);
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

  it('rejects path headers whose segment is not a CID', () => {
    expect(
      extractIpfsCidFromHeaders(headers({ 'x-ipfs-path': '/ipfs/about/' })),
    ).toBeNull();
  });

  it('rejects roots headers whose value is not a CID', () => {
    expect(
      extractIpfsCidFromHeaders(headers({ 'x-ipfs-roots': 'assets' })),
    ).toBeNull();
  });

  it('rejects etags that are not CIDs', () => {
    expect(
      extractIpfsCidFromHeaders(headers({ etag: '"decafbad123"' })),
    ).toBeNull();
    expect(
      extractIpfsCidFromHeaders(headers({ etag: '"abc/def"' })),
    ).toBeNull();
  });
});
