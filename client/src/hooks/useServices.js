import { useState, useEffect } from 'react';
import { companyServices } from '../data/servicesData';

const DEFAULT_BY_ID = new Map(companyServices.map((s) => [s.id, s]));

/**
 * Fetches live services managed from Admin (`/api/services`), falling back cleanly
 * to `companyServices` so public pages render immediately without layout shift.
 */
export const useServices = () => {
  const [services, setServices] = useState(companyServices);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('/api/services')
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setServices(data.data);
        }
      })
      .catch(() => {
        // Retain static fallback catalog cleanly on offline errors
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { services, loading };
};

export const getLocalizedService = (service, t) => {
  const seed = service?.id ? DEFAULT_BY_ID.get(service.id) : null;
  const titleCustomized = seed && service.title !== seed.title;
  const descCustomized = seed && service.shortDescription !== seed.shortDescription;

  const title = seed && !titleCustomized
    ? t(`services.items.${service.id}.title`, service.title)
    : service.title;

  const shortDescription = seed && !descCustomized
    ? t(`services.items.${service.id}.shortDescription`, service.shortDescription)
    : service.shortDescription;

  const translatedFeatures = seed ? t(`services.items.${service.id}.features`) : null;
  const seedItemsMatch =
    seed &&
    Array.isArray(service.items) &&
    service.items.length === seed.items.length &&
    service.items.every((item, idx) => item === seed.items[idx]);

  const items =
    seed && seedItemsMatch && Array.isArray(translatedFeatures)
      ? translatedFeatures
      : Array.isArray(service.items)
        ? service.items
        : [];

  return { title, shortDescription, items };
};
