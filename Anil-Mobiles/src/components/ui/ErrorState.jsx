export default function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-16 px-6" role="alert">
      <div className="mx-auto w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 9v4m0 4h.01M10.29 3.86l-8.18 14.18A1.5 1.5 0 003.43 20h17.14a1.5 1.5 0 001.32-2.36L13.71 3.86a1.5 1.5 0 00-2.42 0z"
            stroke="#DC2626"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-ink-800">Something went wrong</h3>
      <p className="mt-1 text-ink-500 max-w-md mx-auto">
        {message || 'Please check your connection and try again.'}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold hover:bg-brand-700 transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}