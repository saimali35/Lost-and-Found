import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Package } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { APP_NAME } from '../utils/constants.js';

const fieldClass =
  'w-full px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none';

export function Login({ onNotify }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login({ email: email.trim(), password });
      onNotify?.(`Welcome back, ${signedIn.name.split(' ')[0]}.`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12 md:py-16">
      <div className="bg-light-surface border border-light-outline rounded-lg p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
        <div className="text-center flex flex-col items-center gap-2">
          <span className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <Package className="w-5 h-5" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-headline-md text-light-on-background">Welcome back</h1>
          <p className="font-body text-body-md text-light-on-surface-muted">
            Log in to {APP_NAME} to manage your reports and claims.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className={fieldClass} />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`${fieldClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-body text-label-lg cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="text-center font-body text-body-sm text-light-on-surface-muted">
          New to the platform?{' '}
          <Link to="/register" className="text-light-primary font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;