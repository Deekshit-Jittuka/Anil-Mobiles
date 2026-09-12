import { useEffect, useState } from 'react';
import { fetchShopSettings, saveShopSettings, DEFAULT_SHOP_SETTINGS } from '../../firebase/settings';
import { validateSettingsForm, hasErrors } from '../../utils/validators';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/ui/Loader';

export default function ShopSettingsAdmin() {
  const [form, setForm] = useState(DEFAULT_SHOP_SETTINGS);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchShopSettings()
      .then(setForm)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateSettingsForm(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSaving(true);
    try {
      await saveShopSettings(form);
      showToast('Shop settings saved.');
    } catch {
      showToast('Could not save shop settings. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading shop settings..." />;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-ink-900">Shop Settings</h1>
      <p className="mt-1 text-ink-500 text-sm">
        This information appears on the Home, About, Contact pages and site footer.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <Field label="Shop Name" error={errors.shopName}>
          <input
            value={form.shopName}
            onChange={handleChange('shopName')}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <Field label="Address" error={errors.address}>
          <textarea
            value={form.address}
            onChange={handleChange('address')}
            rows={2}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Phone Number" error={errors.phone}>
            <input
              value={form.phone}
              onChange={handleChange('phone')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            />
          </Field>
          <Field label="Opening Hours">
            <input
              value={form.openingHours}
              onChange={handleChange('openingHours')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            />
          </Field>
        </div>

        <Field label="Google Maps Embed URL">
          <input
            value={form.mapUrl}
            onChange={handleChange('mapUrl')}
            placeholder="https://www.google.com/maps/embed?..."
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
          <p className="mt-1.5 text-xs text-ink-400">
            In Google Maps: Share → Embed a map → copy the src URL from the iframe code.
          </p>
        </Field>

        <Field label="About Text">
          <textarea
            value={form.aboutText}
            onChange={handleChange('aboutText')}
            rows={4}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink-700 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}