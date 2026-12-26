import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';

export function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-light-secondary text-light-primary flex items-center justify-center">
        <Search className="w-6 h-6" aria-hidden="true" />
      </div>
      <h1 className="font-headline text-display-lg text-light-on-background">
        Page not found
      </h1>
      <p className="font-body text-body-lg text-light-on-surface-muted max-w-md">
        We couldn&apos;t find the page you were looking for. Head back to browse active campus
        reports.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover font-body text-label-lg"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;
