import {
  collection, doc, getDoc, getDocs, increment, query, runTransaction,
  serverTimestamp, updateDoc, where
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/constants';
import { generateOrderNumber } from '../utils/generateOrderNumber';
import { getShippingSettings } from './settingsService';

export function totalsFor(items, shipping = SHIPPING_FEE, threshold = FREE_SHIPPING_THRESHOLD) {
  const subtotal = items.reduce((sum, item) => sum + item.pricePKR * item.quantity, 0);
  const shippingFee = subtotal >= threshold || subtotal === 0 ? 0 : shipping;
  return { subtotal, shippingFee, total: subtotal + shippingFee, threshold };
}

export async function placeOrder({ user, profile, items, shippingAddress, saveDefaultAddress, paymentMethod = 'COD', paymentDetails = null }) {
  const orderRef = doc(collection(db, 'orders'));
  const orderNumber = generateOrderNumber();
  const shippingSettings = await getShippingSettings();
  const isMockPaid = paymentMethod === 'MOCK_CARD';
  if (!items.length) throw new Error('Your cart is empty.');
  await runTransaction(db, async (transaction) => {
    const productSnaps = await Promise.all(items.map((item) => transaction.get(doc(db, 'products', item.productId))));
    productSnaps.forEach((snap, index) => {
      if (!snap.exists()) throw new Error(`${items[index].title} is no longer available.`);
      const stock = Number(snap.data().stock || 0);
      if (stock <= 0) throw new Error(`${items[index].title} is out of stock.`);
      if (stock < items[index].quantity) throw new Error(`${items[index].title} does not have enough stock.`);
    });
    const totals = totalsFor(items, shippingSettings.fee, shippingSettings.threshold);
    transaction.set(orderRef, {
      orderNumber,
      userId: user.uid,
      userName: profile?.displayName || user.displayName || '',
      userEmail: user.email,
      items: items.map((item) => ({ ...item, subtotal: item.pricePKR * item.quantity })),
      ...totals,
      paymentMethod,
      paymentLabel: isMockPaid ? 'Mock Card Payment' : 'Cash on Delivery',
      paymentStatus: isMockPaid ? 'paid' : 'pending',
      paymentDetails: paymentDetails || null,
      orderStatus: 'pending',
      shippingAddress,
      statusHistory: [{ status: 'pending', timestamp: new Date(), note: 'Order placed' }],
      createdAt: serverTimestamp(),
      deliveredAt: null,
    });
    items.forEach((item) => {
      transaction.update(doc(db, 'products', item.productId), {
        stock: increment(-item.quantity),
        soldCount: increment(item.quantity),
      });
      transaction.delete(doc(db, 'users', user.uid, 'cart', item.productId));
    });
    if (saveDefaultAddress) transaction.update(doc(db, 'users', user.uid), { defaultAddress: shippingAddress });
  });
  return orderRef.id;
}

export async function getUserOrders(uid) {
  const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', uid)));
  return sortOrders(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getAllOrders(status) {
  const constraints = status && status !== 'all' ? [where('orderStatus', '==', status)] : [];
  const snap = await getDocs(query(collection(db, 'orders'), ...constraints));
  return sortOrders(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
}

export async function getOrder(id) {
  const snap = await getDoc(doc(db, 'orders', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function cancelOrder(order, options = {}) {
  await runTransaction(db, async (transaction) => {
    const ref = doc(db, 'orders', order.id);
    const snap = await transaction.get(ref);
    if (!snap.exists()) throw new Error('Order not found.');
    if (snap.data().orderStatus === 'delivered') throw new Error('Delivered orders cannot be cancelled.');
    if (!options.allowAnyStatus && snap.data().orderStatus !== 'pending') throw new Error('Only pending orders can be cancelled.');
    if (snap.data().orderStatus === 'cancelled') throw new Error('Order is already cancelled.');
    order.items.forEach((item) => {
      transaction.update(doc(db, 'products', item.productId), {
        stock: increment(item.quantity),
        soldCount: increment(-item.quantity),
      });
    });
    transaction.update(ref, {
      orderStatus: 'cancelled',
      statusHistory: [...(snap.data().statusHistory || []), { status: 'cancelled', timestamp: new Date(), note: 'Order cancelled' }],
    });
  });
}

export async function updateOrderStatus(order, status) {
  if (order.orderStatus === 'delivered' && status !== 'delivered') throw new Error('Delivered orders cannot be changed.');
  if (order.orderStatus === 'cancelled' && status !== 'cancelled') throw new Error('Cancelled orders cannot be changed.');
  const payload = {
    orderStatus: status,
    statusHistory: [...(order.statusHistory || []), { status, timestamp: new Date(), note: `Marked ${status}` }],
  };
  if (status === 'shipped') {
    payload.trackingId = isLegacyTrackingId(order.trackingId) ? generateTrackingId() : order.trackingId;
    payload.courierName = order.courierName || 'BazaarPK Express';
    payload.statusHistory = [...(order.statusHistory || []), { status, timestamp: new Date(), note: `Shipped via BazaarPK Express - Tracking ID ${payload.trackingId}` }];
  }
  if (status === 'delivered') {
    payload.paymentStatus = 'paid';
    payload.deliveredAt = serverTimestamp();
  }
  if (status === 'cancelled') return cancelOrder(order, { allowAnyStatus: true });
  return updateDoc(doc(db, 'orders', order.id), payload);
}

function sortOrders(orders) {
  return [...orders].sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

function generateTrackingId() {
  const number = Math.floor(1000000 + Math.random() * 9000000);
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return `PK-${number}${letter}`;
}

function isLegacyTrackingId(trackingId) {
  return !trackingId || !/^PK-[0-9]{7}[A-Z]$/.test(trackingId);
}
