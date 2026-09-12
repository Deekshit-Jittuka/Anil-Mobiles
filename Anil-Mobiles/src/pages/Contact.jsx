import { useShopSettings } from '../hooks/useShopSettings';
import Loader from '../components/ui/Loader';

export default function Contact() {
  const { settings, loading } = useShopSettings();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader label="Loading shop details..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold text-ink-900">Visit Our Shop</h1>
      <p className="mt-3 text-ink-500 max-w-xl">
        Visit our physical shop to inspect and purchase products. We look forward to seeing you.
      </p>

      <div className="mt-10 grid sm:grid-cols-2 gap-8">
        <div className="space-y-6">
          <InfoRow label="Shop Name" value={settings.shopName} />
          <InfoRow label="Address" value={settings.address} />
          <InfoRow label="Phone" value={settings.phone} isPhone />
          <InfoRow label="Opening Hours" value={settings.openingHours} />
        </div>

        <div className="rounded-xl2 overflow-hidden border border-ink-100 bg-ink-50 min-h-[260px]">
          {settings.mapUrl ? (
            <iframe
              title="Shop location map"
              src={settings.mapUrl}
              className="w-full h-full min-h-[260px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] flex items-center justify-center text-ink-400 text-sm p-6 text-center">
              Map link not added yet. The owner can add a Google Maps embed link from the Admin
              Dashboard → Shop Settings.
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 rounded-xl2 bg-brand-50 border border-brand-100 p-6 text-center">
        <p className="text-brand-800 font-semibold">
          All purchases are completed in-store. We do not process online orders or payments.
        </p>
      </div>
    </div>
  );
}

function InfoRow({ label, value, isPhone }) {
  return (
    <div>
      <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">{label}</p>
      {isPhone ? (
        <a href={`tel:${value?.replace(/\s+/g, '')}`} className="mt-1 block text-ink-800 font-medium hover:text-brand-700">
          {value}
        </a>
      ) : (
        <p className="mt-1 text-ink-800 font-medium">{value}</p>
      )}
    </div>
  );
}