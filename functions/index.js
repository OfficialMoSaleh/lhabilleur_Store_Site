'use strict';
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const catalog = require('./catalog.json');
const { priceOrder, OrderError } = require('./pricing');

initializeApp();
const db = getFirestore();
const baseById = new Map(catalog.map((p) => [p.id, p]));

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const generateOrderNumber = () => {
  const d = new Date();
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LHB-${String(d.getFullYear()).slice(-2)}${String(d.getMonth() + 1).padStart(2, '0')}-${rnd}`;
};

/**
 * Callable: placeOrder
 * Client sends only: items [{id, quantity}], couponCode, customerName, phoneNumber, shippingAddress.
 * Prices, discount, totals and status are all computed here; nothing price-related from the client is trusted.
 */
exports.placeOrder = onCall({ region: 'europe-west1', maxInstances: 10 }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Please sign in to place an order.');
  const uid = request.auth.uid;
  const data = request.data || {};

  const customerName = str(data.customerName, 120);
  const phoneNumber = str(data.phoneNumber, 40);
  const a = data.shippingAddress || {};
  const shippingAddress = {
    address: str(a.address, 300), city: str(a.city, 100),
    postalCode: str(a.postalCode, 20), country: str(a.country, 100),
  };
  if (!customerName || !phoneNumber || Object.values(shippingAddress).some((v) => !v)) {
    throw new HttpsError('invalid-argument', 'Please fill in all shipping details.');
  }

  // Server-side price lookup: Firestore (admin-managed) wins over the bundled base catalog.
  const requested = Array.isArray(data.items) ? data.items : [];
  const ids = [...new Set(requested.map((i) => String(i && i.id)))].slice(0, 100);
  const snaps = await Promise.all(ids.map((id) => db.collection('products').doc(id).get()));
  const fsProducts = new Map();
  snaps.forEach((s) => { if (s.exists) fsProducts.set(s.id, { id: s.id, ...s.data() }); });
  const lookup = (id) => fsProducts.get(id) || baseById.get(id) || null;

  // Coupon: read server-side (so the client no longer needs read access to /coupons).
  let coupon = null;
  const code = str(data.couponCode, 40).toUpperCase();
  if (code) {
    const q = await db.collection('coupons').where('code', '==', code).limit(1).get();
    if (q.empty) throw new HttpsError('failed-precondition', `Voucher "${code}" was not found.`);
    coupon = { id: q.docs[0].id, ...q.docs[0].data() };
  }

  const settingsSnap = await db.collection('settings').doc('storefront').get();
  const settings = settingsSnap.exists ? settingsSnap.data() : {};

  let priced;
  try {
    priced = priceOrder(requested, lookup, coupon, settings);
  } catch (e) {
    if (e instanceof OrderError) throw new HttpsError('failed-precondition', e.message);
    throw e;
  }

  const userRecord = await require('firebase-admin/auth').getAuth().getUser(uid);
  const orderNumber = generateOrderNumber();
  const ref = db.collection('orders').doc();
  const order = {
    orderNumber,
    userId: uid,
    userEmail: userRecord.email || '',
    customerName,
    phoneNumber,
    shippingAddress,
    items: priced.items,
    totalAmount: priced.totalAmount,
    totalQty: priced.totalQty,
    couponCode: priced.couponCode,
    discountAmount: priced.discountAmount,
    shippingFee: priced.shippingFee,
    status: 'Pending',
    paymentMethod: 'Cash on Delivery',
    createdAt: new Date().toISOString(),
    timestamp: FieldValue.serverTimestamp(),
  };

  await db.runTransaction(async (tx) => {
    // Re-read stock inside the transaction so two simultaneous orders cannot oversell.
    const stockRefs = priced.items
      .filter((i) => fsProducts.has(i.id) && fsProducts.get(i.id).stockQuantity !== undefined)
      .map((i) => ({ ref: db.collection('products').doc(i.id), qty: i.quantity, name: i.productName }));
    const fresh = await Promise.all(stockRefs.map((s) => tx.get(s.ref)));
    fresh.forEach((snap, n) => {
      const left = Number(snap.data().stockQuantity);
      if (left < stockRefs[n].qty) throw new HttpsError('failed-precondition', `Only ${Math.max(0, left)} of ${stockRefs[n].name} left.`);
    });
    stockRefs.forEach((s) => tx.update(s.ref, { stockQuantity: FieldValue.increment(-s.qty) }));
    tx.set(ref, order);
    if (coupon) tx.update(db.collection('coupons').doc(coupon.id), { usageCount: FieldValue.increment(1) });
  });

  return { id: ref.id, orderNumber, totalAmount: priced.totalAmount, discountAmount: priced.discountAmount, shippingFee: priced.shippingFee };
});
