import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['ro', 'en', 'hu'],
  defaultLocale: 'ro',
  pathnames: {
    '/': '/',
    '/about': {
      ro: '/despre',
      en: '/about',
      hu: '/rolunk'
    },
    '/contact': {
      ro: '/contact',
      en: '/contact',
      hu: '/kapcsolat'
    },
    '/pricing': {
      ro: '/preturi',
      en: '/pricing',
      hu: '/arak'
    },
    // Plăți QR (Viva.com)
    '/pay/[deviceId]': {
      ro: '/plata/[deviceId]',
      en: '/pay/[deviceId]',
      hu: '/fizetes/[deviceId]'
    },
    '/payment-success': {
      ro: '/plata-reusita',
      en: '/payment-success',
      hu: '/sikeres-fizetes'
    },
    '/payment-fail': {
      ro: '/plata-esuata',
      en: '/payment-fail',
      hu: '/sikertelen-fizetes'
    },
    // Auth
    '/login': {
      ro: '/autentificare',
      en: '/login',
      hu: '/bejelentkezes'
    },
    '/register': {
      ro: '/inregistrare',
      en: '/register',
      hu: '/regisztracio'
    },
    '/forgot-password': {
      ro: '/recuperare-parola',
      en: '/forgot-password',
      hu: '/elfelejtett-jelszo'
    },
    // Dashboard & IoT
    '/dashboard': {
      ro: '/panou',
      en: '/dashboard',
      hu: '/vezerlopult'
    },
    '/dashboard/devices': {
      ro: '/panou/dispozitive',
      en: '/dashboard/devices',
      hu: '/vezerlopult/eszkozok'
    },
    '/dashboard/devices/[deviceId]': {
      ro: '/panou/dispozitive/[deviceId]',
      en: '/dashboard/devices/[deviceId]',
      hu: '/vezerlopult/eszkozok/[deviceId]'
    },
    '/dashboard/devices/[deviceId]/products': {
      ro: '/panou/dispozitive/[deviceId]/produse',
      en: '/dashboard/devices/[deviceId]/products',
      hu: '/vezerlopult/eszkozok/[deviceId]/termekek'
    },
    '/dashboard/alerts': {
      ro: '/panou/alerte',
      en: '/dashboard/alerts',
      hu: '/vezerlopult/riasztasok'
    },
    '/dashboard/billing': {
      ro: '/panou/incasari',
      en: '/dashboard/billing',
      hu: '/vezerlopult/penzugyek'
    },
    '/dashboard/billing/viva-setup': {
      ro: '/panou/incasari/configurare-viva',
      en: '/dashboard/billing/viva-setup',
      hu: '/vezerlopult/penzugyek/viva-beallitas'
    },
    '/dashboard/profile': {
      ro: '/panou/profil',
      en: '/dashboard/profile',
      hu: '/vezerlopult/profil'
    },
    '/dashboard/settings': {
      ro: '/panou/setari',
      en: '/dashboard/settings',
      hu: '/vezerlopult/beallitasok'
    },
    '/dashboard/users': {
      ro: '/panou/utilizatori',
      en: '/dashboard/users',
      hu: '/vezerlopult/felhasznalok'
    },
    '/dashboard/users/[id]': {
      ro: '/panou/utilizatori/[id]',
      en: '/dashboard/users/[id]',
      hu: '/vezerlopult/felhasznalok/[id]'
    }
  }
});

export type Pathnames = keyof typeof routing.pathnames;

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
