/**
 * The fixed lsd theme attribute value set on <html>. It must equal the name of
 * a theme stylesheet in src/styles/themes/ and match that file's
 * [data-theme] selector (enforced by a test).
 */
export const THEME_NAME = 'paper-blue';

/**
 * Page background of the theme named by THEME_NAME. Must equal that theme
 * stylesheet's --lsd-background value; surfaced here for places that cannot
 * read CSS custom properties (manifest, theme-color meta tags).
 */
export const BACKGROUND_COLOR = '#f6f2ea';
