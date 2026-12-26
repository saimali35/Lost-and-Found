import { useState } from 'react';

// onSubmit receives the proof text, so the parent can call:
// API.post('/claims', { itemId: item._id, proofMessage })
export function ClaimForm({ item, onSubmit, onCancel, isSubmitting = false }) {
  const [proofMessage, setProofMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (proofMessage.trim().length < 10) {
      setError('Describe something only the owner would know (at least 10 characters).');
      return;
    }
    setError('');

    try {
      await onSubmit(proofMessage.trim());
      setProofMessage('');
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not send your claim. Please try again.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-light-surface border border-light-primary rounded-lg p-6 flex flex-col gap-4 shadow-sm"
    >
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">Claim this item</h2>
        <p className="font-body text-body-sm text-light-on-surface-muted mt-1">
          Share details that prove it is yours. The poster reviews your claim before sharing contact details.
        </p>
      </div>

      {item.verificationQuestion && (
        <div className="p-3 rounded bg-light-secondary/40 border border-light-outline font-body text-body-sm text-light-on-surface">
          <span className="font-semibold">Question from the finder: </span>
          {item.verificationQuestion}
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
          {error}
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="font-body text-label-md text-light-on-surface">Proof of ownership *</span>
        <textarea
          required
          rows={4}
          value={proofMessage}
          onChange={(e) => setProofMessage(e.target.value)}
          placeholder="Describe unique marks, contents, serial digits, or where you left it..."
          className="px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-body text-label-lg cursor-pointer"
        >
          {isSubmitting ? 'Sending...' : 'Send Claim'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-light-outline-strong text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ClaimForm;
