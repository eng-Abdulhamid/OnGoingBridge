const emailAddress = 'bodisaada@gmail.com';
const phoneNumber = '+447466860540';
const addressLines = [
  'Glassyard Building',
  '7A Stockwell Green',
  'London, SW9 9JF',
  'United Kingdom',
] as const;
const mapQuery = new URLSearchParams({ api: '1', query: addressLines.join(', ') });

export const emailContact = {
  title: 'Email',
  detail: emailAddress,
  href: `mailto:${emailAddress}`,
  icon: 'email',
} as const;

export const phoneContact = {
  title: 'Phone',
  detail: phoneNumber,
  href: `tel:${phoneNumber}`,
  icon: 'phone',
} as const;

export const whatsappContact = {
  title: 'WhatsApp',
  detail: phoneNumber,
  href: `https://wa.me/${phoneNumber.slice(1)}`,
  icon: 'whatsapp',
} as const;

export const locationContact = {
  title: 'Location',
  detail: addressLines,
  href: `https://www.google.com/maps/search/?${mapQuery}`,
  icon: 'location',
} as const;

export const contactMethods = [emailContact, phoneContact, whatsappContact, locationContact];

export const contactProfiles = [
  {
    title: 'LinkedIn',
    href: 'https://www.linkedin.com/in/eng-abdulhamid/',
    icon: 'linkedin',
  },
  {
    title: 'GitHub',
    href: 'https://github.com/eng-Abdulhamid',
    icon: 'github',
  },
  {
    title: 'Instagram',
    href: 'https://www.instagram.com/7amid_3106?avpt=MXczZWRhMzZheWczeA%3D%3D&utm_source=qr',
    icon: 'instagram',
  },
] as const;

export type ContactIconName =
  (typeof contactMethods)[number]['icon'] | (typeof contactProfiles)[number]['icon'];
