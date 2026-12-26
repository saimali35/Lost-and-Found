import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { APP_NAME, UNIVERSITY_NAME } from '../../utils/constants.js';

const PLATFORM_LINKS = [
  { label: 'Browse Items', to: '/browse' },
  { label: 'Report an Item', to: '/report' },
  { label: 'Student Dashboard', to: '/dashboard' },
  { label: 'My Claims', to: '/my-claims' },
];

export function Footer() {
  return (
    <footer className="bg-light-surface border-t border-light-outline py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2 flex flex-col gap-2">
          <Link to="/" className="flex items-center gap-2 w-fit">
            <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-sm text-light-on-background">{APP_NAME}</span>
          </Link>
          <p className="font-body text-body-sm text-light-on-surface-muted max-w-md">
            {UNIVERSITY_NAME} Campus Recovery Network. Managed in partnership with Student Affairs
            and Campus Safety.
          </p>
          <p className="font-body text-body-sm text-light-on-surface-muted mt-1">
            © {new Date().getFullYear()} {UNIVERSITY_NAME}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-body text-label-md text-light-on-surface">Platform</h3>
          {PLATFORM_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="w-fit font-body text-body-sm text-light-on-surface-muted hover:text-light-primary transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-body text-label-md text-light-on-surface">Campus Desk</h3>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Contact your college administration for campus lost-and-found assistance.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
