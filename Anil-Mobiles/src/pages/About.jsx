import { Link } from 'react-router-dom';
import { useShopSettings } from '../hooks/useShopSettings';

export default function About() {
  const { settings } = useShopSettings();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-ink-900">About {settings.shopName}</h1>
      <p className="mt-4 text-ink-600 leading-relaxed">{settings.aboutText}</p>

      <div className="mt-10 grid sm:grid-cols-3 gap-4">
        <div className="rounded-xl2 border border-ink-100 p-5">
          <h3 className="font-semibold text-ink-800">Browse Online</h3>
          <p className="mt-1.5 text-sm text-ink-500">
            See our products, current prices and specifications from anywhere.
          </p>
        </div>
        <div className="rounded-xl2 border border-ink-100 p-5">
          <h3 className="font-semibold text-ink-800">Check Offers</h3>
          <p className="mt-1.5 text-sm text-ink-500">
            We regularly update time-limited offers on selected products.
          </p>
        </div>
        <div className="rounded-xl2 border border-ink-100 p-5">
          <h3 className="font-semibold text-ink-800">Visit &amp; Purchase</h3>
          <p className="mt-1.5 text-sm text-ink-500">
            Come to our store to inspect the product and complete your purchase in person.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-xl2 bg-brand-50 border border-brand-100 p-6 text-center">
        <p className="text-brand-800 font-semibold">
          This is an online catalogue — all purchases happen at our physical shop.
        </p>
        <Link
          to="/contact"
          className="mt-4 inline-flex rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 hover:bg-brand-700 transition-colors"
        >
          Visit Our Shop
        </Link>
      </div>
    </div>
  );
}