import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Compass, Send, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import * as matchService from '../../services/matchService';
import * as exchangeService from '../../services/exchangeService';
import * as sessionService from '../../services/sessionService';
import Spinner from '../../components/common/Spinner';
import Alert from '../../components/common/Alert';
import Avatar from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/Badge';
import { formatDateTime, getScoreTone } from '../../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [matchData, reqData, sessionData] = await Promise.all([
          matchService.getMatches({ limit: 3 }),
          exchangeService.listExchangeRequests({ direction: 'incoming', status: 'Pending' }),
          sessionService.listSessions(),
        ]);
        if (!active) return;
        setMatches(matchData.matches || []);
        setRequests(reqData || []);
        setSessions(sessionData || []);
      } catch (err) {
        if (!active) return;
        setError(err.userMessage || 'Failed to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const upcomingSessions = sessions.filter((s) => s.status === 'Proposed' || s.status === 'Confirmed');
  const needsSkills =
    (user?.skillsOffered || []).length === 0 || (user?.skillsWanted || []).length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.fullName}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your reciprocal matches, incoming exchange requests, and upcoming learning sessions.
          </p>
        </div>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Compass className="h-4 w-4" />
          Discover Partners
        </Link>
      </div>

      {needsSkills && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-indigo-900">Add your skills to unlock matching</p>
            <p className="mt-0.5 text-xs text-indigo-700">
              List at least one skill you can teach and one skill you want to learn so SkillSwap can
              recommend reciprocal partners.
            </p>
          </div>
          <Link
            to="/skills"
            className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Manage My Skills
          </Link>
        </div>
      )}

      <Alert type="error" message={error} onClose={() => setError('')} />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Skills Listed</span>
            <BookOpen className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {(user?.skillsOffered?.length || 0) + (user?.skillsWanted?.length || 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {user?.skillsOffered?.length || 0} offered • {user?.skillsWanted?.length || 0} wanted
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Pending Requests</span>
            <Send className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{requests.length}</p>
          <p className="mt-1 text-xs text-slate-500">Awaiting your response</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Upcoming Sessions</span>
            <Calendar className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{upcomingSessions.length}</p>
          <p className="mt-1 text-xs text-slate-500">Proposed or confirmed</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Reputation</span>
            <Star className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {user?.reputation?.reviewCount > 0 ? user.reputation.averageRating.toFixed(1) : 'New'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {user?.reputation?.reviewCount || 0} verified peer reviews
          </p>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your activity..." />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Top Recommendations */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Top Reciprocal Matches</h2>
              <Link to="/discover" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                View all →
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {matches.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No reciprocal matches yet. Add skills or broaden your availability in Settings.
                </p>
              ) : (
                matches.map(({ partner, compatibility }) => (
                  <div
                    key={partner._id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={partner.avatarUrl} name={partner.fullName} size="sm" />
                      <div>
                        <Link
                          to={`/users/${partner._id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {partner.fullName}
                        </Link>
                        <p className="text-xs text-slate-500">
                          Teaches {compatibility.partnerTeachesMe.map((s) => s.skillName).join(', ')}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getScoreTone(
                        compatibility.score
                      )}`}
                    >
                      {compatibility.score}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Pending Requests & Upcoming Sessions */}
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Incoming Requests</h2>
                <Link to="/requests" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Manage →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {requests.length === 0 ? (
                  <p className="text-sm text-slate-500">No pending incoming requests.</p>
                ) : (
                  requests.slice(0, 3).map((req) => (
                    <div
                      key={req._id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{req.sender?.fullName}</p>
                        <p className="text-xs text-slate-500">
                          Offers {req.offeredSkill?.skillName} ↔ Wants {req.wantedSkill?.skillName}
                        </p>
                      </div>
                      <Link
                        to="/requests"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
                      >
                        Review <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Sessions</h2>
                <Link to="/sessions" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  Schedule →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {upcomingSessions.length === 0 ? (
                  <p className="text-sm text-slate-500">No upcoming sessions scheduled yet.</p>
                ) : (
                  upcomingSessions.slice(0, 3).map((session) => (
                    <div
                      key={session._id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{session.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatDateTime(session.scheduledStart, user?.timezone)}
                        </p>
                      </div>
                      <StatusBadge status={session.status} />
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
