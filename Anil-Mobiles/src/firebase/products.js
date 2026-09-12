import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

const PRODUCTS_COL = 'products';
const PAGE_SIZE = 24;

/**
 * Fetch one page of products, newest first. Pass `cursor` (the last
 * document snapshot from the previous page) to load the next page. This
 * keeps a large catalogue from being loaded into memory all at once.
 */
export async function fetchProductsPage({ cursor = null, category = null } = {}) {
  const constraints = [orderBy('createdAt', 'desc'), limit(PAGE_SIZE)];
  if (category && category !== 'All') {
    constraints.unshift(where('category', '==', category));
  }
  if (cursor) constraints.push(startAfter(cursor));

  const q = query(collection(db, PRODUCTS_COL), ...constraints);
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const nextCursor = snap.docs.length === PAGE_SIZE ? snap.docs[snap.docs.length - 1] : null;
  return { items, nextCursor };
}

/**
 * Fetch every product. Used by the admin dashboard (for search/stat
 * calculations) and by the public search box, which needs to match across
 * the whole catalogue rather than just the current page. Firestore does
 * not support full-text search natively, so matching is done client-side
 * against name/category — perfectly adequate for a single shop's
 * catalogue size.
 */
export async function fetchAllProducts() {
  const q = query(collection(db, PRODUCTS_COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchProductById(productId) {
  const ref = doc(db, PRODUCTS_COL, productId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function fetchFeaturedProducts(count = 4) {
  const q = query(collection(db, PRODUCTS_COL), orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * @param {object} data - name, category, price, description, availability,
 *   specifications (string, one spec per line), imageUrl, imagePublicId
 */
export async function createProduct(data) {
  const ref = await addDoc(collection(db, PRODUCTS_COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProduct(productId, data) {
  const ref = doc(db, PRODUCTS_COL, productId);
  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(productId) {
  const ref = doc(db, PRODUCTS_COL, productId);
  await deleteDoc(ref);
}

export function friendlyProductError(action) {
  const messages = {
    save: 'Could not save the product. Please check your connection and try again.',
    update: 'Could not update the product. Please try again.',
    delete: 'Could not delete the product. Please try again.',
    load: 'Could not load products right now. Please refresh the page.',
    missing: 'This product is no longer available.',
  };
  return messages[action] || 'Something went wrong. Please try again.';
}