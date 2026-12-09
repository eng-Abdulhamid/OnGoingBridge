const profileName = 'Abdulhamid Hani Abdulhamid Abusaada';
const profileLabel = 'About Me';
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
    contentUpdatedOn: '2026-12-09',
    heading: `${profileName} (Hamid)`,
    title: `Hamid Abusaada | Backend Developer & Founder of ${siteName}`,
    description:
      'Abdulhamid Abusaada is an ASP.NET Core backend developer, business development specialist, computer science student and founder of OnGoingBridge.',
    person: {
      name: profileName,
      givenName: 'Abdulhamid',
      additionalName: 'Hani Abdulhamid',
      familyName: 'Abusaada',
      alternateName: 'Hamid',
      jobTitle: 'Backend Developer & Business Development Specialist',
    },
  },
  openingDoors: {
    href: '/OpeningDoors/',
    label: 'Opening Doors',
    type: 'WebPage',
    contentUpdatedOn: '2026-12-09',
    heading: 'Bridging Translation Education and Professional Practice',
    title: `Translation Education and Professional Practice | ${siteName}`,
    description:
      'OnGoingBridge helps translators build a freelance practice and seeks university partnerships to introduce students to the translation market before graduation.',
  },
  work: {
    href: '/Steps/',
    label: 'Steps',
    type: 'WebPage',
    contentUpdatedOn: '2026-11-28',
    heading: workHeading,
    title: `${workHeading} | ${siteName}`,
    description:
      'See how OnGoingBridge helps freelance translators develop their CV, reach suitable companies, negotiate rates and manage assignments through to payment.',
  },
  certifications: {
    href: '/Certifications/',
    label: 'Certifications',
    type: 'CollectionPage',
    contentUpdatedOn: '2026-12-09',
    heading: 'Education, Experience & Excellence',
    title: `Education, Experience & Excellence | ${siteName}`,
    description:
      'Explore Hamid Abusaada’s programming and database training, including C++, C#, SQL Server and ADO.NET, alongside his Tawjihi qualification.',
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
