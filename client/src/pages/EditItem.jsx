import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { itemApi } from '../api/itemApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { ItemForm } from '../components/items/ItemForm.jsx';
import { Loader } from '../components/common/Loader.jsx';

export function EditItem({ onNotify }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    itemApi
      .getById(id)
      .then((found) => {
        if (active) setItem(found);
      })
      .catch(() => {
        if (active) setItem(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Loader fullPage label="Loading report..." />;
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-lg text-light-on-background">
          Report not found
        </h1>
        <Link
          to="/my-items"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to My Items
        </Link>
      </div>
    );
  }

  if (user && item.reporterId !== user.id && !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-headline-lg text-light-on-background">
          Access restricted
        </h1>
        <p className="font-body text-body-md text-light-on-surface-muted">
          You can only edit reports that you submitted.
        </p>
        <Link
          to={`/items/${encodeURIComponent(item.id)}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg"
        >
          View Report
        </Link>
      </div>
    );
  }

  const handleUpdate = async (updates) => {
    setSaving(true);

    try {
      const updated = await itemApi.update(item.id, updates);
      onNotify?.('Report updated successfully.');
      navigate(`/items/${encodeURIComponent(updated.id)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="mb-6">
        <Link
          to={`/items/${encodeURIComponent(item.id)}`}
          className="inline-flex items-center gap-1.5 font-body text-label-md text-light-primary hover:underline mb-3"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Item Details
        </Link>

        <h1 className="font-headline text-headline-lg text-light-on-background">
          Edit Item Report
        </h1>

        <p className="font-body text-body-md text-light-on-surface-muted mt-1">
          Update the description, location, photo, or handoff notes for this report.
        </p>
      </div>

      <ItemForm
        initialValues={item}
        submitLabel="Save Changes"
        isSubmitting={saving}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/items/${encodeURIComponent(item.id)}`)}
      />
    </div>
  );
}

export default EditItem;