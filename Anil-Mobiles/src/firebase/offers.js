import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

const OFFERS_COL = 'offers';

/**
 * All offers, newest first — used by the admin table, which needs to show
 * upcoming/active/expired offers regardless of the `active` toggle.
 */
export async function fetchAllOffers() {
  const q = query(collection(db, OFFERS_COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Offers flagged `active` by the owner. The public Offers page still needs
 * to check start/expiry against the real current time (see
 * utils/offerStatus.js) — the `active` flag alone is not sufficient,
 * because an offer scheduled for the future or already past its expiry
 * must never be shown as currently running, even if the owner forgot to
 * flip the toggle.
 */
export async function fetchActiveFlaggedOffers() {
  const q = query(
    collection(db, OFFERS_COL),
    where("active", "==", true)
  );

  const snap = await getDocs(q);

  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => a.expiryDateTime.toMillis() - b.expiryDateTime.toMillis());
}

export async function fetchOffersForProduct(productId) {
  const q = query(collection(db, OFFERS_COL), where('productId', '==', productId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * @param {object} data - productId, title, offerPrice, description,
 *   startDateTime (JS Date), expiryDateTime (JS Date), active (boolean)
 */
export async function createOffer(data) {
  const ref = await addDoc(collection(db, OFFERS_COL), {
    ...data,
    startDateTime: Timestamp.fromDate(new Date(data.startDateTime)),
    expiryDateTime: Timestamp.fromDate(new Date(data.expiryDateTime)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateOffer(offerId, data) {
  const ref = doc(db, OFFERS_COL, offerId);
  const payload = { ...data, updatedAt: serverTimestamp() };
  if (data.startDateTime) payload.startDateTime = Timestamp.fromDate(new Date(data.startDateTime));
  if (data.expiryDateTime) payload.expiryDateTime = Timestamp.fromDate(new Date(data.expiryDateTime));
  await updateDoc(ref, payload);
}

export async function deleteOffer(offerId) {
  await deleteDoc(doc(db, OFFERS_COL, offerId));
}

/**
 * Called when a product is deleted, so the public Offers page never shows
 * a broken offer pointing at a product that no longer exists.
 */
export async function deleteOffersForProduct(productId) {
  const offers = await fetchOffersForProduct(productId);
  await Promise.all(offers.map((offer) => deleteOffer(offer.id)));
}

export function friendlyOfferError(action) {
  const messages = {
    save: 'Could not save the offer. Please try again.',
    update: 'Could not update the offer. Please try again.',
    delete: 'Could not delete the offer. Please try again.',
    load: 'Could not load offers right now. Please refresh the page.',
    invalidDates: 'The expiry date/time must be after the start date/time.',
  };
  return messages[action] || 'Something went wrong. Please try again.';
}