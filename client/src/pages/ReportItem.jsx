import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { itemApi } from '../api/itemApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { ItemForm } from '../components/items/ItemForm.jsx';
import { UNIVERSITY_NAME } from '../utils/constants.js';

export function ReportItem({ onNotify }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const created = await itemApi.create(payload, user);
      onNotify?.(
        created.type === 'lost'
          ? 'Lost item report published.'
          : 'Found item report published.',
      );
      navigate(`/items/${encodeURIComponent(created.id)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="mb-6">
        <h1 className="font-headline text-headline-lg text-light-on-background">
          Report a Campus Item
        </h1>
        <p className="font-body text-body-md text-light-on-surface-muted mt-1">
          Share clear details so the {UNIVERSITY_NAME} community can help match and return belongings
          quickly.
        </p>
      </div>

      <ItemForm
        key={initialType}
        initialValues={{ type: initialType }}
        submitLabel={initialType === 'lost' ? 'Publish Lost Report' : 'Publish Found Report'}
        isSubmitting={submitting}
        onSubmit={handleCreate}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}

export default ReportItem;