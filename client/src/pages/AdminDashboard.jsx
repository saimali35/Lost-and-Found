import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Trash2 } from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { claimApi } from '../api/claimApi.js';
import { BADGE_STYLES } from '../utils/constants.js';
import { formatDate } from '../utils/formatDate.js';
import { ClaimList } from '../components/items/ClaimList.jsx';
import { Loader } from '../components/common/Loader.jsx';

export function AdminDashboard({ onNotify }) {
  const [tab, setTab] = useState('items');
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    itemApi
      .getAll()
      .then(async (allItems) => {
        if (!active) return;

        const allClaims = await claimApi.getIncomingForItems(
          allItems.filter((item) => item.type === 'found').map((item) => item.id),
        );

        if (!active) return;

        setItems(allItems);
        setClaims(allClaims);
      })
      .catch((err) => {
        if (active) {
          setError(
            err?.response?.data?.message ||
            err?.message ||
            'Unable to load the admin dashboard.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDeleteItem = async (itemId) => {
    await itemApi.remove(itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    setClaims((prev) => prev.filter((c) => c.itemId !== itemId));
    onNotify?.('Report removed by administrator.');
  };

  const handleClaimDecision = async (claimId, status) => {
    const updated = await claimApi.updateStatus(claimId, status);

    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId ? { ...c, status: updated.status } : c,
      ),
    );

    if (status === 'approved') {
      setItems((prev) =>
        prev.map((item) =>
          item.id === updated.itemId ? { ...item, status: 'returned' } : item,
        ),
      );
      onNotify?.('Claim approved and item marked as returned.');
    } else {
      onNotify?.('Claim rejected.');
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading admin console..." />;
  }

  if (error) {
    return (
      <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center text-error">
        {error}
      </div>
    );
  }

  const activeItems = items.filter((i) => i.status === 'active').length;
  const returnedItems = items.filter((i) => i.status === 'returned').length;
  const pendingClaims = claims.filter((c) => c.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 font-body text-label-md text-light-primary mb-1">
            <Shield className="w-4 h-4" aria-hidden="true" />
            <span>Campus Safety Console</span>
          </div>
          <h1 className="font-headline text-headline-lg text-light-on-background">
            Admin Dashboard
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted mt-1">
            Oversee reported items and review ownership claims.
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Total Reports</p>
          <p className="font-headline text-display-lg text-light-on-background tabular-nums mt-1">
            {items.length}
          </p>
        </div>
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Active Items</p>
          <p className="font-headline text-display-lg text-light-on-background tabular-nums mt-1">
            {activeItems}
          </p>
        </div>
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Pending Claims</p>
          <p className="font-headline text-display-lg text-light-on-background tabular-nums mt-1">
            {pendingClaims}
          </p>
        </div>
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Reunited</p>
          <p className="font-headline text-display-lg text-light-primary tabular-nums mt-1">
            {returnedItems}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex items-center gap-6 border-b border-light-outline mb-6 overflow-x-auto"
      >
        {[
          { id: 'items', label: `All Reports (${items.length})` },
          { id: 'claims', label: `All Claims (${claims.length})` },
        ].map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            onClick={() => setTab(entry.id)}
            className={`pb-3 border-b-2 font-body text-label-lg whitespace-nowrap cursor-pointer transition-colors ${
              tab === entry.id
                ? 'border-light-primary text-light-primary'
                : 'border-transparent text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === 'items' && (
        <div className="bg-light-surface border border-light-outline rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline bg-light-background text-light-on-surface-muted font-body text-label-md">
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Reporter</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline font-body text-body-md">
                {items.map((item) => {
                  const statusKey = item.status === 'returned' ? 'returned' : item.type;

                  return (
                    <tr key={item.id} className="hover:bg-light-background/50">
                      <td className="py-3 px-4 font-medium text-light-on-surface">
                        <Link
                          to={`/items/${encodeURIComponent(item.id)}`}
                          className="hover:text-light-primary hover:underline"
                        >
                          {item.title}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm capitalize ${BADGE_STYLES[statusKey]}`}
                        >
                          {statusKey}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-light-on-surface-muted">{item.location}</td>
                      <td className="py-3 px-4 text-light-on-surface-muted">
                        {item.reporterName}
                      </td>
                      <td className="py-3 px-4 text-light-on-surface-muted tabular-nums whitespace-nowrap">
                        {formatDate(item.dateReported)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="p-1.5 rounded border border-light-outline-strong text-error hover:bg-error-container cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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

      {tab === 'claims' && (
        <ClaimList
          claims={claims}
          mode="incoming"
          onApprove={(id) => handleClaimDecision(id, 'approved')}
          onDecline={(id) => handleClaimDecision(id, 'rejected')}
          emptyTitle="No claims recorded"
          emptyDescription="Ownership claims across the campus will appear here for oversight."
        />
      )}
    </div>
  );
}

export default AdminDashboard;