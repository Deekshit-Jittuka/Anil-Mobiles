import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES } from '../../data/categories';
import {
  createProduct,
  updateProduct,
  fetchProductById,
  friendlyProductError,
} from '../../firebase/products';
import { uploadProductImage, validateImageFile } from '../../firebase/storage';
import { validateProductForm, hasErrors } from '../../utils/validators';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/ui/Loader';

const EMPTY_FORM = {
  name: '',
  category: '',
  price: '',
  availability: 'Available',
  description: '',
  specifications: '',
  imageUrl: '',
};

export default function ProductForm() {
  const { productId } = useParams();
  const isEditing = Boolean(productId);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    fetchProductById(productId).then((product) => {
      if (product) {
        setForm({
          name: product.name || '',
          category: product.category || '',
          price: product.price ?? '',
          availability: product.availability || 'Available',
          description: product.description || '',
          specifications: product.specifications || '',
          imageUrl: product.imageUrl || '',
        });
        setImagePreview(product.imageUrl || '');
      }
      setLoading(false);
    });
  }, [productId, isEditing]);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = validateImageFile(file);
    if (validationError) {
      showToast(validationError, 'error');
      return;
    }
    setImagePreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const { url } = await uploadProductImage(file);
      setForm((f) => ({ ...f, imageUrl: url }));
      showToast('Image uploaded.');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
      setImagePreview(form.imageUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateProductForm(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      availability: form.availability,
      description: form.description.trim(),
      specifications: form.specifications.trim(),
      imageUrl: form.imageUrl,
    };

    try {
      if (isEditing) {
        await updateProduct(productId, payload);
        showToast('Product updated.');
      } else {
        await createProduct(payload);
        showToast('Product added.');
      }
      navigate('/admin/products');
    } catch {
      showToast(friendlyProductError(isEditing ? 'update' : 'save'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading product..." />;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-ink-900">{isEditing ? 'Edit Product' : 'Add Product'}</h1>
      <p className="mt-1 text-ink-500 text-sm">
        {isEditing ? 'Update this product. Changes go live immediately.' : 'This product becomes visible on the public website as soon as you save.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div>
          <label className="block text-sm font-semibold text-ink-700 mb-1.5">Product Image</label>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-lg bg-ink-50 border border-ink-200 overflow-hidden flex items-center justify-center">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-ink-300 text-xs">No image</span>
              )}
            </div>
            <div>
              <label className="inline-flex cursor-pointer rounded-lg border border-ink-200 px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-50">
                {uploading ? 'Uploading...' : imagePreview ? 'Replace Image' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handleImageChange}
                  disabled={uploading}
                />
              </label>
              {errors.imageUrl && <p className="mt-1.5 text-xs text-red-600">{errors.imageUrl}</p>}
            </div>
          </div>
        </div>

        <Field label="Product Name" error={errors.name}>
          <input
            value={form.name}
            onChange={handleChange('name')}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            placeholder="e.g. Samsung Galaxy S25"
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Category" error={errors.category}>
            <select
              value={form.category}
              onChange={handleChange('category')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm bg-white"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Normal Price (₹)" error={errors.price}>
            <input
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={handleChange('price')}
              className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
              placeholder="e.g. 74999"
            />
          </Field>
        </div>

        <Field label="Availability" error={errors.availability}>
          <select
            value={form.availability}
            onChange={handleChange('availability')}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm bg-white"
          >
            <option>Available</option>
            <option>Out of Stock</option>
            <option>Coming Soon</option>
          </select>
        </Field>

        <Field label="Description">
          <textarea
            value={form.description}
            onChange={handleChange('description')}
            rows={3}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm"
            placeholder="Short description shown on the product page."
          />
        </Field>

        <Field label="Specifications (one per line)">
          <textarea
            value={form.specifications}
            onChange={handleChange('specifications')}
            rows={4}
            className="w-full rounded-lg border border-ink-200 focus:border-brand-500 outline-none px-4 py-2.5 text-sm font-mono"
            placeholder={'RAM: 8GB\nStorage: 128GB\nDisplay: 6.5" AMOLED'}
          />
        </Field>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 text-sm hover:bg-brand-700 disabled:opacity-60 transition-colors"
          >
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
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