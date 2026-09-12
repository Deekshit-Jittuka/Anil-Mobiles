import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format';
import StatusBadge from './StatusBadge';

export default function ProductCard({ product }) {
  return (
    <article className="group rounded-xl2 border border-ink-100 bg-white overflow-hidden shadow-card hover:shadow-pop hover:-translate-y-0.5 transition-all duration-200">
      <Link to={`/products/${product.id}`} className="block">
        <div className="aspect-[4/3] bg-ink-50 overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </div>
      </Link>
      <div className="p-4">
        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
          {product.category}
        </p>
        <Link to={`/products/${product.id}`}>
          <h3 className="mt-1 font-display font-semibold text-ink-800 leading-snug line-clamp-2 hover:text-brand-700">
            {product.name}
          </h3>
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-ink-900">{formatPrice(product.price)}</span>
          <StatusBadge status={product.availability} />
        </div>
        <Link
          to={`/products/${product.id}`}
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-brand-600 text-brand-700 font-semibold text-sm py-2 hover:bg-brand-50 transition-colors"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}