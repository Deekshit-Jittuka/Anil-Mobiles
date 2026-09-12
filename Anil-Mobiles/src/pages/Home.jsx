import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchFeaturedProducts, fetchProductById } from '../firebase/products';
import { fetchActiveFlaggedOffers } from '../firebase/offers';
import { isOfferPubliclyVisible } from '../utils/offerStatus';
import ProductCard from '../components/ui/ProductCard';
import OfferCard from '../components/ui/OfferCard';
import { CardSkeleton } from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import { useShopSettings } from '../hooks/useShopSettings';

const WHY_VISIT = [
  {
    title: 'Latest Products',
    desc: 'New mobiles, laptops and electronics added to our catalogue regularly.',
  },
  {
    title: 'Competitive Prices',
    desc: 'Check our normal shop prices online before you visit.',
  },
  {
    title: 'Special Offers',
    desc: 'Time-limited offers on selected products, updated by our team.',
  },
  {
    title: 'Trusted Service',
    desc: 'A physical store you can visit, inspect products and ask questions in person.',
  },
  {
    title: 'Easy Browsing',
    desc: 'Search and filter our full catalogue from your phone or computer.',
  },
];

export default function Home() {
  const { settings } = useShopSettings();
  const [featured, setFeatured] = useState([]);
  const [offerCards, setOfferCards] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts(4)
      .then(setFeatured)
      .finally(() => setLoadingFeatured(false));
  }, []);

  useEffect(() => {
    fetchActiveFlaggedOffers()
      .then(async (offers) => {
        const visible = offers.filter((o) => isOfferPubliclyVisible(o)).slice(0, 3);
        const withProducts = await Promise.all(
          visible.map(async (offer) => ({
            offer,
            product: await fetchProductById(offer.productId),
          }))
        );
        setOfferCards(withProducts.filter((item) => item.product));
      })
      .finally(() => setLoadingOffers(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid sm:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-ink-900 leading-tight">
              Your Trusted Mobile &amp; Electronics Store
            </h1>
            <p className="mt-5 text-ink-500 text-base sm:text-lg max-w-lg">
              Explore our latest mobiles and electronic products, check prices and discover our
              current offers. Visit our store to purchase.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-3 hover:bg-brand-700 transition-colors"
              >
                Explore Products
              </Link>
              <Link
                to="/offers"
                className="rounded-lg border border-brand-600 text-brand-700 font-semibold px-6 py-3 hover:bg-brand-50 transition-colors"
              >
                View Offers
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-xl2 bg-brand-600/5 border border-brand-100 flex items-center justify-center">
              <svg width="55%" height="55%" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="7" y="2" width="10" height="20" rx="2" stroke="#0F4C81" strokeWidth="1.2" />
                <circle cx="12" cy="18.3" r="0.9" fill="#0F4C81" />
                <rect x="3.2" y="9" width="4.5" height="7" rx="1" stroke="#1F8F5F" strokeWidth="1.2" />
                <rect x="16.3" y="6" width="5.2" height="10" rx="1" stroke="#1F8F5F" strokeWidth="1.2" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-bold text-ink-900">Featured Products</h2>
          <Link to="/products" className="text-brand-700 font-semibold text-sm hover:underline">
            View all
          </Link>
        </div>
        {loadingFeatured ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : featured.length === 0 ? (
          <EmptyState
            title="No products yet"
            message="The owner hasn't added any products yet. Please check back soon."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      {/* Current offers */}
      <section className="bg-leaf-50/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl font-bold text-ink-900">Current Offers</h2>
            <Link to="/offers" className="text-brand-700 font-semibold text-sm hover:underline">
              View all
            </Link>
          </div>
          {loadingOffers ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : offerCards.length === 0 ? (
            <EmptyState
              title="No active offers right now"
              message="Check back soon, or browse our full product catalogue below."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {offerCards.map(({ offer, product }) => (
                <OfferCard key={offer.id} offer={offer} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why visit us */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-2xl font-bold text-ink-900 mb-2">Why Visit Us?</h2>
        <p className="text-ink-500 max-w-xl mb-8">
          {settings.shopName} is a physical store — you're always welcome to browse our full
          range and purchase in person.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {WHY_VISIT.map((item) => (
            <div key={item.title} className="rounded-xl2 border border-ink-100 p-5 bg-white">
              <h3 className="font-semibold text-ink-800">{item.title}</h3>
              <p className="mt-1.5 text-sm text-ink-500">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-xl2 bg-brand-700 text-white px-6 py-8 sm:px-10 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display font-bold text-xl">Ready to see it in person?</h3>
            <p className="mt-1 text-brand-100 text-sm">
              Browse online, then visit our shop to inspect and purchase your chosen product.
            </p>
          </div>
          <Link
            to="/contact"
            className="rounded-lg bg-white text-brand-700 font-semibold px-6 py-3 whitespace-nowrap hover:bg-brand-50 transition-colors"
          >
            Get Directions
          </Link>
        </div>
      </section>
    </div>
  );
}