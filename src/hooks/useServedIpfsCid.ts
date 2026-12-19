'use client';

import { useEffect, useState } from 'react';

const CID_PATTERN = /^[a-z0-9]+$/i;

type HeaderReader = Pick<Headers, 'get'>;

interface UseServedIpfsCidResult {
  cid: string | null;
  isResolving: boolean;
}

function cidFromIpfsPath(value: string): string | null {
  const segments = value.split('/').filter(Boolean);
  if (segments[0] !== 'ipfs') return null;
  const candidate = segments[1];
  return candidate && CID_PATTERN.test(candidate) ? candidate : null;
}

function cidFromIpfsRoots(value: string): string | null {
  const candidate = value.split(',')[0]?.trim();
  return candidate && CID_PATTERN.test(candidate) ? candidate : null;
}

function cidFromEtag(value: string): string | null {
  const candidate = value.replace(/^W\//, '').replaceAll('"', '').trim();
  return candidate && CID_PATTERN.test(candidate) ? candidate : null;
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

export function useServedIpfsCid(): UseServedIpfsCidResult {
  const [cid, setCid] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(true);

  useEffect(() => {
    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    let cancelled = false;

    fetch(pageUrl, { cache: 'no-store' })
      .then((response) => extractIpfsCidFromHeaders(response.headers))
      .then((resolvedCid) => {
        if (cancelled) return;
        setCid(resolvedCid);
        setIsResolving(false);
      })
      .catch(() => {
        if (!cancelled) setIsResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { cid, isResolving };
}
