import {
  collection, deleteDoc, doc, getDoc, onSnapshot, serverTimestamp,
  setDoc, updateDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function subscribeCart(uid, callback) {
  return onSnapshot(collection(db, 'users', uid, 'cart'), (snap) => {
    callback(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
  });
}

export async function addToCart(uid, product, quantity = 1) {
  if (!product) throw new Error('Product is no longer available.');
  const availableStock = Number(product.stock || 0);
  if (availableStock <= 0) throw new Error(`${product.title || 'This product'} is out of stock.`);
  const ref = doc(db, 'users', uid, 'cart', product.id);
  const snap = await getDoc(ref);
  const currentQty = Number(snap.data()?.quantity || 0);
  if (currentQty >= availableStock) throw new Error(`Only ${availableStock} item(s) available in stock.`);
  const nextQty = Math.min(currentQty + quantity, availableStock);
  await setDoc(ref, {
    productId: product.id,
    title: product.title,
    thumbnail: product.thumbnail,
    pricePKR: product.pricePKR,
    quantity: nextQty,
    stock: availableStock,
    addedAt: serverTimestamp(),
  }, { merge: true });
}

export async function updateCartQuantity(uid, productId, quantity) {
  if (quantity <= 0) return removeFromCart(uid, productId);
  const productSnap = await getDoc(doc(db, 'products', productId));
  if (!productSnap.exists()) {
    await removeFromCart(uid, productId);
    throw new Error('This product is no longer available and was removed from your cart.');
  }
  const product = productSnap.data();
  const stock = Number(product.stock || 0);
  if (stock <= 0) {
    await removeFromCart(uid, productId);
    throw new Error(`${product.title || 'This product'} is out of stock and was removed from your cart.`);
  }
  if (quantity > stock) throw new Error(`Only ${stock} item(s) available in stock.`);
  return updateDoc(doc(db, 'users', uid, 'cart', productId), { quantity, stock });
}

export function removeFromCart(uid, productId) {
  return deleteDoc(doc(db, 'users', uid, 'cart', productId));
}

export async function syncCartStock(uid, item) {
  const productSnap = await getDoc(doc(db, 'products', item.productId));
  if (!productSnap.exists()) return removeFromCart(uid, item.productId);
  const stock = Number(productSnap.data().stock || 0);
  if (stock <= 0) return removeFromCart(uid, item.productId);
  if (item.quantity > stock) await updateDoc(doc(db, 'users', uid, 'cart', item.productId), { quantity: stock, stock });
  if (item.stock !== stock) await updateDoc(doc(db, 'users', uid, 'cart', item.productId), { stock });
}
