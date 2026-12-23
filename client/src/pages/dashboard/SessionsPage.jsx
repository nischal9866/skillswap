import { useCallback, useEffect, useState } from 'react';
import { Calendar, Check, Clock, Edit3, Plus, Star, Video, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import * as sessionService from '../../services/sessionService';
import * as exchangeService from '../../services/exchangeService';
import { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import SessionModal from '../../components/sessions/SessionModal';
import ReviewModal from '../../components/sessions/ReviewModal';
import { formatDateTime } from '../../utils/formatters';

export default function SessionsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [acceptedRequests, setAcceptedRequests] = useState([]);
  const [filterTab, setFilterTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sessionsData, acceptedData] = await Promise.all([
        sessionService.listSessions(),
        exchangeService.listExchangeRequests({ status: 'Accepted' }),
      ]);
      setSessions(sessionsData);
      setAcceptedRequests(acceptedData);
    } catch (err) {
      setError(err.userMessage || 'Unable to load learning sessions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleStatusUpdate(sessionId, status) {
    setError('');
    setSuccess('');
    setBusyId(sessionId);
    try {
      const updated = await sessionService.updateSession(sessionId, { status });
      setSessions((prev) => prev.map((s) => (s._id === sessionId ? updated : s)));
      setSuccess(`Session marked as ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err.userMessage || 'Unable to update session.');
    } finally {
      setBusyId(null);
    }
  }

  const filteredSessions = sessions.filter((s) => {
    if (filterTab === 'upcoming') return s.status === 'Proposed' || s.status === 'Confirmed';
    if (filterTab === 'past') return s.status === 'Completed' || s.status === 'Cancelled';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Learning Sessions</h1>
          <p className="mt-1 text-sm text-slate-600">
            Propose, confirm, reschedule, complete, and review your skill exchange sessions.
          </p>
        </div>
        {acceptedRequests.length > 0 && (
          <Button
            onClick={() => {
              setEditingSession(null);
              setSessionModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Propose Session
          </Button>
        )}
      </div>

      <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5">
        {[
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'past', label: 'Past & Cancelled' },
          { id: 'all', label: 'All Sessions' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterTab(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filterTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <Spinner label="Loading sessions..." />
      ) : filteredSessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No sessions in this view"
          description={
            acceptedRequests.length > 0
              ? 'You have accepted exchanges ready to schedule. Propose a session to get started.'
              : 'Accept an exchange request first, then schedule your learning sessions here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredSessions.map((session) => {
            const partner = session.participants?.find((p) => String(p._id) !== String(user?._id));
            const isProposer = String(session.proposer?._id || session.proposer) === String(user?._id);

            return (
              <div key={session._id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-sm font-semibold text-slate-900">{session.title}</h2>
                      <StatusBadge status={session.status} />
                    </div>
                    <p className="text-xs text-slate-600">
                      Skill: <strong className="text-slate-900">{session.skillName}</strong> · Teacher:{' '}
                      <strong>{session.teacher?.fullName}</strong> · Learner:{' '}
                      <strong>{session.learner?.fullName}</strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(session.scheduledStart, user?.timezone)} ({session.durationMinutes} min)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5" />
                        {session.mode}
                        {session.meetingDetails ? ` — ${session.meetingDetails}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {session.status === 'Proposed' && !isProposer && (
                      <Button
                        size="sm"
                        loading={busyId === session._id}
                        onClick={() => handleStatusUpdate(session._id, 'Confirmed')}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Confirm
                      </Button>
                    )}

                    {(session.status === 'Proposed' || session.status === 'Confirmed') && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setEditingSession(session);
                            setSessionModalOpen(true);
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Reschedule
                        </Button>
                        {session.status === 'Confirmed' && (
                          <Button
                            size="sm"
                            loading={busyId === session._id}
                            onClick={() => handleStatusUpdate(session._id, 'Completed')}
                          >
                            Mark Completed
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === session._id}
                          onClick={() => handleStatusUpdate(session._id, 'Cancelled')}
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      </>
                    )}

                    {session.status === 'Completed' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setReviewTarget({ session, partnerName: partner?.fullName || 'Partner' })
                        }
                      >
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        Leave Review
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
        isOpen={sessionModalOpen}
        onClose={() => {
          setSessionModalOpen(false);
          setEditingSession(null);
        }}
        acceptedRequests={acceptedRequests}
        editingSession={editingSession}
        userTimezone={user?.timezone}
        onSaved={(saved) => {
          setSessions((prev) => {
            const exists = prev.some((s) => s._id === saved._id);
            return exists ? prev.map((s) => (s._id === saved._id ? saved : s)) : [saved, ...prev];
          });
          setSuccess(editingSession ? 'Session updated successfully.' : 'Session proposed successfully.');
        }}
      />

      <ReviewModal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        session={reviewTarget?.session}
        partnerName={reviewTarget?.partnerName}
        onSubmitted={() => setSuccess('Thank you! Your peer review has been recorded.')}
      />
    </div>
  );
}
