import { useEffect, useState } from 'react';
import { itemApi } from '../api/itemApi.js';
import { claimApi } from '../api/claimApi.js';
import { ClaimList } from '../components/items/ClaimList.jsx';
import { Loader } from '../components/common/Loader.jsx';

const tabClass = (active) =>
  `pb-3 border-b-2 font-body text-label-lg whitespace-nowrap cursor-pointer transition-colors ${
    active
      ? 'border-light-primary text-light-primary'
      : 'border-transparent text-light-on-surface-muted hover:text-light-on-surface'
  }`;

export function MyClaims({ onNotify }) {
  const [activeTab, setActiveTab] = useState('submitted');
  const [submitted, setSubmitted] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([claimApi.getByUser(), itemApi.getByUser()])
      .then(async ([mine, myItems]) => {
        const foundIds = myItems.filter((item) => item.type === 'found').map((item) => item.id);
        const received = await claimApi.getIncomingForItems(foundIds);
        if (!active) return;
        setSubmitted(mine);
        setIncoming(received);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || err?.message || 'Unable to load claims.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDecision = async (claimId, status) => {
    try {
      const updated = await claimApi.updateStatus(claimId, status);
      setIncoming((prev) =>
        prev.map((c) => {
          if (c.id === claimId) return { ...c, status: updated.status };
          // approving a claim rejects the other pending claims on the same item
          if (status === 'approved' && c.itemId === updated.itemId && c.status === 'pending') {
            return { ...c, status: 'rejected' };
          }
          return c;
        }),
      );
      onNotify?.(status === 'approved' ? 'Claim approved and item marked as returned.' : 'Claim rejected.');
    } catch (err) {
      onNotify?.(err?.response?.data?.message || 'Could not update the claim.', 'error');
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading claims..." />;
  }

  if (error) {
    return (
      <div role="alert" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center text-error">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <div className="mb-6">
        <h1 className="font-headline text-headline-lg text-light-on-background">My Claims</h1>
        <p className="font-body text-body-md text-light-on-surface-muted mt-1">
          Track ownership claims you submitted and review claims on your found items.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Claims tabs"
        className="flex items-center gap-6 border-b border-light-outline mb-6 overflow-x-auto"
      >
        <button type="button" role="tab" aria-selected={activeTab === 'submitted'} onClick={() => setActiveTab('submitted')} className={tabClass(activeTab === 'submitted')}>
          Submitted Claims ({submitted.length})
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'incoming'} onClick={() => setActiveTab('incoming')} className={tabClass(activeTab === 'incoming')}>
          Incoming Claims ({incoming.length})
        </button>
      </div>

      {activeTab === 'submitted' ? (
        <ClaimList
          claims={submitted}
          mode="submitted"
          emptyTitle="No submitted claims"
          emptyDescription="When you submit an ownership claim on a found item, it will show up here."
        />
      ) : (
        <ClaimList
          claims={incoming}
          mode="incoming"
          onApprove={(id) => handleDecision(id, 'approved')}
          onDecline={(id) => handleDecision(id, 'rejected')}
          emptyTitle="No incoming claims"
          emptyDescription="Claims submitted by other students on your found items will appear here."
        />
      )}
    </div>
  );
}

export default MyClaims;