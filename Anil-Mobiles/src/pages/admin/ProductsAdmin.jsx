import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllProducts, deleteProduct, friendlyProductError } from '../../firebase/products';
import { deleteOffersForProduct } from '../../firebase/offers';
import { formatPrice } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../context/ToastContext';

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const load = () => {
    setStatus('loading');
    fetchAllProducts()
      .then((items) => {
        setProducts(items);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(load, []);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      // Remove any offers pointing at this product first, so the public
      // Offers page never shows a broken reference.
      await deleteOffersForProduct(pendingDelete.id);
      await deleteProduct(pendingDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== pendingDelete.id));
      showToast('Product deleted.');
    } catch {
      showToast(friendlyProductError('delete'), 'error');
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Products</h1>
          <p className="mt-1 text-ink-500 text-sm">Manage everything shown on the public Products page.</p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2.5 text-sm hover:bg-brand-700 transition-colors whitespace-nowrap"
        >
          + Add Product
        </Link>
      </div>

      {status === 'loading' && <Loader label="Loading products..." />}
      {status === 'error' && <ErrorState message={friendlyProductError('load')} onRetry={load} />}

      {status === 'ready' && products.length === 0 && (
        <EmptyState
          title="No products yet"
          message="Add your first product to make it visible on the public website."
          action={
            <Link
              to="/admin/products/new"
              className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 hover:bg-brand-700 transition-colors"
            >
              Add Product
            </Link>
          }
        />
      )}

      {status === 'ready' && products.length > 0 && (
        <div className="bg-white rounded-xl2 border border-ink-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-ink-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Price</th>
                  <th className="text-left px-4 py-3">Availability</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.imageUrl && (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover bg-ink-50"
                          />
                        )}
                        <span className="font-medium text-ink-800">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{p.category}</td>
                    <td className="px-4 py-3 text-ink-800 font-medium">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.availability} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-700 hover:bg-brand-50"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setPendingDelete(p)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this product?"
        message={`"${pendingDelete?.name}" and any offers linked to it will be permanently removed. This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}