import { Link } from 'react-router-dom';
import { formatPrice, formatDate } from '../../utils/format';
import { formatCountdown } from '../../utils/offerStatus';

export default function OfferCard({ offer, product, now }) {
  if (!product) return null;

  return (
    <article className="rounded-xl2 border border-leaf-200 bg-white overflow-hidden shadow-card hover:shadow-pop transition-shadow">
      <div className="relative aspect-[16/10] bg-ink-50 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 rounded-full bg-leaf-600 text-white text-xs font-bold px-3 py-1 shadow">
          {offer.title}
        </span>
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
          {product.category}
        </p>
        <h3 className="mt-1 font-display font-semibold text-ink-800 leading-snug">
          {product.name}
        </h3>
        {offer.description && (
          <p className="mt-1 text-sm text-ink-500 line-clamp-2">{offer.description}</p>
        )}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-leaf-700">{formatPrice(offer.offerPrice)}</span>
          <span className="text-sm text-ink-400 line-through">{formatPrice(product.price)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-ink-500">
          <span>Ends {formatDate(offer.expiryDateTime)}</span>
          <span className="font-semibold text-brand-700">{formatCountdown(offer.expiryDateTime, now)}</span>
        </div>
        <Link
          to={`/products/${product.id}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-600 text-white font-semibold text-sm py-2 hover:bg-brand-700 transition-colors"
        >
          View Product
        </Link>
      </div>
    </article>
  );
}