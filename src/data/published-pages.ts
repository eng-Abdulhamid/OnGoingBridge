const profileName = 'Abdulhamid Hani Abdulhamid Abusaada';
const profileLabel = 'About Me';
const contactLabel = 'Contact Me';
const openingDoorsHeading = 'Bridging Talent and Opportunity';

export const siteOrigin = 'https://ongoingbridge.com';
export const siteName = 'OnGoingBridge';
export const siteLanguage = 'en-GB';

export const publishedPages = {
  profile: {
    href: '/AboutMe/',
    label: profileLabel,
    type: 'ProfilePage',
    contentUpdatedOn: '2026-12-10',
    heading: `${profileName} (Hamid)`,
    title: 'Hamid Abusaada | Backend Developer & Business Development',
    description:
      'Hamid Abusaada is an ASP.NET Core backend developer and business development specialist who helps freelancers reach companies and grow their careers.',
    person: {
      name: profileName,
      givenName: 'Abdulhamid',
      additionalName: 'Hani Abdulhamid',
      familyName: 'Abusaada',
      alternateName: 'Hamid',
      jobTitle: 'Backend Developer & Business Development Specialist',
    },
    education: {
      institution: 'University of the Arts London',
      href: 'https://www.arts.ac.uk/',
    },
  },
  openingDoors: {
    href: '/OpeningDoors/',
    label: 'Opening Doors',
    type: 'WebPage',
    contentUpdatedOn: '2026-12-10',
    heading: openingDoorsHeading,
    title: `${openingDoorsHeading} | ${siteName}`,
    description:
      'OnGoingBridge helps freelancers reach businesses worldwide. Explore the steps for building a translation business, from developing a CV to getting paid.',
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
