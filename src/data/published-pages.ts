const profileName = 'Hani Abu Saada';
const profileLabel = 'About Me';
const translatorVoicesLabel = 'Voices of Translators';
const contactLabel = 'Contact Me';
const workHeading = 'Building Your Translation Business';

export const siteOrigin = 'https://ongoingbridge.com';
export const siteName = 'OnGoingBridge';
export const siteLanguage = 'en-GB';

export const publishedPages = {
  profile: {
    href: '/AboutMe/',
    label: profileLabel,
    type: 'ProfilePage',
    contentUpdatedOn: '2026-11-28',
    title: `${profileName} | Translation Marketing & Business Development | ${siteName}`,
    description:
      'Hani Abu Saada specialises in marketing, business development and mentoring for freelance translators, helping them reach international clients.',
    person: {
      name: profileName,
      givenName: 'Hani',
      familyName: 'Abu Saada',
      jobTitle: 'Marketing & Business Development Specialist',
    },
  },
  openingDoors: {
    href: '/OpeningDoors/',
    label: 'Opening Doors',
    type: 'WebPage',
    contentUpdatedOn: '2026-11-28',
    heading: 'Bridging Translation Education and Professional Practice',
    title: `Translation Education and Professional Practice | ${siteName}`,
    description:
      'Hani Abu Saada helps translators build a freelance practice and seeks university partnerships to introduce students to the translation market before graduation.',
  },
  work: {
    href: '/Steps/',
    label: 'Steps',
    type: 'WebPage',
    contentUpdatedOn: '2026-11-28',
    heading: workHeading,
    title: `${workHeading} | ${siteName}`,
    description:
      'See how Hani Abu Saada helps freelance translators develop their CV, reach suitable companies, negotiate rates and manage assignments through to payment.',
  },
  certifications: {
    href: '/Certifications/',
    label: 'Certifications',
    type: 'CollectionPage',
    contentUpdatedOn: '2026-11-28',
    heading: 'Engineering Qualifications & Experience',
    title: `Engineering Qualifications and Credentials | ${profileName} | ${siteName}`,
    description:
      'Browse Hani Abu Saada’s engineering degree, training certificates and employment records, including work with UNRWA.',
  },
  translatorVoices: {
    href: '/VoicesOfTranslators/',
    label: translatorVoicesLabel,
    type: 'CollectionPage',
    contentUpdatedOn: '2026-11-28',
    title: `${translatorVoicesLabel} | ${siteName}`,
    description:
      'Six translators describe working with Hani Abu Saada, from finding their first clients to negotiating rates and securing repeat work.',
  },
  contact: {
    href: '/ContactMe/',
    label: contactLabel,
    type: 'ContactPage',
    contentUpdatedOn: '2026-12-09',
    heading: "Let's Connect",
    title: `Contact | ${siteName}`,
    description:
      'Get in touch with OnGoingBridge by email, phone or WhatsApp, and find contact details and directions to the London address.',
  },
} as const;

export type PublishedPage = (typeof publishedPages)[keyof typeof publishedPages];
