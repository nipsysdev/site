'use client';

import { Button as LsdButton } from '@nipsys/lsd';

/**
 * Variants whose transparent background the site replaces with a solid
 * --lsd-foreground surface (see .button-solid in globals.css). The link
 * variant stays transparent so it keeps reading as inline text.
 */
const SOLID_VARIANTS = new Set([
  'outlined',
  'outlined-rounded',
  'ghost',
  'ghost-rounded',
]);

/**
 * Variants that drop the 1px border LSD's base emits and gain the primary
 * :focus-visible outline (see .button-borderless in globals.css). The
 * borderless LSD variants (link, ghost, ghost-rounded) are excluded so their
 * hover re-add of a border keeps working.
 */
const BORDERLESS_VARIANTS = new Set([
  'filled',
  'filled-rounded',
  'outlined',
  'outlined-rounded',
  'destructive',
  'destructive-rounded',
  'success',
  'success-rounded',
]);

/**
 * Site wrapper around the LSD Button. LSD has no stable per-button hook (no
 * data-slot; variants exist only as generated utility classes, which a
 * library update can rewrite), so this stamps site-owned classes that the
 * global stylesheet pins the button look to. The variant sets above mirror
 * LSD's cva output (button/types.js in @nipsys/lsd); `filled` is LSD's
 * default variant.
 */
export default function Button({
  variant,
  className,
  ...props
}: React.ComponentProps<typeof LsdButton>) {
  const resolvedVariant = variant ?? 'filled';
  const classes = [
    SOLID_VARIANTS.has(resolvedVariant) ? 'button-solid' : '',
    BORDERLESS_VARIANTS.has(resolvedVariant) ? 'button-borderless' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <LsdButton variant={variant} className={classes} {...props} />;
}
