import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchAllProducts } from '../../firebase/products';
import {
  createOffer,
  updateOffer,
  fetchAllOffers,
  friendlyOfferError,
} from '../../firebase/offers';
import { validateOfferForm, hasErrors } from '../../utils/validators';
import { toDateTimeLocalValue } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/ui/Loader';

const EMPTY_FORM = {
  productId: '',
  title: '',
  offerPrice: '',
  description: '',
  startDateTime: toDateTimeLocalValue(new Date()),
  expiryDateTime: '',
  active: true,
};

export default function OfferForm() {
  const { offerId } = useParams();
  const isEditing = Boolean(offerId);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const productList = await fetchAllProducts();
      setProducts(productList);

      if (isEditing) {
        const offers = await fetchAllOffers();
        const offer = offers.find((o) => o.id === offerId);
        if (offer) {
          setForm({
            productId: offer.productId,
            title: offer.title,
            offerPrice: offer.offerPrice,
            description: offer.description || '',
            startDateTime: toDateTimeLocalValue(offer.startDateTime),
            expiryDateTime: toDateTimeLocalValue(offer.expiryDateTime),
            active: offer.active,
          });
        }
      }
      setLoading(false);
    }
    load();
  }, [offerId, isEditing]);

  const handleChange = (field) => (e) => {
    const value = field === 'active' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateOfferForm(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSaving(true);
    const payload = {
      productId: form.productId,
      title: form.title.trim(),
      offerPrice: Number(form.offerPrice),
      description: form.description.trim(),
      startDateTime: form.startDateTime,
      expiryDateTime: form.expiryDateTime,
      active: form.active,
    };

    try {
      if (isEditing) {
        await updateOffer(offerId, payload);
        showToast('Offer updated.');
      } else {
        await createOffer(payload);
        showToast('Offer created.');
      }
      navigate('/admin/offers');
    } catch {
      showToast(friendlyOfferError(isEditing ? 'update' : 'save'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading offer..." />;

  if (products.length === 0) {
    return (
      <div className="max-w-lg">
        <h1 className="text-2xl font-bold text-ink-900">Create Offer</h1>
        <p className="mt-4 text-ink-500">
          You need at least one product before you can create an offer. Add a product first.
        </p>
        <button
          onClick={() => navigate('/admin/products/new')}
          className="mt-4 rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 text-sm hover:bg-brand-700"
        >
          Add Product
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-ink-900">{isEditing ? 'Edit Offer' : 'Create Offer'}</h1>
      <p className="mt-1 text-ink-500 text-sm">
        Offers reference an existing product — the product itself is never duplicated.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <Field label="Product" error={errors.productId}>
          <select
            value={form.productId}
            onChange={handleChange('productId')}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm bg-white"
          >
            <option value="">Select a product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Offer Title" error={errors.title}>
          <input
            value={form.title}
            onChange={handleChange('title')}
            placeholder="e.g. Festival Offer"
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <Field label="Offer Price (₹)" error={errors.offerPrice}>
          <input
            type="number"
            min="0"
            step="1"
            value={form.offerPrice}
            onChange={handleChange('offerPrice')}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <Field label="Offer Description">
          <textarea
            value={form.description}
            onChange={handleChange('description')}
            rows={2}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Start Date &amp; Time" error={errors.startDateTime}>
            <input
              type="datetime-local"
              value={form.startDateTime}
              onChange={handleChange('startDateTime')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            />
          </Field>
          <Field label="Expiry Date &amp; Time" error={errors.expiryDateTime}>
            <input
              type="datetime-local"
              value={form.expiryDateTime}
              onChange={handleChange('expiryDateTime')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            />
          </Field>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-semibold text-ink-700">
          <input
            type="checkbox"
            checked={form.active}
            onChange={handleChange('active')}
            className="w-4 h-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
          />
          Active (eligible to show on the public Offers page)
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors"
          >
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Offer'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/offers')}
            className="rounded-lg border border-ink-200 text-ink-600 font-semibold px-6 py-2.5 text-sm hover:bg-ink-50"
          >
            Cancel
          </button>
        </div>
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