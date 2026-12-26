import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Mail,
  MapPin,
  Trash2,
  User,
} from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { claimApi } from '../api/claimApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { BADGE_STYLES, formatCategory } from '../utils/constants.js';
import { formatDate } from '../utils/formatDate.js';
import { CategoryIcon } from '../components/CategoryIcon.jsx';
import { ItemCard } from '../components/items/ItemCard.jsx';
import { ClaimForm } from '../components/items/ClaimForm.jsx';
import { ClaimList } from '../components/items/ClaimList.jsx';
import { Loader } from '../components/common/Loader.jsx';

const noticeClass = 'flex items-center gap-2 px-4 py-3 rounded font-body';
const plainNotice = `${noticeClass} bg-light-surface-subtle text-light-on-surface-muted text-body-sm`;

export function ItemDetails({ onNotify }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [item, setItem] = useState(null);
  const [similarItems, setSimilarItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setImageError(false);
    setLoadError('');
    setItem(null);
    setClaims([]);
    setSimilarItems([]);

    (async () => {
      try {
        const foundItem = await itemApi.getById(id);
        if (!active) return;
        setItem(foundItem);

        const isPoster = Boolean(user && (user.id === foundItem.reporterId || isAdmin));
        const [posterClaims, userClaims, similar] = await Promise.all([
          isPoster ? claimApi.getByItem(id) : Promise.resolve([]),
          user && !isPoster ? claimApi.getByUser() : Promise.resolve([]),
          itemApi.getAll({ category: foundItem.category, status: 'active' }).catch(() => []),
        ]);
        if (!active) return;
        setClaims(isPoster ? posterClaims : userClaims.filter((claim) => claim.itemId === foundItem.id));
        setSimilarItems(similar.filter((entry) => entry.id !== foundItem.id).slice(0, 3));
      } catch (err) {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 404 || status === 400) setItem(null); // missing or invalid id
        else setLoadError(err?.response?.data?.message || err?.message || 'Unable to load this item.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, user, isAdmin]);

  if (loading) {
    return <Loader fullPage label="Loading item details..." />;
  }

  if (loadError) {
    return (
      <div role="alert" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center text-error">
        {loadError}
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-lg text-light-on-background">Report not found</h1>
        <p className="font-body text-body-md text-light-on-surface-muted">
          This item report may have been removed or the link is no longer valid.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && (user.id === item.reporterId || isAdmin));
  const myClaim = user ? claims.find((c) => c.claimantId === user.id) : undefined;
  const returned = item.status === 'returned';
  const isLost = item.type === 'lost';

  const badgeStyle = BADGE_STYLES[returned ? 'returned' : item.type] || BADGE_STYLES.lost;
  const badgeLabel = returned ? 'Returned' : isLost ? 'Lost' : 'Found';

  const details = [
    { icon: MapPin, label: isLost ? 'Last Seen Location' : 'Found Location', value: item.location },
    { icon: Calendar, label: isLost ? 'Date Lost' : 'Date Found', value: formatDate(item.dateReported), numeric: true },
    { icon: User, label: 'Reported By', value: item.reporterName },
  ];

  // ClaimForm passes the proof text; errors are re-thrown so the form can show them
  const handleClaimSubmit = async (proofMessage) => {
    setSubmittingClaim(true);
    try {
      const created = await claimApi.create({ itemId: item.id, proofMessage });
      setClaims((prev) => [created, ...prev]);
      setShowClaimForm(false);
      onNotify?.('Ownership claim submitted.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleClaimDecision = async (claimId, status) => {
    try {
      const updated = await claimApi.updateStatus(claimId, status);
      setClaims((prev) =>
        prev.map((c) => {
          if (c.id === claimId) return { ...c, status: updated.status };
          // approving a claim rejects the other pending claims on the same item
          if (status === 'approved' && c.status === 'pending') return { ...c, status: 'rejected' };
          return c;
        }),
      );
      if (status === 'approved') {
        setItem((prev) => (prev ? { ...prev, status: 'returned' } : prev));
        onNotify?.('Claim approved and item marked as returned.');
      } else {
        onNotify?.('Claim rejected.');
      }
    } catch (err) {
      onNotify?.(err?.response?.data?.message || 'Could not update the claim.', 'error');
    }
  };

  const handleDeleteItem = async () => {
    try {
      await itemApi.remove(item.id);
      onNotify?.('Item report deleted.');
      navigate('/');
    } catch (err) {
      setConfirmDelete(false);
      onNotify?.(err?.response?.data?.message || 'Could not delete this report.', 'error');
    }
  };

  let statusPanel;
  if (myClaim?.status === 'approved') {
    statusPanel = (
      <div className={`${noticeClass} bg-success-container text-on-success-container text-body-md`}>
        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>
          Your claim was approved. Open <Link to="/my-claims" className="underline font-semibold">My Claims</Link> for contact details.
        </span>
      </div>
    );
  } else if (returned) {
    statusPanel = (
      <div className={`${noticeClass} bg-warning-container text-on-warning-container text-body-md`}>
        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>This item has been reunited with its owner.</span>
      </div>
    );
  } else if (isOwner) {
    statusPanel = (
      <div className={plainNotice}>
        {isLost
          ? 'This is a lost-item report. Edit or delete it once your item is found.'
          : 'Review ownership claims below to resolve this report.'}
      </div>
    );
  } else if (myClaim) {
    statusPanel = (
      <div className={plainNotice}>
        {myClaim.status === 'rejected'
          ? 'Your claim on this item was not approved.'
          : 'Your claim has been submitted and is waiting for the poster to review it.'}
      </div>
    );
  } else if (isLost) {
    statusPanel = <div className={plainNotice}>Claims can only be submitted for found items.</div>;
  } else {
    statusPanel = (
      <button
        type="button"
        onClick={() => setShowClaimForm((prev) => !prev)}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg cursor-pointer"
      >
        <Mail className="w-4 h-4" aria-hidden="true" />
        Claim This Item
      </button>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm text-light-on-surface-muted mb-6 flex-wrap">
        <Link to="/" className="hover:text-light-primary transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="text-light-on-surface font-medium truncate max-w-[260px]">{item.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Photo */}
          <div className="bg-light-surface border border-light-outline rounded-lg overflow-hidden shadow-sm">
            <div className="aspect-[16/10] w-full bg-light-surface-subtle relative">
              {item.imageUrl && !imageError ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-light-secondary/40 flex flex-col items-center justify-center gap-2">
                  <div className="w-16 h-16 rounded-lg bg-light-surface text-light-primary border border-light-outline flex items-center justify-center">
                    <CategoryIcon category={item.category} className="w-8 h-8" />
                  </div>
                  <span className="font-body text-body-md text-light-on-surface-muted">
                    No photo attached · {formatCategory(item.category)}
                  </span>
                </div>
              )}
              <span className={`absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full font-body text-label-md ${badgeStyle}`}>
                {badgeLabel}
              </span>
            </div>
          </div>

          {/* Description */}
          <section className="bg-light-surface border border-light-outline rounded-lg p-6 flex flex-col gap-4 shadow-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">Item Description</h2>
              <p className="font-body text-body-lg text-light-on-surface-muted mt-2 leading-relaxed">{item.description}</p>
            </div>

            {isOwner && item.verificationQuestion && (
              <div className="pt-4 border-t border-light-outline">
                <h3 className="font-body text-label-lg text-light-on-surface">Your Verification Question</h3>
                <p className="font-body text-body-md text-light-on-surface-muted mt-1 leading-relaxed">
                  {item.verificationQuestion}
                </p>
              </div>
            )}
          </section>

          {/* Claims (found items only) */}
          {isOwner && !isLost && (
            <section className="flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-light-on-background">
                Claims on This Report ({claims.length})
              </h2>
              <ClaimList
                claims={claims}
                mode="incoming"
                onApprove={(claimId) => handleClaimDecision(claimId, 'approved')}
                onDecline={(claimId) => handleClaimDecision(claimId, 'rejected')}
                emptyTitle="No claims submitted yet"
                emptyDescription="When a student submits verifying details for this item, you can review and approve them right here."
              />
            </section>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-light-surface border border-light-outline rounded-lg p-6 flex flex-col gap-5 shadow-sm">
            <div>
              <span className="font-body text-label-sm text-light-on-surface-muted">{formatCategory(item.category)}</span>
              <h1 className="font-headline text-headline-lg text-light-on-background mt-1 text-balance">{item.title}</h1>
            </div>

            <dl className="flex flex-col gap-3 pt-4 border-t border-light-outline">
              {details.map(({ icon: Icon, label, value, numeric }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-label-sm text-light-on-surface-muted">{label}</dt>
                    <dd className={`font-body text-body-md text-light-on-surface font-medium ${numeric ? 'tabular-nums' : ''}`}>
                      {value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="pt-4 border-t border-light-outline flex flex-col gap-2">
              {statusPanel}

              {isOwner && (
                <>
                  <Link
                    to={`/items/${item.id}/edit`}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded border border-light-outline-strong text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    Edit Report
                  </Link>

                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded border border-light-outline-strong text-error hover:bg-error-container font-body text-label-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Delete Report
                    </button>
                  ) : (
                    <div className="p-3 rounded bg-error-container border border-error/20 flex flex-col gap-2">
                      <p className="font-body text-body-sm text-on-error-container">Permanently remove this report?</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleDeleteItem}
                          className="flex-1 px-3 py-1.5 rounded bg-error text-on-error font-body text-label-md cursor-pointer"
                        >
                          Yes, Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="flex-1 px-3 py-1.5 rounded bg-light-surface border border-light-outline-strong text-light-on-surface font-body text-label-md cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {showClaimForm && (
            <ClaimForm
              item={item}
              isSubmitting={submittingClaim}
              onSubmit={handleClaimSubmit}
              onCancel={() => setShowClaimForm(false)}
            />
          )}
        </aside>
      </div>

      {/* Similar Items */}
      {similarItems.length > 0 && (
        <section className="mt-12 pt-8 border-t border-light-outline">
          <h2 className="font-headline text-headline-md text-light-on-background mb-6">
            More in {formatCategory(item.category)}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {similarItems.map((similar) => (
              <ItemCard key={similar.id} item={similar} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ItemDetails;