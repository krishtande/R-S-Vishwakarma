export const FALLBACK_INTERIOR_IMAGE =
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&fm=webp&w=800&q=78';

/**
 * Resolves uploaded paths and optimizes Unsplash image parameters
 * (WebP delivery and card-appropriate width) for faster mobile loading.
 */
export const resolveOptimizedImage = (url, targetWidth = 800, quality = 78) => {
  if (!url || typeof url !== 'string') return '';

  if (url.includes('/uploads/')) {
    const parts = url.split('/uploads/');
    if (parts[1]) return `/uploads/${parts[1]}`;
  }

  if (url.includes('images.unsplash.com/')) {
    try {
      const parsed = new URL(url);
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('fm', 'webp');
      parsed.searchParams.set('q', String(quality));
      if (targetWidth) {
        const existingW = Number(parsed.searchParams.get('w'));
        const nextW = existingW && existingW < targetWidth ? existingW : targetWidth;
        parsed.searchParams.set('w', String(nextW));
      }
      return parsed.toString();
    } catch {
      return url;
    }
  }

  return url;
};

export const handleImageFallback = (event) => {
  const img = event?.currentTarget;
  if (!img || img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_INTERIOR_IMAGE;
};
