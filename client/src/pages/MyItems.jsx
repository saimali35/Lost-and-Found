import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { BADGE_STYLES, formatCategory } from '../utils/constants.js';
import { formatDate } from '../utils/formatDate.js';
import { Loader } from '../components/common/Loader.jsx';

export function MyItems({ onNotify }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError('');

    itemApi
      .getByUser(user.id)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            'Unable to load your reports.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleDelete = async (itemId) => {
    if (!window.confirm('Delete this report permanently?')) return;

    await itemApi.remove(itemId);
    setItems((prev) => prev.filter((entry) => entry.id !== itemId));
    onNotify?.('Report deleted.');
  };

  const visibleItems = items.filter((item) => {
    if (filter === 'active') return item.status === 'active';
    if (filter === 'returned') return item.status === 'returned';
    return true;
  });

  if (loading) {
    return <Loader fullPage label="Loading your items..." />;
  }

  if (error) {
    return (
      <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center text-error">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-background">
            My Items
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted mt-1">
            Edit, resolve, or remove the lost and found reports you have submitted.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg w-fit"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Report Item
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-light-surface-subtle rounded-lg w-fit mb-6">
        {[
          { id: 'all', label: `All (${items.length})` },
          { id: 'active', label: `Active (${items.filter((i) => i.status === 'active').length})` },
          {
            id: 'returned',
            label: `Returned (${items.filter((i) => i.status === 'returned').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded font-body text-label-md tabular-nums cursor-pointer transition-colors ${
              filter === tab.id
                ? 'bg-light-surface text-light-primary border border-light-outline shadow-xs'
                : 'text-light-on-surface-muted hover:text-light-on-surface border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleItems.length > 0 ? (
        <div className="bg-light-surface border border-light-outline rounded-lg divide-y divide-light-outline shadow-sm">
          {visibleItems.map((item) => {
            const statusKey = item.status === 'returned' ? 'returned' : item.type;

            return (
              <div
                key={item.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-light-background/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-sm capitalize ${BADGE_STYLES[statusKey]}`}
                    >
                      {statusKey}
                    </span>

                    <span className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
                      {formatCategory(item.category)} · {item.location} · {formatDate(item.dateReported)}
                    </span>
                  </div>

                  <Link
                    to={`/items/${encodeURIComponent(item.id)}`}
                    className="block font-headline text-headline-sm text-light-on-surface hover:text-light-primary mt-1.5"
                  >
                    {item.title}
                  </Link>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <Link
                    to={`/items/${encodeURIComponent(item.id)}/edit`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-strong text-light-on-surface hover:bg-light-surface-subtle font-body text-label-md"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-strong text-error hover:bg-error-container font-body text-label-md cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-light-surface border border-light-outline rounded-lg py-12 px-6 text-center flex flex-col items-center gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            No items in this view
          </h2>
          <p className="font-body text-body-md text-light-on-surface-muted max-w-md">
            Submit a lost or found report and track its recovery status here.
          </p>
          <Link
            to="/report"
            className="mt-1 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg"
          >
            Report an Item
          </Link>
        </div>
      )}
    </div>
  );
}

export default MyItems;