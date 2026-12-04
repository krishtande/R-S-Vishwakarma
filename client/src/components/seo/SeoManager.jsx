import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export const SEO_OVERRIDE_EVENT = 'rsv:seo-override';

export const emitSeoOverride = (detail) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SEO_OVERRIDE_EVENT, { detail }));
  }
};

const ROUTE_META_MAP = {
  '/': { titleKey: 'titles.home', descKey: 'seo.home', type: 'website', noIndex: false },
  '/about': { titleKey: 'titles.about', descKey: 'seo.about', type: 'website', noIndex: false },
  '/services': { titleKey: 'titles.services', descKey: 'seo.services', type: 'website', noIndex: false },
  '/products': { titleKey: 'titles.products', descKey: 'seo.products', type: 'website', noIndex: false },
  '/projects': { titleKey: 'titles.projects', descKey: 'seo.projects', type: 'website', noIndex: false },
  '/gallery': { titleKey: 'titles.gallery', descKey: 'seo.gallery', type: 'website', noIndex: false },
  '/blogs': { titleKey: 'titles.blogs', descKey: 'seo.blogs', type: 'website', noIndex: false },
  '/contact': { titleKey: 'titles.contact', descKey: 'seo.contact', type: 'website', noIndex: false },
  '/quote': { titleKey: 'titles.quote', descKey: 'seo.quote', type: 'website', noIndex: false },
  '/privacy': { titleKey: 'titles.privacy', descKey: 'seo.privacy', type: 'website', noIndex: false },
  '/terms': { titleKey: 'titles.terms', descKey: 'seo.terms', type: 'website', noIndex: false },
  '/admin': { titleKey: 'titles.admin', descKey: 'seo.admin', type: 'website', noIndex: true },
};

const normalizePathname = (pathname) => {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
};

const resolveRouteConfig = (pathname) => {
  const normalized = normalizePathname(pathname);
  if (ROUTE_META_MAP[normalized]) {
    return ROUTE_META_MAP[normalized];
  }
  if (normalized.startsWith('/blogs/')) {
    return { titleKey: 'titles.blogDetails', descKey: 'seo.blogDetails', type: 'article', noIndex: false };
  }
  if (normalized.startsWith('/admin/')) {
    return { titleKey: 'titles.adminDashboard', descKey: 'seo.adminDashboard', type: 'website', noIndex: true };
  }
  return { titleKey: 'titles.notFound', descKey: 'seo.notFound', type: 'website', noIndex: true };
};

const toAbsoluteUrl = (pathOrUrl, origin) => {
  if (!pathOrUrl) return `${origin}/craftsmanship.webp`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${cleanPath}`;
};

const upsertMetaTag = (attrName, attrValue, content) => {
  if (typeof document === 'undefined' || !content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

const upsertLinkTag = (rel, href) => {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const syncStructuredDataOrigin = (origin) => {
  const scriptEl = document.getElementById('rsv-localbusiness-schema');
  if (!scriptEl) return;
  try {
    const schema = JSON.parse(scriptEl.textContent);
    if (schema && typeof schema === 'object') {
      schema.url = origin;
      schema['@id'] = `${origin}/#localbusiness`;
      schema.image = `${origin}/craftsmanship.webp`;
      schema.logo = `${origin}/favicon.svg`;
      scriptEl.textContent = JSON.stringify(schema, null, 2);
    }
  } catch {
    // Keep existing JSON-LD intact if parsing fails
  }
};

const SeoManager = () => {
  const location = useLocation();
  const { t, language } = useLanguage();
  const [override, setOverride] = useState(null);

  useEffect(() => {
    const handleOverride = (event) => {
      const detail = event?.detail;
      if (detail && detail.pathname) {
        setOverride(detail);
      }
    };
    window.addEventListener(SEO_OVERRIDE_EVENT, handleOverride);
    return () => window.removeEventListener(SEO_OVERRIDE_EVENT, handleOverride);
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const normalizedPath = normalizePathname(location.pathname);
    const routeConfig = resolveRouteConfig(normalizedPath);
    const activeOverride =
      override && normalizePathname(override.pathname) === normalizedPath ? override : null;

    const title = activeOverride?.title || t(routeConfig.titleKey);
    const description = activeOverride?.description || t(routeConfig.descKey);
    const ogType = activeOverride?.type || routeConfig.type;
    const ogImage = toAbsoluteUrl(activeOverride?.image, origin);
    const canonicalUrl = `${origin}${normalizedPath === '/' ? '/' : normalizedPath}`;
    const robotsValue = routeConfig.noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large';

    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
    document.title = title;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', robotsValue);
    upsertLinkTag('canonical', canonicalUrl);

    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:site_name', t('common.brandFull'));
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('property', 'og:image:alt', title);
    upsertMetaTag('property', 'og:locale', language === 'hi' ? 'hi_IN' : 'en_IN');

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);

    syncStructuredDataOrigin(origin);
  }, [location.pathname, language, t, override]);

  return null;
};

export default SeoManager;
