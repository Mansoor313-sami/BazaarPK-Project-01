import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export async function ensureUserDoc(user, extras = {}) {
  if (!user) return null;
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: extras.displayName || user.displayName || '',
      email: user.email || '',
      phone: extras.phone || '',
      photoURL: user.photoURL || '',
      role: 'customer',
      createdAt: serverTimestamp(),
      defaultAddress: extras.defaultAddress || null,
    });
  } else if (Object.keys(extras).length) {
    const { role: _role, ...safeExtras } = extras;
    await updateDoc(ref, safeExtras);
  }
  return getUserProfile(user.uid);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function updateUserProfile(uid, data) {
  const { role: _role, email: _email, createdAt: _createdAt, ...safeData } = data;
  await updateDoc(doc(db, 'users', uid), safeData);
}

export async function getCustomerCount() {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.filter((item) => item.data().role !== 'admin').length;
}
