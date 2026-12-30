import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Building2,
  Users,
  UserPlus,
  User,
  Mail,
  Phone,
  MapPin,
  Home,
  Lock,
  Leaf,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { RoleDropdown, RoleOption } from '../../components/common/RoleDropdown';
import { useApp } from '../../context/AppContext';

interface RegisterFormValues {
  organizationName: string;
  organizationType: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  verificationDetails: string;
  password: string;
  confirmPassword: string;
}

const REGISTER_ROLE_OPTIONS: RoleOption<'donor' | 'receiver'>[] = [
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
];

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<'donor' | 'receiver'>('donor');
  const [showPwd, setShowPwd] = useState(false);
  const { register: registerUser } = useApp();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      organizationType: 'Restaurant',
    },
  });

  const passwordVal = watch('password');

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerUser({
        name: values.contactName,
        email: values.email,
        password: values.password,
        role,
        organizationName: values.organizationName,
        organizationType: values.organizationType,
        phone: values.phone,
        address: values.address,
        city: values.city,
        verificationNote: values.verificationDetails,
      });
    } catch {
      return; // the context already shows the error message
    }
    navigate('/verify-email');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#EAF8EF] via-[#F6FCF8] to-[#DCF3E4] px-4 py-10 sm:px-6">
      {/* Decorative organic background waves & blobs */}
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-forest-300/30 blur-3xl" />
      <svg
        className="pointer-events-none absolute bottom-0 left-0 w-full text-forest-700/10"
        viewBox="0 0 1440 160"
        fill="currentColor"
      >
        <path d="M0,96L80,106.7C160,117,320,139,480,133.3C640,128,800,96,960,85.3C1120,75,1280,85,1360,90.7L1440,96L1440,160L0,160Z" />
      </svg>

      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="mb-6 flex justify-center">
          <Link to="/">
            <BrandLogo showTagline />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-white/95 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
          {/* Corner leaf accent */}
          <div className="pointer-events-none absolute right-0 top-0 flex h-16 w-16 items-start justify-end rounded-bl-full bg-gradient-to-bl from-forest-600 to-emerald-500 p-2.5 text-white/90">
            <Leaf className="h-4.5 w-4.5" />
          </div>

          <div className="flex items-center gap-3.5 pr-10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-forest-800">
              <Users className="h-5 w-5" />
            </div>
            <div className="border-l-2 border-emerald-200 pl-3.5">
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Create your account
              </h1>
              <p className="text-xs text-slate-500">
                Select your organization role. Admin accounts cannot be self-registered.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <RoleDropdown
              label="Account Role"
              required
              value={role}
              options={REGISTER_ROLE_OPTIONS}
              onChange={setRole}
            />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Building2 className="h-3.5 w-3.5 text-forest-700" />
                  <span>{role === 'donor' ? 'Business Name' : 'Organization Name'}</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder={
                      role === 'donor' ? 'Enter business name' : 'Enter organization name'
                    }
                    {...register('organizationName', { required: 'Name is required' })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.organizationName && (
                  <p className="mt-1 text-xs text-red-600">{errors.organizationName.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Tag className="h-3.5 w-3.5 text-forest-700" />
                  <span>{role === 'donor' ? 'Business Type' : 'Organization Type'}</span>
                  <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('organizationType', { required: true })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 px-3.5 py-2.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                >
                  {role === 'donor' ? (
                    <>
                      <option value="Restaurant">Restaurant</option>
                      <option value="Hotel & Banquet">Hotel & Banquet</option>
                      <option value="Supermarket / Grocery">Supermarket / Grocery</option>
                      <option value="College Hostel / Canteen">College Hostel / Canteen</option>
                    </>
                  ) : (
                    <>
                      <option value="Registered Charitable NGO">Registered Charitable NGO</option>
                      <option value="Community Kitchen">Community Kitchen</option>
                      <option value="Shelter Home">Shelter Home</option>
                      <option value="Food Bank">Food Bank</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <User className="h-3.5 w-3.5 text-forest-700" />
                  <span>{role === 'donor' ? 'Owner Name' : 'Contact Person'}</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder={role === 'donor' ? 'Enter owner name' : 'Enter contact person'}
                    {...register('contactName', { required: 'Contact name is required' })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.contactName && (
                  <p className="mt-1 text-xs text-red-600">{errors.contactName.message}</p>
                )}
              </div>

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
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Phone className="h-3.5 w-3.5 text-forest-700" />
                  <span>Phone</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    {...register('phone', { required: 'Phone is required' })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <MapPin className="h-3.5 w-3.5 text-forest-700" />
                  <span>City</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Enter city name"
                    {...register('city', { required: 'City is required' })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Home className="h-3.5 w-3.5 text-forest-700" />
                <span>Address</span>
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Home className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter complete address"
                  {...register('address', { required: 'Address is required' })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {role === 'receiver' && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-forest-700" />
                  <span>Verification Details (NGO Reg. / 80G / Darpan ID)</span>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. NGO-DARPAN-KA/2025/01928"
                  {...register('verificationDetails', {
                    required: 'Verification reference is required for NGOs',
                  })}
                  className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 px-3.5 py-2.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                />
                {errors.verificationDetails && (
                  <p className="mt-1 text-xs text-red-600">{errors.verificationDetails.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Lock className="h-3.5 w-3.5 text-forest-700" />
                  <span>Password</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Create password"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'At least 6 characters' },
                    })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-10 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Lock className="h-3.5 w-3.5 text-forest-700" />
                  <span>Confirm Password</span>
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    placeholder="Confirm password"
                    {...register('confirmPassword', {
                      required: 'Please confirm password',
                      validate: (val) => val === passwordVal || 'Passwords do not match',
                    })}
                    className="w-full rounded-xl border border-[#E2DDD2] bg-slate-50/60 py-2.5 pl-10 pr-3.5 text-sm focus:border-forest-600 focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-50/90 px-3.5 py-2.5 text-xs text-forest-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest-700" />
              <span>Demo registration creates a local session ready for testing.</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-forest-600 to-forest-800 py-3 text-sm font-semibold text-white shadow-lg shadow-forest-900/20 transition hover:from-forest-700 hover:to-forest-900 disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-forest-800 underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
