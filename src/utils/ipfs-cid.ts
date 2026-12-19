type HeaderReader = Pick<Headers, 'get'>;

const CIDV1_BASE32_PATTERN = /^b[a-z2-7]{58}$/;
const CIDV0_BASE58_PATTERN = /^Qm[1-9A-HJ-NP-Za-km-z]{44}$/;
const IPNS_NAME_BASE36_PATTERN = /^k[0-9a-z]{55}$/;

const CID_PATTERNS = [
  CIDV1_BASE32_PATTERN,
  CIDV0_BASE58_PATTERN,
  IPNS_NAME_BASE36_PATTERN,
];

function validatedCid(candidateCid: string | undefined): string | null {
  if (!candidateCid) return null;
  return CID_PATTERNS.some((pattern) => pattern.test(candidateCid))
    ? candidateCid
    : null;
}

function cidFromIpfsPath(value: string): string | null {
  const segments = value.split('/').filter(Boolean);
  if (segments[0] !== 'ipfs') return null;
  return validatedCid(segments[1]);
}

function cidFromIpfsRoots(value: string): string | null {
  return validatedCid(value.split(',')[0]?.trim());
}

function cidFromEtag(value: string): string | null {
  return validatedCid(value.replace(/^W\//, '').replaceAll('"', '').trim());
}

export function extractIpfsCidFromHeaders(
  headers: HeaderReader,
): string | null {
  const ipfsPath = headers.get('x-ipfs-path');
  if (ipfsPath) {
    const cid = cidFromIpfsPath(ipfsPath);
    if (cid) return cid;
  }

  const ipfsRoots = headers.get('x-ipfs-roots');
  if (ipfsRoots) {
    const cid = cidFromIpfsRoots(ipfsRoots);
    if (cid) return cid;
  }

  const etag = headers.get('etag');
  if (etag) {
    const cid = cidFromEtag(etag);
    if (cid) return cid;
  }

  return null;
}
