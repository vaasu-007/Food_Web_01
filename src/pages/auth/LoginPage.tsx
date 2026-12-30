import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  ShieldAlert,
  Building2,
  Users,
  ShieldCheck,
  Mail,
  Lock,
  Leaf,
  LogIn,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { RoleDropdown, RoleOption } from '../../components/common/RoleDropdown';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface LoginFormValues {
  role: UserRole;
  email: string;
  password: string;
}

const ROLE_OPTIONS: RoleOption<UserRole>[] = [
  {
    value: 'donor',
    label: 'Business / Donor (Restaurants, hotels, stores)',
    icon: Building2,
  },
  {
    value: 'receiver',
    label: 'NGO / Receiver (Charities & shelters)',
    icon: Users,
  },
  {
    value: 'admin',
    label: 'Platform Admin (Operations & verification)',
    icon: ShieldCheck,
  },
];

const ROLE_META: Record<UserRole, { email: string; org: string; shortLabel: string }> = {
  donor: {
    email: 'donor@foodweb.demo',
    org: 'GreenHarvest Bistro & Market',
    shortLabel: 'Business / Donor',
  },
  receiver: {
    email: 'ngo@foodweb.demo',
    org: 'NourishHope Community Kitchen',
    shortLabel: 'NGO / Receiver',
  },
  admin: {
    email: 'admin@foodweb.demo',
    org: 'FoodWeb Platform Operations',
    shortLabel: 'Platform Admin',
  },
};

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    defaultValues: {
      role: 'donor',
      email: ROLE_META.donor.email,
      password: 'demo-password',
    },
  });

  const selectedRole = watch('role');
  const activeMeta = ROLE_META[selectedRole];

  const handleRoleChange = (newRole: UserRole) => {
    setValue('role', newRole);
    setValue('email', ROLE_META[newRole].email);
    setAuthError('');
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError('');
    const user = await login(values.email, values.password);
    if (!user) {
      setAuthError('Invalid email or password, or the account is suspended.');
      return;
    }
    navigate(`/${user.role}`);
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-[#EAF8EF] via-[#F6FCF8] to-[#DCF3E4] px-4 py-10 sm:px-6">
      {/* Decorative organic background waves & blobs */}
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-forest-300/30 blur-3xl" />
      <svg
        className="pointer-events-none absolute bottom-0 left-0 w-full text-forest-700/10"
        viewBox="0 0 1440 160"
        fill="currentColor"
      >
        <path d="M0,96L80,106.7C160,117,320,139,480,133.3C640,128,800,96,960,85.3C1120,75,1280,85,1360,90.7L1440,96L1440,160L0,160Z" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo showTagline />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white/95 p-7 shadow-2xl backdrop-blur-sm">
          {/* Corner leaf accent */}
          <div className="pointer-events-none absolute right-0 top-0 flex h-16 w-16 items-start justify-end rounded-bl-full bg-gradient-to-bl from-forest-600 to-emerald-500 p-2.5 text-white/90">
            <Leaf className="h-4.5 w-4.5" />
          </div>

          {/* Header */}
          <div className="flex items-center gap-3.5 pr-10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-forest-800">
              <LogIn className="h-5 w-5" />
            </div>
            <div className="border-l-2 border-emerald-200 pl-3.5">
              <h1 className="font-display text-2xl font-bold text-slate-900">Welcome back</h1>
              <p className="text-xs text-slate-500">Sign in to your FoodWeb portal</p>
            </div>
          </div>

          {authError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <RoleDropdown
              label="Account Role"
              required
              value={selectedRole}
              options={ROLE_OPTIONS}
              onChange={handleRoleChange}
            />

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Mail className="h-3.5 w-3.5 text-forest-700" />
                <span>Email</span>
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  placeholder="Enter email address"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Lock className="h-3.5 w-3.5 text-forest-700" />
                  <span>Password</span>
                  <span className="text-red-500">*</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-forest-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-50/90 px-3.5 py-2.5 text-xs text-forest-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest-700" />
              <span>
                Signing into <strong>{activeMeta.org}</strong> (Demo Session)
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-forest-600 to-forest-800 py-3 text-sm font-semibold text-white shadow-lg shadow-forest-900/20 transition hover:from-forest-700 hover:to-forest-900 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In as {activeMeta.shortLabel}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            New to FoodWeb?{' '}
            <Link to="/register" className="font-semibold text-forest-800 underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
