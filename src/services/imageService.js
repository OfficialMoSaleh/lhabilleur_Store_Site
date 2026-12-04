import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../firebase.config';

const MAX_DIM = 1400;
const MAX_BYTES = 1.8 * 1024 * 1024; // storage.rules cap is 2 MB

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

const uploadBlob = async (blob) => {
  const name = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
  const fileRef = ref(storage, `product_images/${name}`);
  await uploadBytes(fileRef, blob, { contentType: 'image/jpeg', cacheControl: 'public,max-age=31536000' });
  return getDownloadURL(fileRef);
};

/** Admin upload of a File chosen in the product form. Returns the public download URL. */
export const uploadProductImage = async (file) => {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await uploadBlob(await compressImage(objectUrl));
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
};

/** Re-uploads an old Base64 data URL to Storage (used by the one-click migration). */
export const uploadDataUrl = async (dataUrl) => uploadBlob(await compressImage(dataUrl));

export const isStorageUrl = (url) =>
  typeof url === 'string' && url.includes('firebasestorage.googleapis.com') && url.includes('/product_images%2F');

/** Best-effort cleanup when a product is deleted or its image replaced. Never throws. */
export const deleteStorageImage = async (url) => {
  if (!isStorageUrl(url)) return;
  try {
    await deleteObject(ref(storage, url));
  } catch (err) {
    console.warn('Could not delete old image from Storage:', err?.code || err);
  }
};
