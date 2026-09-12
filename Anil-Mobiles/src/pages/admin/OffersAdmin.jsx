import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllOffers, deleteOffer, updateOffer, friendlyOfferError } from '../../firebase/offers';
import { fetchAllProducts } from '../../firebase/products';
import { getOfferStatus } from '../../utils/offerStatus';
import { formatPrice, formatDate } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Loader from '../../components/ui/Loader';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../context/ToastContext';

export default function OffersAdmin() {
  const [offers, setOffers] = useState([]);
  const [productsById, setProductsById] = useState({});
  const [status, setStatus] = useState('loading');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const load = () => {
    setStatus('loading');
    Promise.all([fetchAllOffers(), fetchAllProducts()])
      .then(([offerList, products]) => {
        setOffers(offerList);
        setProductsById(Object.fromEntries(products.map((p) => [p.id, p])));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(load, []);

  const handleToggleActive = async (offer) => {
    try {
      await updateOffer(offer.id, { active: !offer.active });
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? { ...o, active: !o.active } : o)));
    } catch {
      showToast(friendlyOfferError('update'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteOffer(pendingDelete.id);
      setOffers((prev) => prev.filter((o) => o.id !== pendingDelete.id));
      showToast('Offer deleted.');
    } catch {
      showToast(friendlyOfferError('delete'), 'error');
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Offers</h1>
          <p className="mt-1 text-ink-500 text-sm">Offers reference an existing product and never duplicate it.</p>
        </div>
        <Link
          to="/admin/offers/new"
          className="rounded-lg bg-brand-600 text-white font-semibold px-4 py-2.5 text-sm hover:bg-brand-700 transition-colors whitespace-nowrap"
        >
          + Create Offer
        </Link>
      </div>

      {status === 'loading' && <Loader label="Loading offers..." />}
      {status === 'error' && <ErrorState message={friendlyOfferError('load')} onRetry={load} />}

      {status === 'ready' && offers.length === 0 && (
        <EmptyState
          title="No offers yet"
          message="Create your first offer by selecting one of your existing products."
          action={
            <Link
              to="/admin/offers/new"
              className="rounded-lg bg-brand-600 text-white font-semibold px-6 py-2.5 hover:bg-brand-700 transition-colors"
            >
              Create Offer
            </Link>
          }
        />
      )}

      {status === 'ready' && offers.length > 0 && (
        <div className="bg-white rounded-xl2 border border-ink-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-ink-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Offer</th>
                  <th className="text-left px-4 py-3">Price</th>
                  <th className="text-left px-4 py-3">Expires</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {offers.map((offer) => {
                  const product = productsById[offer.productId];
                  const computedStatus = getOfferStatus(offer);
                  return (
                    <tr key={offer.id}>
                      <td className="px-4 py-3">
                        {product ? (
                          <div className="flex items-center gap-3">
                            <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-ink-50" />
                            <span className="font-medium text-ink-800">{product.name}</span>
                          </div>
                        ) : (
                          <span className="text-red-500 text-xs">Product deleted</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-700">{offer.title}</td>
                      <td className="px-4 py-3 font-medium text-ink-800">{formatPrice(offer.offerPrice)}</td>
                      <td className="px-4 py-3 text-ink-500">{formatDate(offer.expiryDateTime)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <StatusBadge status={computedStatus} />
                          <button
                            onClick={() => handleToggleActive(offer)}
                            className="text-xs font-semibold text-brand-700 hover:underline text-left"
                          >
                            {offer.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/admin/offers/${offer.id}/edit`}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-700 hover:bg-brand-50"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => setPendingDelete(offer)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this offer?"
        message={`"${pendingDelete?.title}" will be permanently removed from the public Offers page.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}