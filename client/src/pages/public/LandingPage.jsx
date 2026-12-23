import { Link } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, Calendar, Check, Compass, ShieldCheck } from 'lucide-react';
import { SKILL_CATEGORIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="border-b border-slate-200">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Peer-to-Peer Skill Exchange
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Learn the skills you want by teaching the skills you know.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              SkillSwap pairs learners directly for two-way skill exchanges. Trade Python coaching for
              Graphic Design feedback, or Spanish conversation for React help—without tuition fees.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/discover' : '/register'}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-800"
              >
                <span>{isAuthenticated ? 'Discover Learning Partners' : 'Get started free'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Product Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                <div>
                  <p className="text-xs font-semibold text-slate-900">Reciprocal Match Example</p>
                  <p className="text-xs text-slate-500">Two-way compatibility scoring</p>
                </div>
                <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                  96% Match
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Maya Lin</span>
                    <span className="text-[11px] text-slate-500">Online · Evening</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-500">Can teach</span>
                      <span className="font-medium text-emerald-700">Graphic Design</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">Wants to learn</span>
                      <span className="font-medium text-blue-700">Python Programming</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">Aarav Adhikari</span>
                    <span className="text-[11px] text-slate-500">Online · Evening</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-500">Can teach</span>
                      <span className="font-medium text-emerald-700">Python Programming</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">Wants to learn</span>
                      <span className="font-medium text-blue-700">Graphic Design</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Bidirectional skill match verified (40/40)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Overlapping schedule &amp; shared English language</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <h2 className="text-2xl font-bold text-slate-900">How SkillSwap works</h2>
          <p className="mt-2 text-sm text-slate-600">
            A structured workflow from listing your skills to scheduling sessions and verifying outcomes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: ArrowLeftRight,
              title: '1. List what you teach & want',
              desc: 'Add canonical skills with your proficiency level, preferred format, timezone, and weekly availability.',
            },
            {
              icon: Compass,
              title: '2. Review scored matches',
              desc: 'Our deterministic 100-point matching engine ranks partners who teach what you want and want what you teach.',
            },
            {
              icon: Calendar,
              title: '3. Schedule & review sessions',
              desc: 'Send an exchange request, propose timezone-aware sessions once accepted, and leave peer reviews after completion.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-slate-900">11 skill categories</h2>
          <p className="mt-1 text-sm text-slate-600">
            Canonical skills across engineering, design, languages, business, and creative disciplines.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {SKILL_CATEGORIES.map((category) => (
              <div
                key={category}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700"
              >
                {category}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-xl border border-slate-200 bg-white p-8 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Built for accountable peer learning</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-600">
                Reviews unlock only after completed sessions, and discovery visibility stays under your control.
              </p>
            </div>
          </div>
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-800"
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Create free account'}
          </Link>
        </div>
      </section>
    </div>
  );
}
