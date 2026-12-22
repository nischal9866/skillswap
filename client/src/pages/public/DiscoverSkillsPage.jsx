import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Search, Star } from 'lucide-react';
import { SKILL_CATEGORIES } from '../../constants';
import * as skillService from '../../services/skillService';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';

export default function DiscoverSkillsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [catalogue, setCatalogue] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [skillsData, highlightsData] = await Promise.all([
          skillService.listCatalogueSkills({ search, category }),
          skillService.listPublicSkillHighlights({ search, category }),
        ]);
        if (!active) return;
        setCatalogue(skillsData);
        setProfiles(highlightsData);
      } catch (err) {
        if (!active) return;
        setError(err.userMessage || 'Failed to load skill catalogue.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [search, category]);

  function handleCategoryChange(nextCat) {
    setCategory(nextCat);
    const nextParams = {};
    if (search) nextParams.search = search;
    if (nextCat) nextParams.category = nextCat;
    setSearchParams(nextParams);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Discover Skills</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse canonical skills in our catalogue and explore community members ready to teach.
          </p>
        </div>
        <Link
          to="/register"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Join to Find Reciprocal Matches
        </Link>
      </div>

      {/* Filters */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills (e.g., Python, Graphic Design, Spanish)..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">All Categories</option>
          {SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <Alert type="error" message={error} className="mt-6" />

      {loading ? (
        <Spinner label="Loading skills directory..." />
      ) : (
        <div className="mt-8 space-y-10">
          {/* Canonical Skill Catalogue */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              Canonical Skill Catalogue ({catalogue.length})
            </h2>
            {catalogue.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={BookOpen}
                  title="No matching skills found"
                  description="Try clearing your search filter or adding this skill once you create an account."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {catalogue.map((skill) => (
                  <div
                    key={skill._id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{skill.name}</p>
                      <p className="text-xs text-slate-500">{skill.category}</p>
                    </div>
                    <Badge tone="indigo">Canonical</Badge>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Community Teachers */}
          <section>
            <h2 className="text-lg font-semibold text-slate-900">
              Community Members Teaching Skills ({profiles.length})
            </h2>
            {profiles.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={BookOpen}
                  title="No public mentors match this filter yet"
                  description="Be one of the first to list this skill on your SkillSwap profile."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {profiles.map((member) => (
                  <div key={member._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar src={member.avatarUrl} name={member.fullName} size="md" />
                        <div>
                          <Link
                            to={`/users/${member._id}`}
                            className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            {member.fullName}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {[member.location?.city, member.location?.country].filter(Boolean).join(', ') ||
                              member.preferredMode}
                          </p>
                        </div>
                      </div>
                      {member.reputation?.reviewCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {member.reputation.averageRating.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Offers</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {member.skillsOffered.slice(0, 4).map((s) => (
                          <Badge key={s._id} tone="emerald">
                            {s.skillName}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <Link
                        to={`/users/${member._id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        View full profile →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
