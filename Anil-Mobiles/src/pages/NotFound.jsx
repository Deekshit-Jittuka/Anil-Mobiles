import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-5xl font-display font-extrabold text-brand-600">404</h1>
      <p className="mt-3 text-lg font-semibold text-ink-800">Page not found</p>
      <p className="mt-1 text-ink-500 max-w-sm">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 hover:bg-brand-700 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}