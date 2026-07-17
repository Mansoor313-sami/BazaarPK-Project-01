import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export function subscribeWishlist(uid, callback) {
  return onSnapshot(collection(db, 'users', uid, 'wishlist'), (snap) => {
    callback(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
  });
}

export function addWishlist(uid, product) {
  return setDoc(doc(db, 'users', uid, 'wishlist', product.id), {
    productId: product.id,
    title: product.title,
    brand: product.brand || '',
    category: product.category || '',
    thumbnail: product.thumbnail,
    pricePKR: product.pricePKR,
    stock: Number(product.stock || 0),
    addedAt: serverTimestamp(),
  });
}

export function removeWishlist(uid, productId) {
  return deleteDoc(doc(db, 'users', uid, 'wishlist', productId));
}
