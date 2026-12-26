import { Shield, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';

export function Profile() {
  const { user, isAdmin } = useAuth();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      <div className="mb-6">
        <h1 className="font-headline text-headline-lg text-light-on-background">My Profile</h1>
        <p className="font-body text-body-md text-light-on-surface-muted mt-1">
          Your account details used for campus item recovery.
        </p>
      </div>

      <section className="bg-light-surface border border-light-outline rounded-lg p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-light-outline">
          <div className="w-14 h-14 rounded-full bg-light-secondary text-light-primary flex items-center justify-center shrink-0">
            <User className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-light-on-surface truncate">
              {user?.name}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted truncate">
              {user?.email}
            </p>
            <div className="mt-1 flex items-center gap-1.5 font-body text-label-sm text-light-primary">
              {isAdmin && <Shield className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{isAdmin ? 'Administrator' : 'Campus member'}</span>
            </div>
          </div>
        </div>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-body text-label-md text-light-on-surface-muted">Full name</dt>
            <dd className="font-body text-body-md text-light-on-surface mt-1">{user?.name || 'Not provided'}</dd>
          </div>
          <div>
            <dt className="font-body text-label-md text-light-on-surface-muted">Email</dt>
            <dd className="font-body text-body-md text-light-on-surface mt-1">{user?.email || 'Not provided'}</dd>
          </div>
          {user?.studentId && (
            <div>
              <dt className="font-body text-label-md text-light-on-surface-muted">Student ID</dt>
              <dd className="font-body text-body-md text-light-on-surface mt-1">{user.studentId}</dd>
            </div>
          )}
          {user?.department && (
            <div>
              <dt className="font-body text-label-md text-light-on-surface-muted">Department</dt>
              <dd className="font-body text-body-md text-light-on-surface mt-1">{user.department}</dd>
            </div>
          )}
        </dl>

        <p className="mt-6 pt-4 border-t border-light-outline font-body text-body-sm text-light-on-surface-muted">
          Profile editing is not available because the current backend does not provide an update-profile endpoint.
        </p>
      </section>
    </div>
  );
}

export default Profile;
