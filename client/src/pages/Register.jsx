import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { UNIVERSITY_NAME } from '../utils/constants.js';

export function Register({ onNotify }) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password
      });

      onNotify?.(`Account created. Welcome to ${UNIVERSITY_NAME} Lost & Found.`);
      navigate('/dashboard', { replace: true });

    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to create account.'
      );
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

          <h1 className="font-headline text-headline-md text-light-on-background">
            Create Student Account
          </h1>

          <p className="font-body text-body-md text-light-on-surface-muted">
            Join the {UNIVERSITY_NAME} campus recovery network.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              Full Name *
            </span>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jordan Lee"
              className="px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              Email *
            </span>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-body text-label-md text-light-on-surface">
              Password *
            </span>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="px-3 py-2 bg-light-background border border-light-outline-strong rounded font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 font-body text-label-lg cursor-pointer"
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>

        </form>

        <p className="text-center font-body text-body-sm text-light-on-surface-muted pt-4 border-t border-light-outline">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-light-primary font-semibold hover:underline"
          >
            Log in
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;