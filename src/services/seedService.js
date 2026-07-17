import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';
import { PKR_RATE } from '../utils/constants';

function roundToNearest50(value) {
  return Math.round(value / 50) * 50;
}

export async function seedDatabase() {
  const statusRef = doc(db, 'settings', 'seedStatus');
  const statusSnap = await getDoc(statusRef);
  const existingProducts = await getDocs(query(collection(db, 'products'), limit(1)));
  if (statusSnap.exists() && statusSnap.data().isSeeded) {
    if (existingProducts.empty) {
      await writeBatch(db).set(statusRef, { isSeeded: false, reseedReason: 'No product documents found' }, { merge: true }).commit();
    } else {
      return { skipped: true, count: statusSnap.data().productCount || 0 };
    }
  }
  const responses = await Promise.all([
    fetch('https://dummyjson.com/products?limit=100'),
    fetch('https://dummyjson.com/products?limit=100&skip=100'),
  ]);
  const payloads = await Promise.all(responses.map((res) => res.json()));
  const products = payloads.flatMap((payload) => payload.products || []).slice(0, 150);
  const featured = new Set(products.sort(() => Math.random() - 0.5).slice(0, 8).map((item) => item.id));
  const batch = writeBatch(db);
  products.forEach((item) => {
    const pricePKR = roundToNearest50(item.price * PKR_RATE);
    const discount = Number(item.discountPercentage || 0);
    batch.set(doc(collection(db, 'products')), {
      title: item.title,
      description: item.description,
      category: item.category,
      pricePKR,
      originalPricePKR: roundToNearest50(pricePKR / (1 - discount / 100 || 1)),
      discountPercentage: discount,
      thumbnail: item.thumbnail,
      images: item.images || [item.thumbnail],
      rating: item.rating || 0,
      stock: item.stock || 0,
      brand: item.brand || 'BazaarPK',
      sku: item.sku || `BPK-${item.id}`,
      tags: item.tags || [],
      reviews: item.reviews || [],
      isActive: true,
      createdAt: serverTimestamp(),
      soldCount: 0,
      isFeatured: featured.has(item.id),
    });
  });
  batch.set(statusRef, { isSeeded: true, seededAt: serverTimestamp(), productCount: products.length });
  await batch.commit();
  return { skipped: false, count: products.length };
}
