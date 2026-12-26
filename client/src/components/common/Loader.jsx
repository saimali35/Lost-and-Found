import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...', fullPage = false }) {
  const wrapperClass = fullPage
    ? 'min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4'
    : 'py-12 flex flex-col items-center justify-center gap-3 px-4';

  return (
    <div role="status" aria-live="polite" className={wrapperClass}>
      <Loader2 className="w-7 h-7 text-light-primary animate-spin" aria-hidden="true" />
      <p className="font-body text-body-md text-light-on-surface-muted">{label}</p>
    </div>
  );
}

export default Loader;
