import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeftRight, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PublicLayout() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">SkillSwap</span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              Home
            </Link>
            <a href="/#how-it-works" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              How It Works
            </a>
            <Link to="/discover-skills" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              Discover Skills
            </Link>
            <a href="/#about" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-slate-700">
                Home
              </Link>
              <a
                href="/#how-it-works"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                How It Works
              </a>
              <Link
                to="/discover-skills"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                Discover Skills
              </Link>
              <a
                href="/#about"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                About
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <ArrowLeftRight className="h-4 w-4 text-indigo-600" />
            <span>SkillSwap</span>
          </div>
          <p>Peer-to-peer knowledge exchange without traditional tuition barriers.</p>
          <div className="flex gap-5">
            <Link to="/discover-skills" className="hover:text-indigo-600">
              Skills
            </Link>
            <Link to="/register" className="hover:text-indigo-600">
              Join
            </Link>
            <Link to="/login" className="hover:text-indigo-600">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
