import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit,
  query, serverTimestamp, updateDoc, where
} from 'firebase/firestore';
import { db } from '../config/firebase';

const productsCol = collection(db, 'products');

export async function getProducts(filters = {}) {
  const constraints = filters.includeInactive
    ? [limit(300)]
    : [where('isActive', '==', true), limit(300)];
  const snap = await getDocs(query(productsCol, ...constraints));
  let items = snap.docs.map((item) => ({ id: item.id, ...item.data() }));
  if (filters.category) items = items.filter((item) => item.category === filters.category);
  if (filters.inStock) items = items.filter((item) => Number(item.stock || 0) > 0);
  if (filters.featured) items = items.filter((item) => item.isFeatured === true);
  if (filters.search) {
    const needle = filters.search.toLowerCase();
    items = items.filter((item) => [item.title, item.brand, ...(item.tags || [])].join(' ').toLowerCase().includes(needle));
  }
  if (filters.minPrice) items = items.filter((item) => item.pricePKR >= Number(filters.minPrice));
  if (filters.maxPrice) items = items.filter((item) => item.pricePKR <= Number(filters.maxPrice));
  if (filters.rating) items = items.filter((item) => Number(item.rating || 0) >= Number(filters.rating));
  return sortProducts(items, filters.sort).slice(0, filters.limit || items.length);
}

function sortProducts(items, sort = 'newest') {
  const getCreated = (item) => item.createdAt?.toMillis?.() || 0;
  const sorted = [...items];
  const sorters = {
    priceAsc: (a, b) => (a.pricePKR || 0) - (b.pricePKR || 0),
    priceDesc: (a, b) => (b.pricePKR || 0) - (a.pricePKR || 0),
    best: (a, b) => (b.soldCount || 0) - (a.soldCount || 0),
    rated: (a, b) => (b.rating || 0) - (a.rating || 0),
    newest: (a, b) => getCreated(b) - getCreated(a),
  };
  return sorted.sort(sorters[sort] || sorters.newest);
}

export async function getProduct(id) {
  const snap = await getDoc(doc(db, 'products', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getCategories() {
  const items = await getProducts({ limit: 200 });
  return [...new Set(items.map((item) => item.category).filter(Boolean))].sort();
}

export async function saveProduct(id, data) {
  const payload = {
    ...data,
    pricePKR: Number(data.pricePKR),
    originalPricePKR: Number(data.originalPricePKR || data.pricePKR),
    discountPercentage: Number(data.discountPercentage || 0),
    stock: Number(data.stock || 0),
    rating: Number(data.rating || 0),
    soldCount: Number(data.soldCount || 0),
    tags: Array.isArray(data.tags) ? data.tags : String(data.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
    images: Array.isArray(data.images) ? data.images : String(data.images || '').split('\n').map((url) => url.trim()).filter(Boolean),
    updatedAt: serverTimestamp(),
  };
  if (id) return updateDoc(doc(db, 'products', id), payload);
  return addDoc(productsCol, { ...payload, createdAt: serverTimestamp(), reviews: [] });
}

export function updateProduct(id, data) {
  return updateDoc(doc(db, 'products', id), data);
}

export function deleteProduct(id) {
  return deleteDoc(doc(db, 'products', id));
}
