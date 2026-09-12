import { useEffect, useState } from 'react';

const SHOP_NAME = 'YOUR SHOP NAME';
const DISPLAY_MS = 2000;

export default function SplashScreen({ onFinish }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = setTimeout(() => setLeaving(true), DISPLAY_MS);
    const finishTimer = setTimeout(() => onFinish(), DISPLAY_MS + 400);
    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-brand-700 ${
        leaving ? 'animate-splashOut' : ''
      }`}
      role="status"
      aria-label={`Loading ${SHOP_NAME}`}
    >
      <div className="text-center animate-splashIn">
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="6" y="2" width="12" height="20" rx="2.5" stroke="white" strokeWidth="1.6" />
            <line x1="6" y1="17.5" x2="18" y2="17.5" stroke="white" strokeWidth="1.6" />
          </svg>
        </div>
        <h1 className="text-white font-display font-bold text-2xl sm:text-3xl tracking-tight">
          {SHOP_NAME}
        </h1>
        <p className="mt-2 text-brand-100 text-sm">Mobiles &amp; Electronics</p>
      </div>
    </div>
  );
}