import { useEffect, useMemo, useState } from 'react';
import { fetchAllProducts, friendlyProductError } from '../firebase/products';
import { CATEGORIES } from '../data/categories';
import ProductCard from '../components/ui/ProductCard';
import { CardSkeleton } from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';

const PAGE_SIZE = 24;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const load = () => {
    setStatus('loading');
    fetchAllProducts()
      .then((items) => {
        setProducts(items);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      const matchesSearch =
        !term ||
        p.name?.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, category]);

  const visibleProducts = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink-900">Our Products</h1>
        <p className="mt-2 text-ink-500">
          Browse our full catalogue. Prices shown are current shop prices — visit us to purchase.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or category..."
            aria-label="Search products"
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-ink-200 focus:border-brand-500 outline-none text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-ink-200 focus:border-brand-500 outline-none text-sm px-4 py-3 bg-white"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {status === 'loading' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}

      {status === 'error' && <ErrorState message={friendlyProductError('load')} onRetry={load} />}

      {status === 'ready' && filtered.length === 0 && (
        <EmptyState
          title="No products found"
          message="Try a different search term or category."
        />
      )}

      {status === 'ready' && filtered.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {visibleCount < filtered.length && (
            <div className="text-center mt-8">
              <button
                onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                className="rounded-lg border border-brand-600 text-brand-700 font-semibold px-6 py-2.5 hover:bg-brand-50 transition-colors"
              >
                Load more products
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}