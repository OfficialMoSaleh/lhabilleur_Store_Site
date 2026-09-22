import products from '../assets/data/products';
import defaultFallback from '../assets/images/double-sofa-01.png';

/**
 * Maps any item (from Redux, localStorage, Firestore orders, or direct prop)
 * to its latest valid Webpack-bundled asset on Vercel / production.
 *
 * This prevents stale/broken hashed URLs from previous Vercel deployments
 * or localhost URLs from failing to display.
 */
export const getProductImg = (item) => {
  if (!item) return defaultFallback;

  // 1. If item has an id, resolve to the current deployment's bundled image
  if (item.id !== undefined && item.id !== null) {
    const catalogProduct = products.find((p) => String(p.id) === String(item.id));
    if (catalogProduct && catalogProduct.imgUrl) {
      return catalogProduct.imgUrl;
    }
  }

  // 2. If productName matches a catalog item
  if (item.productName) {
    const catalogProduct = products.find(
      (p) => p.productName.trim().toLowerCase() === item.productName.trim().toLowerCase()
    );
    if (catalogProduct && catalogProduct.imgUrl) {
      return catalogProduct.imgUrl;
    }
  }

  // 3. If item already has a valid imgUrl that is not a localhost URL
  if (typeof item === 'string' && item.length > 0) {
    return item;
  }

  if (item.imgUrl && typeof item.imgUrl === 'string') {
    // If it's a stale localhost path, try to find by ID
    if (item.imgUrl.includes('localhost:')) {
      const catalogProduct = products.find((p) => String(p.id) === String(item.id));
      if (catalogProduct && catalogProduct.imgUrl) {
        return catalogProduct.imgUrl;
      }
    }
    return item.imgUrl;
  }

  return defaultFallback;
};

/**
 * OnError handler for <img> tags.
 * If an image fails to load (e.g. 404 from old Vercel hash, ad-blocker, or network blip),
 * this falls back gracefully to the catalog product image or atelier default asset.
 */
export const handleImgError = (e, item) => {
  if (!e || !e.currentTarget) return;

  const target = e.currentTarget;

  if (item && item.id) {
    const catalogProduct = products.find((p) => String(p.id) === String(item.id));
    if (catalogProduct && catalogProduct.imgUrl && target.src !== catalogProduct.imgUrl) {
      target.src = catalogProduct.imgUrl;
      return;
    }
  }

  if (target.src !== defaultFallback) {
    target.src = defaultFallback;
  }
};
