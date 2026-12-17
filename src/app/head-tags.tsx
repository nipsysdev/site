import type { Viewport } from 'next';
import { BACKGROUND_COLOR } from '@/constants/theme';

/**
 * Viewport handed to the framework's `viewport` export by the two root
 * layouts and global-not-found, so the framework renders exactly one
 * viewport meta tag instead of its default next to a manual one.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

/**
 * Head tags shared by the two document shells (HtmlShell and
 * global-not-found, which bypasses every layout and renders its own head).
 */
export default function HeadTags() {
  return (
    <>
      <meta name="theme-color" content={BACKGROUND_COLOR} />
      <meta name="application-name" content="xav.dev" />
      <meta name="apple-mobile-web-app-title" content="xav.dev" />
    </>
  );
}
