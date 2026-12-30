import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useApp } from '../../context/AppContext';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { addToast } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSent(true);
    addToast({
      title: 'Reset Link Sent (Demo)',
      description: `Instructions prepared for ${email}`,
      variant: 'success',
    });
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FAF8F3] px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo showTagline />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E7E2D8] bg-white p-7 shadow-card">
          {!sent ? (
            <>
              <h1 className="font-display text-2xl font-bold text-forest-950">Forgot Password</h1>
              <p className="mt-1 text-xs text-slate-500">
                Enter your registered email and we will simulate sending a password reset link.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.org"
                      className="w-full rounded-xl border border-[#E2DDD2] py-2.5 pl-10 pr-4 text-sm focus:border-forest-600 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-forest-800 py-3 text-sm font-semibold text-white hover:bg-forest-900"
                >
                  Send Reset Link
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-850">
                Check Your Inbox
              </h2>
              <p className="mt-2 text-xs text-slate-600">
                Demo reset instructions were generated for <strong>{email}</strong>.
              </p>
              <Link
                to="/reset-password"
                className="mt-5 inline-block w-full rounded-xl bg-forest-800 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
              >
                Proceed to Reset Password
              </Link>
            </div>
          )}

          <Link
            to="/login"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-forest-800 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};
