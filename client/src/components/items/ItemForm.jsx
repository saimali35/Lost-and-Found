import { useState } from 'react';
import { HeartHandshake, Megaphone, Upload, X } from 'lucide-react';
import { CATEGORIES, formatCategory } from '../../utils/constants.js';
import { getTodayISO } from '../../utils/formatDate.js';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // same limit as the backend
const labelClass = 'font-body text-label-md text-light-on-surface';
const fieldClass =
  'px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none';

const TYPE_OPTIONS = [
  { value: 'lost', label: 'I Lost Something', icon: Megaphone, active: 'bg-error-container border-error text-on-error-container' },
  { value: 'found', label: 'I Found Something', icon: HeartHandshake, active: 'bg-success-container border-success text-on-success-container' },
];

// onSubmit receives a FormData object, so the parent can call: API.post('/items', data)
export function ItemForm({
  initialValues = {},
  submitLabel = 'Submit Report',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const [form, setForm] = useState({
    type: initialValues.type || 'lost',
    title: initialValues.title || '',
    category: initialValues.category || '',
    description: initialValues.description || '',
    location: initialValues.location || '',
    date: initialValues.date?.slice(0, 10) || getTodayISO(),
    verificationQuestion: initialValues.verificationQuestion || '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initialValues.imageUrl || '');
  const [error, setError] = useState('');

  const isFound = form.type === 'found';
  const update = (name) => (e) => setForm((prev) => ({ ...prev, [name]: e.target.value }));

  const handlePhotoChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!picked.type.startsWith('image/')) {
      setError('Please select an image file (PNG or JPG).');
      return;
    }
    if (picked.size > MAX_IMAGE_SIZE) {
      setError('Please choose an image of 5 MB or less.');
      return;
    }
    setError('');
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, category, description, location, date } = form;
    if (!title.trim() || !category || !description.trim() || !location.trim() || !date) {
      setError('Please fill out all required fields.');
      return;
    }
    setError('');

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'verificationQuestion' && !isFound) return;
      data.append(key, value.trim());
    });
    if (file) data.append('image', file); // field name must match upload.single("image")

    try {
      await onSubmit(data);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to save the report. Please try again.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-light-surface border border-light-outline rounded-lg p-6 sm:p-8 flex flex-col gap-6 shadow-sm"
    >
      <div className="flex flex-col gap-2">
        <span className={labelClass}>Report Type</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TYPE_OPTIONS.map(({ value, label, icon: Icon, active }) => (
            <button
              key={value}
              type="button"
              aria-pressed={form.type === value}
              onClick={() => setForm((prev) => ({ ...prev, type: value }))}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border font-body text-label-lg transition-colors cursor-pointer ${
                form.type === value
                  ? active
                  : 'bg-light-background border-light-outline text-light-on-surface-muted hover:border-light-outline-strong'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1">
          <span className={labelClass}>Item Name *</span>
          <input type="text" required value={form.title} onChange={update('title')} placeholder="e.g., Silver MacBook Pro 14-inch" className={fieldClass} />
        </label>

        <label className="flex flex-col gap-1">
          <span className={labelClass}>Category *</span>
          <select required value={form.category} onChange={update('category')} className={fieldClass}>
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{formatCategory(cat)}</option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-2 flex flex-col gap-1">
          <span className={labelClass}>Description *</span>
          <textarea required rows={4} value={form.description} onChange={update('description')} placeholder="Describe color, brand, distinguishing marks, or stickers..." className={fieldClass} />
          {isFound && (
            <span className="font-body text-body-sm text-light-on-surface-muted">
              Tip: keep one small detail private to verify ownership later.
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1">
          <span className={labelClass}>Location *</span>
          <input type="text" required value={form.location} onChange={update('location')} placeholder="e.g., Science Library, 2nd Floor" className={fieldClass} />
        </label>

        <label className="flex flex-col gap-1">
          <span className={labelClass}>{isFound ? 'Date Found *' : 'Date Lost *'}</span>
          <input type="date" required max={getTodayISO()} value={form.date} onChange={update('date')} className={`${fieldClass} tabular-nums`} />
        </label>

        {isFound && (
          <label className="sm:col-span-2 flex flex-col gap-1">
            <span className={labelClass}>Verification Question (Optional)</span>
            <input type="text" value={form.verificationQuestion} onChange={update('verificationQuestion')} placeholder="e.g., What sticker is on the back?" className={fieldClass} />
          </label>
        )}
      </div>

      <div className="flex flex-col gap-2 pt-4 border-t border-light-outline">
        <span className={labelClass}>Photo (Optional)</span>
        {preview ? (
          <div className="rounded-lg overflow-hidden border border-light-outline bg-light-surface-subtle">
            <img src={preview} alt="Preview of the item" className="w-full max-h-64 object-cover" />
            <div className="flex items-center justify-between px-3 py-2 bg-light-surface border-t border-light-outline">
              <span className="font-body text-body-sm text-light-on-surface-muted truncate">
                {file?.name || 'Current photo'}
              </span>
              <button
                type="button"
                onClick={() => { setFile(null); setPreview(''); }}
                className="inline-flex items-center gap-1 font-body text-label-md text-error hover:underline cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-lg border border-dashed border-light-outline-strong bg-light-background hover:border-light-primary transition-colors cursor-pointer text-center">
            <span className="w-10 h-10 rounded-full bg-light-secondary text-light-primary flex items-center justify-center">
              <Upload className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-body text-label-lg text-light-primary">Upload a photo</span>
            <span className="font-body text-body-sm text-light-on-surface-muted">PNG or JPG up to 5 MB</span>
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-light-outline">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 rounded border border-light-outline-strong bg-light-surface text-light-on-surface hover:bg-light-surface-subtle font-body text-label-lg cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-body text-label-lg cursor-pointer"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
