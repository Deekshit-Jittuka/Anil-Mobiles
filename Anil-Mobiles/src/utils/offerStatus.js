/**
 * Determines whether an offer is upcoming, active or expired, using the
 * real current time (Date.now()) — never a value cached in localStorage
 * or computed once at page load. Call this at render/check time.
 */
export function getOfferStatus(offer, now = new Date()) {
  const start = toDate(offer.startDateTime);
  const expiry = toDate(offer.expiryDateTime);
  const nowTime = now.getTime();

  if (start && nowTime < start.getTime()) return 'upcoming';
  if (expiry && nowTime > expiry.getTime()) return 'expired';
  return 'active';
}

/**
 * An offer only appears on the public Offers page when the owner has
 * flagged it active AND the real clock says it is currently running.
 */
export function isOfferPubliclyVisible(offer, now = new Date()) {
  return offer.active === true && getOfferStatus(offer, now) === 'active';
}

export function toDate(value) {
  if (!value) return null;
  // Firestore Timestamp
  if (typeof value.toDate === 'function') return value.toDate();
  return new Date(value);
}

export function formatCountdown(expiryDateTime, now = new Date()) {
  const expiry = toDate(expiryDateTime);
  if (!expiry) return '';
  const diffMs = expiry.getTime() - now.getTime();
  if (diffMs <= 0) return 'Expired';

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}