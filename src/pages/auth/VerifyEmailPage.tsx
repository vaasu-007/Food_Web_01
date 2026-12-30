import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, ArrowRight, RefreshCw } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useApp } from '../../context/AppContext';

export const VerifyEmailPage: React.FC = () => {
  const { currentUser, addToast } = useApp();
  const [resent, setResent] = useState(false);
  const navigate = useNavigate();

  const handleResend = () => {
    setResent(true);
    addToast({
      title: 'Verification Email Resent (Demo)',
      description: `Sent to ${currentUser?.email || 'your email'}.`,
      variant: 'info',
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

        <div className="rounded-3xl border border-[#E7E2D8] bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-800">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-forest-950">
            Verify Your Email
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We&apos;ve sent a verification link to{' '}
            <strong className="text-slate-850">
              {currentUser?.email || 'your registered email'}
            </strong>
            . In this frontend demo, your account is already active.
          </p>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => navigate(currentUser ? `/${currentUser.role}` : '/login')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 py-3 text-sm font-semibold text-white hover:bg-forest-900"
            >
              Continue to Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleResend}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2DDD2] py-2.5 text-xs font-semibold text-slate-700 hover:bg-cream-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {resent ? 'Verification Link Resent' : 'Resend Verification Email'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
