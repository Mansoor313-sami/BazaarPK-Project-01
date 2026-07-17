import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../utils/constants';

export async function getShippingSettings() {
  const snap = await getDoc(doc(db, 'settings', 'shipping'));
  if (!snap.exists()) return { fee: SHIPPING_FEE, threshold: FREE_SHIPPING_THRESHOLD };
  return {
    fee: Number(snap.data().fee ?? SHIPPING_FEE),
    threshold: Number(snap.data().threshold ?? FREE_SHIPPING_THRESHOLD),
  };
}

export function saveShippingSettings(settings) {
  return setDoc(doc(db, 'settings', 'shipping'), {
    fee: Number(settings.fee),
    threshold: Number(settings.threshold),
  }, { merge: true });
}
