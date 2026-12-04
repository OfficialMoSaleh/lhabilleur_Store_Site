// Shipping rule shared by Cart, Checkout and the invoice.
// MUST match functions/pricing.js (the server recomputes it for every order).
//
// settings.shippingFee           flat fee in USD charged below the threshold (0 = delivery always free)
// settings.freeShippingThreshold subtotal (before vouchers) at or above which delivery is free
export const computeShippingFee = (subtotal, settings = {}) => {
  const fee = Number(settings.shippingFee) || 0;
  const threshold = Number(settings.freeShippingThreshold);
  if (fee <= 0) return 0;
  if (Number.isFinite(threshold) && threshold > 0 && subtotal >= threshold) return 0;
  return fee;
};

export const isDeliveryPaused = (settings = {}) => settings.whiteGloveDelivery === 'paused';
export const isStoreInMaintenance = (settings = {}) => settings.storeStatus === 'maintenance';
