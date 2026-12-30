import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Leaf,
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShoppingBag,
  HeartHandshake,
  BarChart3,
  Utensils,
  Store,
  GraduationCap,
  Users,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { BrandLogo } from '../components/common/BrandLogo';
import { FoodImage } from '../components/common/FoodImage';
import { FOOD_IMAGES } from '../data/mockData';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { addToast } = useApp();
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      addToast({ title: 'Please fill all contact fields', variant: 'warning' });
      return;
    }
    addToast({
      title: 'Message Sent',
      description: 'Thank you for reaching out to FoodWeb. Our team will respond shortly.',
      variant: 'success',
    });
    setContactForm({ name: '', email: '', message: '' });
  };

  const demoStats = [
    { label: 'Food Businesses Connected', value: '140+', note: 'Demo metric' },
    { label: 'Donations Completed', value: '1,280', note: 'Demo metric' },
    { label: 'Food Redistributed', value: '28.4 Tons', note: 'Demo metric' },
    { label: 'Estimated Waste Avoided', value: '64%', note: 'Demo metric' },
  ];

  const features = [
    {
      title: 'AI Expiry Prediction',
      desc: 'Monitor shelf-life across batches with early risk alerts before perishable produce spoils.',
      icon: Sparkles,
      img: FOOD_IMAGES.tomatoes,
    },
    {
      title: 'Demand Forecasting',
      desc: 'Visualize 7-day demand curves to align kitchen prep and stock ordering with real consumption.',
      icon: TrendingUp,
      img: FOOD_IMAGES.spinach,
    },
    {
      title: 'Smart Purchase Recommendation',
      desc: 'Avoid over-ordering with safety-stock-aware purchasing quantities and clear explanations.',
      icon: ShoppingBag,
      img: FOOD_IMAGES.fruits,
    },
    {
      title: 'Food Donation Marketplace',
      desc: 'Publish safety-checked surplus food in seconds and connect directly with verified local NGOs.',
      icon: HeartHandshake,
      img: FOOD_IMAGES.meals,
    },
    {
      title: 'Waste Analytics',
      desc: 'Track food saved, waste avoided, and category-level sustainability impact with exportable reports.',
      icon: BarChart3,
      img: FOOD_IMAGES.bakery,
    },
  ];

  const steps = [
    { num: '01', title: 'Register', desc: 'Sign up as a food business donor or verified NGO receiver.' },
    { num: '02', title: 'Manage Inventory', desc: 'Log batches, storage conditions, and expiry dates in one place.' },
    { num: '03', title: 'Identify Surplus Food', desc: 'Spot high-risk batches and projected surplus early.' },
    { num: '04', title: 'Donate Food', desc: 'Publish eligible surplus listings and approve NGO pickup requests.' },
    { num: '05', title: 'Track Impact', desc: 'Monitor collection timelines and quantify meals & waste saved.' },
  ];

  const categories = [
    {
      title: 'Restaurants & Hotels',
      desc: 'Turn daily buffet & kitchen prep surplus into community meals while trimming food cost.',
      icon: Utensils,
    },
    {
      title: 'Supermarkets & Grocery Stores',
      desc: 'Track produce, dairy, and bakery batches to donate near-expiry items while fresh.',
      icon: Store,
    },
    {
      title: 'College Hostels & Canteens',
      desc: 'Forecast student meal demand accurately and redistribute excess trays safely.',
      icon: GraduationCap,
    },
    {
      title: 'NGOs & Receiving Organizations',
      desc: 'Browse verified food listings nearby, request quantities, and track pickups live.',
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#1E293B]">
      <Navbar />

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden pb-16 pt-10 sm:pt-16 lg:pb-24">
        {/* Subtle organic leaf accent */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-forest-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-forest-50 px-3.5 py-1.5 text-xs font-semibold text-forest-800">
              <Leaf className="h-3.5 w-3.5 text-forest-600" />
              Smart Food. Less Waste. More Sharing.
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-forest-950 sm:text-5xl lg:text-[3.35rem]">
              Transform Food Waste Into{' '}
              <span className="text-forest-700">Food Value</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Manage food inventory intelligently, predict expiry risks, forecast demand and
              redistribute surplus food to those who need it.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-forest-900/15 transition hover:bg-forest-900"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8D1C4] bg-white px-6 py-3.5 text-sm font-semibold text-forest-900 transition hover:border-forest-600 hover:bg-forest-50"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-forest-600" />
                Donor & NGO Portals
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-forest-600" />
                Batch Expiry Monitoring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-forest-600" />
                Interactive Demo Ready
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#E2DDD2] bg-white p-2.5 shadow-xl">
              <FoodImage
                src={FOOD_IMAGES.hero}
                alt="Fresh organic vegetables and fruits"
                className="h-[340px] w-full rounded-2xl sm:h-[420px]"
              />
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white/95 p-3 shadow-lg backdrop-blur-xs">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Fresh Surplus
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-forest-900">
                    158 kg Ready
                  </p>
                </div>
                <div className="rounded-xl bg-white/95 p-3 shadow-lg backdrop-blur-xs">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Expiry Alerts
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold text-amber-600">
                    3 Batches Soon
                  </p>
                </div>
                <div className="hidden rounded-xl bg-forest-900/95 p-3 text-white shadow-lg backdrop-blur-xs sm:block">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-forest-300">
                    Community Impact
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold">420+ Meals</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="border-y border-[#E7E2D8] bg-forest-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-forest-300">
              Platform Impact Overview
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-forest-200">
              Clearly Labeled Demo Statistics
            </span>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {demoStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs"
              >
                <p className="font-display text-3xl font-bold text-forest-300">{stat.value}</p>
                <p className="mt-1 text-sm font-medium text-white">{stat.label}</p>
                <p className="mt-1 text-[11px] text-forest-200/75">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Core Capabilities
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              Intelligent Food Operations, Built for Sustainability
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Everything food businesses and NGOs need to reduce spoilage, optimize purchasing, and
              coordinate safe food redistribution.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-soft transition-all hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="relative h-40 overflow-hidden">
                    <FoodImage
                      src={feat.img}
                      alt={feat.title}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
                    <div className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-forest-800 shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-semibold text-slate-850">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-y border-[#E7E2D8] bg-cream-100 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              How It Works
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
              Five Simple Steps From Surplus to Shared Value
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step) => (
              <div
                key={step.num}
                className="relative rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-soft"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 font-display text-xs font-bold text-white">
                  {step.num}
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-slate-850">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USER CATEGORIES */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Who Uses FoodWeb
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
              Designed for Every Link in the Food Ecosystem
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.title}
                  className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft transition hover:border-forest-300 hover:shadow-card"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-850">
                    {cat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{cat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="border-t border-[#E7E2D8] bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-[#E7E2D8] shadow-card">
            <FoodImage
              src={FOOD_IMAGES.community}
              alt="Community food redistribution"
              className="h-80 w-full sm:h-96"
            />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              About FoodWeb
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
              Bridging Kitchens and Communities With Purposeful Technology
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every day, tons of nutritious, safe food go unused across hospitality, retail, and
              campus kitchens while local charities work tirelessly to source fresh meals. FoodWeb
              unifies inventory visibility, expiry risk monitoring, and verified donation logistics
              in one intuitive platform.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-900">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
              <p>
                <strong>Safety-First Redistribution:</strong> Every donation listing captures
                preparation date, storage temperature, and use-by deadline before publishing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="border-t border-[#E7E2D8] bg-[#FAF8F3] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-forest-700">
              Contact Us
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
              Partner With FoodWeb
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Have questions about onboarding your restaurant, supermarket, hostel, or NGO? Send us
              a note.
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-700">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-forest-700" />
                hello@foodweb.demo
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-forest-700" />
                +91 80000 10001
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-forest-700" />
                HSR Layout, Bengaluru, India
              </p>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="space-y-4 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-soft lg:col-span-7"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name</label>
                <input
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Aarav Mehta"
                  className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="you@organization.org"
                  className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Message</label>
              <textarea
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Tell us about your organization and food sustainability goals..."
                className="w-full rounded-xl border border-[#E2DDD2] px-3.5 py-2.5 text-sm focus:border-forest-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-900"
            >
              Send Message
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-forest-900 bg-forest-950 py-10 text-forest-100">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BrandLogo variant="light" showTagline />
          <div className="flex flex-wrap gap-6 text-xs font-medium text-forest-200">
            <a href="#home" className="hover:text-white">
              Home
            </a>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white">
              How It Works
            </a>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-white">
              Register
            </Link>
          </div>
          <p className="text-xs text-forest-300/80">
            © 2026 FoodWeb Demo Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
