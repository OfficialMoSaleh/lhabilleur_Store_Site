// Product photos and profile pictures are hosted on Cloudinary (free tier), not
// Firebase Storage (which needs the paid Blaze plan). Uploads go straight from the
// browser using an UNSIGNED upload preset, so no secret lives in the site's code.
//
// Setup (see README / .env.example):
//   REACT_APP_CLOUDINARY_CLOUD_NAME     your Cloudinary cloud name
//   REACT_APP_CLOUDINARY_UPLOAD_PRESET  an unsigned upload preset name
// If these are missing, the admin falls back to a compressed image stored inline.

const CLOUD_NAME = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

export const isImageHostConfigured = () => Boolean(CLOUD_NAME && UPLOAD_PRESET);

const MAX_DIM = 1400;
const MAX_BYTES = 1.8 * 1024 * 1024;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read this image'));
    img.src = src;
  });

/** Downscale to <=1400px and re-encode as JPEG so uploads stay small. */
export const compressImage = async (src) => {
  const img = await loadImage(src);
  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  for (const q of [0.85, 0.7, 0.55]) {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error('Image is too large even after compression');
};

const uploadBlob = async (blob, folder = 'product_images') => {
  if (!isImageHostConfigured()) {
    const err = new Error('Image host is not configured');
    err.code = 'cloudinary/not-configured';
    throw err;
  }
  const form = new FormData();
  form.append('file', blob, `${Date.now()}.jpg`);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('folder', `lhabilleur/${folder}`);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    const err = new Error(data?.error?.message || `Upload failed (${res.status})`);
    err.code = `cloudinary/${res.status}`;
    throw err;
  }
  // f_auto,q_auto: Cloudinary serves WebP/AVIF at an optimised quality automatically.
  return data.secure_url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
};

/** Admin upload of a File chosen in the product form. Returns the public image URL. */
export const uploadProductImage = async (file) => {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await uploadBlob(await compressImage(objectUrl));
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

/** Re-uploads an old Base64 data URL to the image host (used by the one-click migration). */
export const uploadDataUrl = async (dataUrl) => uploadBlob(await compressImage(dataUrl));

/** Fallback when the image host is unavailable: compresses to a small JPEG data URL (< 250 KB). */
export const compressImageToDataUrl = async (file) => {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

/** Profile picture chosen on sign-up. Returns the public image URL. */
export const uploadAvatarImage = async (file) => {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await uploadBlob(await compressImage(objectUrl), 'user_avatars');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

export const isStorageUrl = (url) =>
  typeof url === 'string' && url.includes('res.cloudinary.com');

/**
 * Called when a product is deleted or its photo replaced. Deleting from Cloudinary
 * needs the account's API secret, which must never ship in the browser, so old
 * photos are left in place (the free tier has plenty of room). Never throws.
 */
export const deleteStorageImage = async () => {};
