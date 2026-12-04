'use strict';
// Pure pricing logic: no Firebase imports, so it can be unit-tested with plain Node.

const MAX_ITEMS = 100;
const MAX_QTY_PER_ITEM = 20;

class OrderError extends Error {}

/**
 * @param {Array<{id:string, quantity:number}>} requestedItems  from the client (only id + quantity are trusted)
 * @param {(id:string)=>({id,productName,price,inStock}|null)} lookupProduct  server-side price source
 * @param {object|null} coupon  coupon doc from Firestore (or null)
 */
function computeShippingFee(subtotal, settings = {}) {
  const fee = Number(settings.shippingFee) || 0;
  const threshold = Number(settings.freeShippingThreshold);
  if (fee <= 0) return 0;
  if (Number.isFinite(threshold) && threshold > 0 && subtotal >= threshold) return 0;
  return fee;
}

function priceOrder(requestedItems, lookupProduct, coupon, settings = {}) {
  if (settings.storeStatus === 'maintenance') throw new OrderError('The atelier is in maintenance mode. Orders are paused.');
  if (settings.whiteGloveDelivery === 'paused') throw new OrderError('Delivery is paused right now. Please try again later.');
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > MAX_ITEMS) {
    throw new OrderError('Cart must contain between 1 and 100 items.');
  }

  const merged = new Map();
  for (const it of requestedItems) {
    const id = String(it && it.id);
    const qty = Number(it && it.quantity);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
      throw new OrderError(`Invalid quantity for item ${id}.`);
    }
    merged.set(id, (merged.get(id) || 0) + qty);
  }

  const items = [];
  let subtotal = 0;
  let totalQty = 0;
  for (const [id, quantity] of merged) {
    const p = lookupProduct(id);
    if (!p) throw new OrderError(`Product ${id} is no longer available.`);
    if (p.inStock === false) throw new OrderError(`${p.productName} is out of stock.`);
    const price = Number(p.price);
    if (!Number.isFinite(price) || price < 0) throw new OrderError(`Product ${id} has no valid price.`);
    // Stock is enforced only for products that carry a real stockQuantity (Firestore products).
    if (p.stockQuantity !== undefined && p.stockQuantity !== null && quantity > Number(p.stockQuantity)) {
      throw new OrderError(`Only ${Math.max(0, Number(p.stockQuantity))} of ${p.productName} left.`);
    }
    const totalPrice = price * quantity;
    items.push({ id, productName: p.productName, price, quantity, totalPrice });
    subtotal += totalPrice;
    totalQty += quantity;
  }

  let discountAmount = 0;
  let couponCode = null;
  if (coupon) {
    if (!coupon.active) throw new OrderError('This voucher is inactive.');
    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
      throw new OrderError(`This voucher requires a minimum purchase of $${coupon.minOrderAmount}.`);
    }
    if (coupon.type === 'percentage') {
      discountAmount = Math.round((subtotal * Number(coupon.value)) / 100);
      if (coupon.maxDiscount && discountAmount > Number(coupon.maxDiscount)) discountAmount = Number(coupon.maxDiscount);
    } else {
      discountAmount = Math.min(Number(coupon.value), subtotal);
    }
    discountAmount = Math.max(0, Math.min(discountAmount, subtotal));
    couponCode = coupon.code;
  }

  const shippingFee = computeShippingFee(subtotal, settings);
  return { items, totalQty, subtotal, discountAmount, couponCode, shippingFee, totalAmount: subtotal - discountAmount + shippingFee };
}

module.exports = { priceOrder, computeShippingFee, OrderError };
