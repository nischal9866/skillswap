import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Search } from 'lucide-react';
import { LEARNING_MODES, SKILL_CATEGORIES } from '../../constants';
import * as matchService from '../../services/matchService';
import MatchCard from '../../components/matches/MatchCard';
import PartnerDetailsModal from '../../components/matches/PartnerDetailsModal';
import RequestModal from '../../components/requests/RequestModal';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function DiscoverPartnersPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [mode, setMode] = useState('');
  const [language, setLanguage] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [page, setPage] = useState(1);

  const [matches, setMatches] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [needsSkillsSetup, setNeedsSkillsSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [detailsMatch, setDetailsMatch] = useState(null);

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await matchService.getMatches({
        search,
        category,
        mode,
        language,
        minScore,
        page,
        limit: 9,
      });
      setMatches(data.matches || []);
      setPagination(data.pagination || { page: 1, total: 0, totalPages: 0 });
      setNeedsSkillsSetup(Boolean(data.needsSkillsSetup));
    } catch (err) {
      setError(err.userMessage || 'Unable to load learning partner matches.');
    } finally {
      setLoading(false);
    }
  }, [search, category, mode, language, minScore, page]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Discover Learning Partners</h1>
        <p className="mt-1 text-sm text-slate-600">
          Partners shown here satisfy reciprocal matching: they teach a skill you want and want a
          skill you teach.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by partner name or skill..."
            className="h-9 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
          aria-label="Filter by category"
          className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
        >
          <option value="">All Categories</option>
          {SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={mode}
          onChange={(e) => {
            setPage(1);
            setMode(e.target.value);
          }}
          aria-label="Filter by mode"
          className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
        >
          <option value="">All Modes</option>
          {LEARNING_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="text"
            value={language}
            onChange={(e) => {
              setPage(1);
              setLanguage(e.target.value);
            }}
            placeholder="Language"
            className="h-9 w-1/2 rounded-lg border border-slate-300 px-3 text-sm"
          />
          <select
            value={minScore}
            onChange={(e) => {
              setPage(1);
              setMinScore(Number(e.target.value));
            }}
            aria-label="Minimum compatibility score"
            className="h-9 w-1/2 rounded-lg border border-slate-300 px-2 text-sm"
          >
            <option value={0}>Any Score</option>
            <option value={60}>60%+</option>
            <option value={75}>75%+</option>
            <option value={85}>85%+</option>
          </select>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={successMessage} onClose={() => setSuccessMessage('')} />

      {loading ? (
        <Spinner label="Calculating reciprocal compatibility scores..." />
      ) : needsSkillsSetup ? (
        <EmptyState
          icon={Compass}
          title="Add skills to unlock partner recommendations"
          description="You need at least one skill you can teach and one skill you want to learn."
          action={
            <Link
              to="/skills"
              className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
            >
              Go to My Skills
            </Link>
          }
        />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No reciprocal matches found for these filters"
          description="Try clearing filters or adding additional skills you can teach or want to learn."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategory('');
                setMode('');
                setLanguage('');
                setMinScore(0);
                setPage(1);
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-xs font-medium text-slate-500">
            Showing {matches.length} of {pagination.total} compatible partner
            {pagination.total === 1 ? '' : 's'} sorted by compatibility score.
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <MatchCard
                key={match.partner._id}
                match={match}
                onViewDetails={(m) => setDetailsMatch(m)}
                onRequestExchange={(m) => setSelectedMatch(m)}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-medium text-slate-600 tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <PartnerDetailsModal
        isOpen={Boolean(detailsMatch)}
        onClose={() => setDetailsMatch(null)}
        match={detailsMatch}
        onRequestExchange={(m) => setSelectedMatch(m)}
      />

      <RequestModal
        isOpen={Boolean(selectedMatch)}
        onClose={() => setSelectedMatch(null)}
        partner={selectedMatch?.partner}
        suggestedOfferedSlug={selectedMatch?.compatibility?.iTeachPartner?.[0]?.canonicalSlug || ''}
        suggestedWantedSlug={selectedMatch?.compatibility?.partnerTeachesMe?.[0]?.canonicalSlug || ''}
        onSuccess={() =>
          setSuccessMessage(
            `Exchange request sent to ${selectedMatch?.partner?.fullName}! Track it in Exchange Requests.`
          )
        }
      />
    </div>
  );
}
