'use client';

import { useEffect, useState } from 'react';
import { extractIpfsCidFromHeaders } from '@/utils/ipfs-cid';

const FETCH_TIMEOUT_MS = 10_000;

interface UseServedIpfsCidResult {
  cid: string | null;
  isResolving: boolean;
}

export function useServedIpfsCid(): UseServedIpfsCidResult {
  const [cid, setCid] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(true);

  useEffect(() => {
    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    const controller = new AbortController();
    let cancelled = false;
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      FETCH_TIMEOUT_MS,
    );

    fetch(pageUrl, {
      cache: 'no-store',
      method: 'HEAD',
      signal: controller.signal,
    })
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
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return { cid, isResolving };
}
