'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { priceOrder, OrderError } = require('./pricing');

const products = { '01': { id: '01', productName: 'Sofa', price: 400, inStock: true }, '02': { id: '02', productName: 'Lamp', price: 100, inStock: true }, '03': { id: '03', productName: 'Gone', price: 50, inStock: false } };
const lookup = (id) => products[id] || null;

test('prices come from the server, quantities merge', () => {
  const r = priceOrder([{ id: '01', quantity: 1, price: 1 }, { id: '01', quantity: 1 }, { id: '02', quantity: 2 }], lookup, null);
  assert.equal(r.subtotal, 1000); assert.equal(r.totalQty, 4); assert.equal(r.totalAmount, 1000);
});
test('percentage coupon with cap', () => {
  const r = priceOrder([{ id: '01', quantity: 2 }], lookup, { code: 'X', active: true, type: 'percentage', value: 20, maxDiscount: 100 });
  assert.equal(r.discountAmount, 100); assert.equal(r.totalAmount, 700);
});
test('fixed coupon never exceeds subtotal', () => {
  const r = priceOrder([{ id: '02', quantity: 1 }], lookup, { code: 'X', active: true, type: 'fixed', value: 500 });
  assert.equal(r.totalAmount, 0);
});
test('rejects min-order, inactive, unknown, out-of-stock, bad qty', () => {
  assert.throws(() => priceOrder([{ id: '02', quantity: 1 }], lookup, { code: 'X', active: true, type: 'fixed', value: 5, minOrderAmount: 300 }), OrderError);
  assert.throws(() => priceOrder([{ id: '02', quantity: 1 }], lookup, { code: 'X', active: false, type: 'fixed', value: 5 }), OrderError);
  assert.throws(() => priceOrder([{ id: '99', quantity: 1 }], lookup, null), OrderError);
  assert.throws(() => priceOrder([{ id: '03', quantity: 1 }], lookup, null), OrderError);
  assert.throws(() => priceOrder([{ id: '01', quantity: -1 }], lookup, null), OrderError);
  assert.throws(() => priceOrder([{ id: '01', quantity: 1.5 }], lookup, null), OrderError);
  assert.throws(() => priceOrder([], lookup, null), OrderError);
});

test('stock limit enforced when stockQuantity is present', () => {
  const l = (id) => ({ id, productName: 'Chair', price: 10, stockQuantity: 2 });
  assert.throws(() => priceOrder([{ id: 'a', quantity: 3 }], l, null), OrderError);
  assert.equal(priceOrder([{ id: 'a', quantity: 2 }], l, null).totalAmount, 20);
});

test('shipping: flat fee below threshold, free at/above, off when fee is 0', () => {
  const one = [{ id: '02', quantity: 1 }]; // subtotal 100
  const s = { shippingFee: 40, freeShippingThreshold: 500 };
  assert.equal(priceOrder(one, lookup, null, s).totalAmount, 140);
  assert.equal(priceOrder([{ id: '01', quantity: 2 }], lookup, null, s).shippingFee, 0); // 800 >= 500
  assert.equal(priceOrder(one, lookup, null, { freeShippingThreshold: 500 }).totalAmount, 100); // no fee configured
  // threshold is checked on the subtotal BEFORE the voucher
  const v = { code: 'X', active: true, type: 'fixed', value: 400 };
  assert.equal(priceOrder([{ id: '01', quantity: 2 }], lookup, v, s).totalAmount, 400);
});
test('paused delivery / maintenance reject orders', () => {
  assert.throws(() => priceOrder([{ id: '02', quantity: 1 }], lookup, null, { whiteGloveDelivery: 'paused' }), OrderError);
  assert.throws(() => priceOrder([{ id: '02', quantity: 1 }], lookup, null, { storeStatus: 'maintenance' }), OrderError);
});
