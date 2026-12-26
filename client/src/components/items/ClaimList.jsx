import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { BADGE_STYLES } from '../../utils/constants.js';
import { formatDate } from '../../utils/formatDate.js';

// mode "incoming":  claims on MY item  -> GET /claims/item/:itemId (claim.claimedBy is populated)
// mode "submitted": claims I made      -> GET /claims/my (claim.item is populated)
export function ClaimList({
  claims = [],
  mode = 'submitted',
  onApprove,
  onDecline,
  emptyTitle = 'No claims yet',
  emptyDescription = 'Claims will appear here once they are submitted.',
}) {
  if (!claims.length) {
    return (
      <div className="bg-light-surface border border-light-outline rounded-lg py-12 px-6 text-center flex flex-col items-center gap-2">
        <h3 className="font-headline text-headline-sm text-light-on-surface">{emptyTitle}</h3>
        <p className="font-body text-body-md text-light-on-surface-muted max-w-md">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {claims.map((claim) => {
        const badgeStyle = BADGE_STYLES[claim.status] || BADGE_STYLES.pending;
        const canReview = mode === 'incoming' && claim.status === 'pending';
        // incoming: the claimer's details; submitted: the poster's details (the API sends them only after approval)
        const person = mode === 'incoming' ? claim.claimedBy : claim.item?.postedBy;

        return (
          <article
            key={claim._id}
            className="bg-light-surface border border-light-outline rounded-lg p-5 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-label-sm capitalize ${badgeStyle}`}>
                    {claim.status}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-muted tabular-nums">
                    {formatDate(claim.createdAt)}
                  </span>
                </div>

                <h3 className="font-headline text-headline-sm text-light-on-surface mt-2">
                  {mode === 'incoming' ? (
                    claim.claimedBy?.name
                  ) : (
                    <Link to={`/items/${claim.item?._id}`} className="text-light-primary hover:underline">
                      {claim.item?.title}
                    </Link>
                  )}
                </h3>
              </div>

              {canReview && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onApprove(claim._id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-md cursor-pointer"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onDecline(claim._id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-strong text-light-on-surface hover:bg-error-container hover:text-on-error-container font-body text-label-md cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    Decline
                  </button>
                </div>
              )}
            </div>

            <p className="font-body text-body-md text-light-on-surface bg-light-background border border-light-outline rounded p-3">
              {claim.proofMessage}
            </p>

            {person?.email && (
              <p className="font-body text-body-sm text-light-on-surface-muted">
                Contact: {person.email}
                {person.phone ? ` | ${person.phone}` : ''}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default ClaimList;
