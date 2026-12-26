import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, MessageSquare, Plus, User } from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { claimApi } from '../api/claimApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { BADGE_STYLES, formatCategory } from '../utils/constants.js';
import { formatDate } from '../utils/formatDate.js';
import { ClaimList } from '../components/items/ClaimList.jsx';
import { Loader } from '../components/common/Loader.jsx';

export function Dashboard({ onNotify }) {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [incomingClaims, setIncomingClaims] = useState([]);
  const [submittedClaims, setSubmittedClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([itemApi.getByUser(), claimApi.getByUser()])
      .then(async ([userItems, submitted]) => {
        const foundIds = userItems.filter((item) => item.type === 'found').map((item) => item.id);
        const incoming = await claimApi.getIncomingForItems(foundIds);
        if (!active) return;
        setMyItems(userItems);
        setSubmittedClaims(submitted);
        setIncomingClaims(incoming);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || err?.message || 'Unable to load your dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleClaimDecision = async (claimId, status) => {
    try {
      const updated = await claimApi.updateStatus(claimId, status);
      setIncomingClaims((prev) =>
        prev.map((c) => {
          if (c.id === claimId) return { ...c, status: updated.status };
          // approving a claim rejects the other pending claims on the same item
          if (status === 'approved' && c.itemId === updated.itemId && c.status === 'pending') {
            return { ...c, status: 'rejected' };
          }
          return c;
        }),
      );
      if (status === 'approved') {
        setMyItems((prev) =>
          prev.map((item) => (item.id === updated.itemId ? { ...item, status: 'returned' } : item)),
        );
        onNotify?.('Claim approved and item marked as returned.');
      } else {
        onNotify?.('Claim rejected.');
      }
    } catch (err) {
      onNotify?.(err?.response?.data?.message || 'Could not update the claim.', 'error');
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center text-error">
        {error}
      </div>
    );
  }

  const activeCount = myItems.filter((i) => i.status === 'active').length;
  const returnedCount = myItems.filter((i) => i.status === 'returned').length;
  const pendingClaimsCount =
    incomingClaims.filter((c) => c.status === 'pending').length +
    submittedClaims.filter((c) => c.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-background">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-muted mt-1">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-strong bg-light-surface text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            Profile
          </Link>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Report
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Active Reports</p>
          <p className="font-headline text-display-lg text-light-on-background tabular-nums mt-1">{activeCount}</p>
        </div>
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Pending Claims</p>
          <p className="font-headline text-display-lg text-light-on-background tabular-nums mt-1">{pendingClaimsCount}</p>
        </div>
        <div className="bg-light-surface border border-light-outline rounded-lg p-5 shadow-sm">
          <p className="font-body text-label-md text-light-on-surface-muted">Items Reunited</p>
          <p className="font-headline text-display-lg text-light-primary tabular-nums mt-1">{returnedCount}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link
          to="/my-items"
          className="bg-light-surface border border-light-outline hover:border-light-primary rounded-lg p-5 flex items-center justify-between gap-3 transition-colors shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded bg-light-secondary text-light-primary flex items-center justify-center">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">My Items</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
                {myItems.length} {myItems.length === 1 ? 'report' : 'reports'}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-light-on-surface-muted" aria-hidden="true" />
        </Link>

        <Link
          to="/my-claims"
          className="bg-light-surface border border-light-outline hover:border-light-primary rounded-lg p-5 flex items-center justify-between gap-3 transition-colors shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded bg-light-secondary text-light-primary flex items-center justify-center">
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">My Claims</h2>
              <p className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
                {submittedClaims.length + incomingClaims.length} total
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-light-on-surface-muted" aria-hidden="true" />
        </Link>
      </div>

      {/* Incoming Claims Preview */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-headline text-headline-md text-light-on-background">Recent Incoming Claims</h2>
          <Link to="/my-claims" className="font-body text-label-md text-light-primary hover:underline">
            View all claims
          </Link>
        </div>
        <ClaimList
          claims={incomingClaims.slice(0, 3)}
          mode="incoming"
          onApprove={(id) => handleClaimDecision(id, 'approved')}
          onDecline={(id) => handleClaimDecision(id, 'rejected')}
          emptyTitle="No incoming claims"
          emptyDescription="When another student submits a claim on your found item, it will appear here."
        />
      </section>

      {/* My Recent Reports */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-headline text-headline-md text-light-on-background">Recent Reports</h2>
          <Link to="/my-items" className="font-body text-label-md text-light-primary hover:underline">
            Manage all items
          </Link>
        </div>
        {myItems.length > 0 ? (
          <div className="bg-light-surface border border-light-outline rounded-lg divide-y divide-light-outline shadow-sm">
            {myItems.slice(0, 4).map((item) => {
              const statusKey = item.status === 'returned' ? 'returned' : item.type;
              return (
                <Link
                  key={item.id}
                  to={`/items/${item.id}`}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-light-background/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-headline text-headline-sm text-light-on-surface truncate">{item.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
                      {formatCategory(item.category)} · {item.location} · {formatDate(item.dateReported)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-label-sm w-fit capitalize ${BADGE_STYLES[statusKey]}`}
                  >
                    {item.status === 'returned' && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    {statusKey}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-light-surface border border-light-outline rounded-lg py-10 px-6 text-center">
            <p className="font-body text-body-md text-light-on-surface-muted">
              You haven&apos;t posted any reports yet.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;