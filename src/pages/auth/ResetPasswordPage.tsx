import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useApp } from '../../context/AppContext';

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useApp();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    addToast({
      title: 'Password Updated (Demo)',
      description: 'You can now sign in with your new password.',
      variant: 'success',
    });
    navigate('/login');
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
          <h1 className="font-display text-2xl font-bold text-forest-950">Reset Password</h1>
          <p className="mt-1 text-xs text-slate-500">Choose a strong new password for your account.</p>

          {error && (
            <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                New Password
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 pr-10 text-sm focus:border-forest-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 py-3 text-sm font-semibold text-white hover:bg-forest-900"
            >
              <CheckCircle2 className="h-4 w-4" />
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
