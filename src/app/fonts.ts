import localFont from 'next/font/local';

export const ubuntuMono = localFont({
  src: [
    {
      path: '../../public/fonts/UbuntuMono-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/UbuntuMono-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-ubuntu-mono',
  display: 'swap',
  preload: true,
});

export const ubuntu = localFont({
  src: [
    {
      path: '../../public/fonts/Ubuntu-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/Ubuntu-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../public/fonts/Ubuntu-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-ubuntu',
  display: 'swap',
  preload: true,
});
