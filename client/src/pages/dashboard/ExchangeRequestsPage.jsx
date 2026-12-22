import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Check, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { REQUEST_STATUSES } from '../../constants';
import * as exchangeService from '../../services/exchangeService';
import Avatar from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import SessionModal from '../../components/sessions/SessionModal';
import { formatDateTime } from '../../utils/formatters';

export default function ExchangeRequestsPage() {
  const { user } = useAuth();
  const [direction, setDirection] = useState('incoming');
  const [statusFilter, setStatusFilter] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [scheduleReq, setScheduleReq] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await exchangeService.listExchangeRequests({
        direction,
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      setRequests(data);
    } catch (err) {
      setError(err.userMessage || 'Unable to load exchange requests.');
    } finally {
      setLoading(false);
    }
  }, [direction, statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function handleStatusChange(requestId, status) {
    setError('');
    setSuccess('');
    setBusyId(requestId);
    try {
      const updated = await exchangeService.updateExchangeRequestStatus(requestId, status);
      setRequests((prev) => prev.map((r) => (r._id === requestId ? updated : r)));
      setSuccess(`Exchange request ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err.userMessage || 'Unable to update request status.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exchange Requests</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review incoming invitations, track outgoing proposals, and launch learning sessions once accepted.
          </p>
        </div>
        <Link
          to="/discover"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Find New Partners
        </Link>
      </div>

      {/* Tabs + Status Filter */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          {[
            { id: 'incoming', label: 'Incoming' },
            { id: 'outgoing', label: 'Outgoing' },
            { id: 'all', label: 'All Requests' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDirection(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                direction === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter requests by status"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {REQUEST_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <Spinner label="Loading exchange requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No exchange requests here yet"
          description="Discover compatible learning partners and send a request to begin swapping skills."
          action={
            <Link
              to="/discover"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Discover Partners
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const isIncoming = String(req.recipient?._id) === String(user?._id);
            const partner = isIncoming ? req.sender : req.recipient;

            return (
              <div
                key={req._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3.5">
                    <Avatar src={partner?.avatarUrl} name={partner?.fullName} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/users/${partner?._id}`}
                          className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {partner?.fullName}
                        </Link>
                        <StatusBadge status={req.status} />
                        <span className="text-xs text-slate-400">
                          • {isIncoming ? 'Incoming' : 'Outgoing'} • {req.proposedMode}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm text-slate-700">
                        {isIncoming ? (
                          <>
                            Offers to teach <strong className="text-emerald-700">{req.offeredSkill?.skillName}</strong>{' '}
                            in exchange for <strong className="text-indigo-700">{req.wantedSkill?.skillName}</strong>
                          </>
                        ) : (
                          <>
                            You offered <strong className="text-indigo-700">{req.offeredSkill?.skillName}</strong>{' '}
                            to learn <strong className="text-emerald-700">{req.wantedSkill?.skillName}</strong>
                          </>
                        )}
                      </p>

                      {req.message && (
                        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                          &ldquo;{req.message}&rdquo;
                        </p>
                      )}
                      <p className="mt-2 text-xs text-slate-400">
                        Sent {formatDateTime(req.createdAt, user?.timezone)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {req.status === 'Pending' && isIncoming && (
                      <>
                        <Button
                          size="sm"
                          loading={busyId === req._id}
                          onClick={() => handleStatusChange(req._id, 'Accepted')}
                        >
                          <Check className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={busyId === req._id}
                          onClick={() => handleStatusChange(req._id, 'Declined')}
                        >
                          <X className="h-4 w-4" />
                          Decline
                        </Button>
                      </>
                    )}

                    {req.status === 'Pending' && !isIncoming && (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busyId === req._id}
                        onClick={() => handleStatusChange(req._id, 'Cancelled')}
                      >
                        Cancel Request
                      </Button>
                    )}

                    {req.status === 'Accepted' && (
                      <Button size="sm" onClick={() => setScheduleReq(req)}>
                        <Calendar className="h-4 w-4" />
                        Schedule Session
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SessionModal
        isOpen={Boolean(scheduleReq)}
        onClose={() => setScheduleReq(null)}
        acceptedRequests={scheduleReq ? [scheduleReq] : []}
        initialRequest={scheduleReq}
        userTimezone={user?.timezone}
        onSaved={() =>
          setSuccess('Learning session proposed! Manage it anytime under Learning Sessions.')
        }
      />
    </div>
  );
}
