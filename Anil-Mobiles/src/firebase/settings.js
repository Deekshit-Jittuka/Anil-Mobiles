import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './config';

const SETTINGS_DOC = doc(db, 'settings', 'shop');

export const DEFAULT_SHOP_SETTINGS = {
  shopName: 'YOUR SHOP NAME',
  address: 'Your shop address, City, State, PIN code',
  phone: '+91 00000 00000',
  openingHours: 'Mon–Sat: 10:00 AM – 8:30 PM | Sun: 11:00 AM – 6:00 PM',
  mapUrl: '',
  aboutText:
    'We are a physical mobile & electronics store. Browse our catalogue online, check current prices and offers, then visit us in person to inspect and purchase.',
};

export async function fetchShopSettings() {
  const snap = await getDoc(SETTINGS_DOC);
  if (!snap.exists()) return DEFAULT_SHOP_SETTINGS;
  return { ...DEFAULT_SHOP_SETTINGS, ...snap.data() };
}

export async function saveShopSettings(data) {
  await setDoc(
    SETTINGS_DOC,
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}