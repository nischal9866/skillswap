import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Peer-to-Peer Knowledge Exchange
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Learn the skills you want by teaching the skills you know.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              SkillSwap connects motivated learners for direct, reciprocal skill exchanges. Trade
              Python mentoring for Graphic Design coaching, or Spanish practice for React help—without
              paying expensive course fees.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={isAuthenticated ? '/discover' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
              >
                <span>{isAuthenticated ? 'Discover Learning Partners' : 'Get Started Free'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/discover-skills"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Explore Skill Catalogue
              </Link>
            </div>
          </div>

          {/* Reciprocal Match Example Card */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  Explainable Reciprocal Match
                </p>
                <p className="text-sm font-medium text-slate-700">Two-way compatibility example</p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                96% Compatible
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">User A — Maya</p>
                <p className="mt-2 text-xs font-medium text-emerald-700">Can Teach</p>
                <p className="text-sm font-semibold text-slate-800">Python Programming</p>
                <p className="mt-3 text-xs font-medium text-indigo-700">Wants to Learn</p>
                <p className="text-sm font-semibold text-slate-800">Graphic Design</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">User B — Leo</p>
                <p className="mt-2 text-xs font-medium text-emerald-700">Can Teach</p>
                <p className="text-sm font-semibold text-slate-800">Graphic Design</p>
                <p className="mt-3 text-xs font-medium text-indigo-700">Wants to Learn</p>
                <p className="text-sm font-semibold text-slate-800">Python Programming</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs text-slate-700">
              <p className="font-semibold text-indigo-900">Why SkillSwap matched them:</p>
              <ul className="mt-2 space-y-1.5">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Reciprocal skill fit in both directions (40/40)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Overlapping weekday evening availability &amp; English language fit
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">How SkillSwap Works</h2>
          <p className="mt-2 text-slate-600">
            A structured workflow from discovering compatible partners to completing verified learning sessions.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              title: '1. List What You Teach & Want',
              desc: 'Create your profile with canonical skills, proficiency levels, preferred mode, and weekly availability.',
            },
            {
              icon: Compass,
              title: '2. Get Reciprocal Matches',
              desc: 'Our deterministic 100-point engine surfaces partners who teach what you want and want what you teach.',
            },
            {
              icon: Calendar,
              title: '3. Exchange & Review Sessions',
              desc: 'Send an exchange request, schedule timezone-aware sessions once accepted, and leave verified peer reviews.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Explore 11 Learning Categories</h2>
              <p className="mt-1 text-sm text-slate-600">
                Browse skills taught by community members across technical, creative, and lifestyle disciplines.
              </p>
            </div>
            <Link to="/discover-skills" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Browse all skills →
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SKILL_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/discover-skills?category=${encodeURIComponent(category)}`}
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-slate-900">About SkillSwap</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              SkillSwap was built to solve a real accessibility gap: millions of learners cannot afford
              private tutoring, yet already hold practical expertise someone else is eager to learn. By
              focusing on transparent reciprocal matching, structured session scheduling, and verified
              post-session reviews, SkillSwap creates accountable peer-to-peer learning partnerships.
            </p>
          </div>
          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Transparent &amp; Accountable</p>
                <p className="mt-1 text-xs text-slate-600">
                  Reviews are only unlocked after completed sessions, and discovery privacy is always in your control.
                </p>
              </div>
            </div>
            <Link
              to="/register"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Create Your Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
