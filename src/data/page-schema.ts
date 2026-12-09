import { publishedPages, siteLanguage, siteName, type PublishedPage } from './published-pages';
import { contactProfiles } from './contact';

export interface PageSection {
  id: string;
  title: string;
}

export function buildPageSchema(
  site: URL,
  canonical: URL,
  page: PublishedPage,
  image: URL,
  sections?: readonly PageSection[],
) {
  const { profile, openingDoors, work, contact } = publishedPages;
  const profileUrl = new URL(profile.href, site);
  const serviceUrl = new URL(openingDoors.href, site);
  const personId = new URL('#abdulhamid-abusaada', site).href;
  const websiteId = new URL('#website', site).href;
  const brandId = new URL('#ongoingbridge', site).href;
  const serviceId = new URL('#translation-marketing', serviceUrl).href;
  const isProfile = page.href === profile.href;
  const isServiceOverview = page.href === openingDoors.href;
  const isContact = page.href === contact.href;
  const coversService = isServiceOverview || page.href === work.href;
  const breadcrumbId = isProfile ? undefined : new URL('#breadcrumb', canonical).href;
  const sectionList = sections && buildSectionList(canonical, sections);
  const mainEntityIds: Partial<Record<PublishedPage['href'], string>> = {
    [profile.href]: personId,
    [contact.href]: brandId,
    [openingDoors.href]: serviceId,
  };
  const mainEntityId = mainEntityIds[page.href];
  const person = {
    '@type': 'Person',
    '@id': personId,
    ...profile.person,
    url: profileUrl.href,
    image: isProfile ? image.href : undefined,
    sameAs: contactProfiles.map(({ href }) => href),
  };
  const service = {
    '@type': 'Service',
    '@id': serviceId,
    name: 'Marketing and business development for freelance translators',
    url: serviceUrl.href,
    description:
      'Support for freelance translators with CVs, outreach to translation companies, rate negotiation and invoicing.',
    provider: { '@id': personId },
    brand: { '@id': brandId },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: site.href,
        name: siteName,
        inLanguage: siteLanguage,
        publisher: isContact ? undefined : { '@id': personId },
      },
      ...(!isContact ? [person] : []),
      ...(coversService || isContact ? [{ '@type': 'Brand', '@id': brandId, name: siteName }] : []),
      ...(coversService ? [service] : []),
      ...(breadcrumbId ? [buildBreadcrumbs(site, breadcrumbId, page)] : []),
      {
        '@type': page.type,
        '@id': canonical.href,
        url: canonical.href,
        name: page.title,
        description: page.description,
        inLanguage: siteLanguage,
        isPartOf: { '@id': websiteId },
        about: coversService && !isServiceOverview ? { '@id': serviceId } : undefined,
        breadcrumb: breadcrumbId ? { '@id': breadcrumbId } : undefined,
        mainEntity: mainEntityId ? { '@id': mainEntityId } : sectionList,
      },
    ],
  };
}

function buildBreadcrumbs(site: URL, breadcrumbId: string, page: PublishedPage) {
  return {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: [publishedPages.profile, page].map(({ href, label }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: label,
      item: new URL(href, site).href,
    })),
  };
}

function buildSectionList(canonical: URL, sections: readonly PageSection[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: sections.length,
    itemListElement: sections.map(({ id, title }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: title,
      url: new URL('#' + id, canonical).href,
    })),
  };
}
