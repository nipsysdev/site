import type { MetadataRoute } from 'next';
import { BACKGROUND_COLOR } from '@/constants/theme';
import { routing } from '@/i18n/intl';
import { messagesByLocale } from '@/i18n/messages-map';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'xav.dev',
    short_name: 'xav.dev',
    description: messagesByLocale[routing.defaultLocale].Metadata.description,
    start_url: '/',
    display: 'standalone',
    background_color: BACKGROUND_COLOR,
    theme_color: BACKGROUND_COLOR,
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
