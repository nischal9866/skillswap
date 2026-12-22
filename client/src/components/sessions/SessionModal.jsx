import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { COMMON_TIMEZONES, LEARNING_MODES } from '../../constants';
import * as sessionService from '../../services/sessionService';

export default function SessionModal({
  isOpen,
  onClose,
  acceptedRequests = [],
  initialRequest = null,
  editingSession = null,
  userTimezone = 'UTC',
  onSaved,
}) {
  const isReschedule = Boolean(editingSession);
  const [exchangeRequestId, setExchangeRequestId] = useState('');
  const [skillSlug, setSkillSlug] = useState('');
  const [title, setTitle] = useState('');
  const [dateTimeLocal, setDateTimeLocal] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [timezone, setTimezone] = useState(userTimezone || 'UTC');
  const [mode, setMode] = useState('Online');
  const [meetingDetails, setMeetingDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedRequest = acceptedRequests.find((r) => r._id === exchangeRequestId) || initialRequest;

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingSession) {
      setTitle(editingSession.title || '');
      const localISO = new Date(
        new Date(editingSession.scheduledStart).getTime() - new Date().getTimezoneOffset() * 60000
      )
        .toISOString()
        .slice(0, 16);
      setDateTimeLocal(localISO);
      setDurationMinutes(editingSession.durationMinutes || 60);
      setTimezone(editingSession.timezone || userTimezone || 'UTC');
      setMode(editingSession.mode || 'Online');
      setMeetingDetails(editingSession.meetingDetails || '');
    } else {
      const reqToUse = initialRequest || acceptedRequests[0];
      setExchangeRequestId(reqToUse?._id || '');
      setSkillSlug(reqToUse?.offeredSkill?.canonicalSlug || '');
      setTitle(reqToUse ? `${reqToUse.offeredSkill.skillName} Session` : '');
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const localISO = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setDateTimeLocal(localISO);
      setDurationMinutes(60);
      setTimezone(userTimezone || 'UTC');
      setMode(reqToUse?.proposedMode || 'Online');
      setMeetingDetails('');
    }
  }, [isOpen, editingSession, initialRequest, acceptedRequests, userTimezone]);

  useEffect(() => {
    if (!selectedRequest || isReschedule) return;
    const validSlugs = [
      selectedRequest.offeredSkill?.canonicalSlug,
      selectedRequest.wantedSkill?.canonicalSlug,
    ];
    if (!validSlugs.includes(skillSlug)) {
      setSkillSlug(selectedRequest.offeredSkill?.canonicalSlug || '');
    }
  }, [selectedRequest, skillSlug, isReschedule]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!dateTimeLocal) {
      setError('Please select a date and time.');
      return;
    }

    const isoStart = new Date(dateTimeLocal).toISOString();
    setSubmitting(true);
    try {
      let saved;
      if (isReschedule) {
        saved = await sessionService.updateSession(editingSession._id, {
          title: title.trim(),
          scheduledStart: isoStart,
          durationMinutes: Number(durationMinutes),
          timezone,
          mode,
          meetingDetails: meetingDetails.trim(),
        });
      } else {
        saved = await sessionService.createSession({
          exchangeRequestId,
          skillSlug,
          title: title.trim(),
          scheduledStart: isoStart,
          durationMinutes: Number(durationMinutes),
          timezone,
          mode,
          meetingDetails: meetingDetails.trim(),
        });
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err.userMessage || 'Unable to save learning session.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReschedule ? 'Reschedule / Edit Session' : 'Propose a Learning Session'}
      subtitle="Session times are stored in UTC and displayed in your local timezone."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} onClose={() => setError('')} />

        {!isReschedule && (
          <>
            <div>
              <label htmlFor="session-exchange" className="block text-sm font-medium text-slate-700">
                Accepted Exchange Partner
              </label>
              <select
                id="session-exchange"
                value={exchangeRequestId}
                onChange={(e) => setExchangeRequestId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {acceptedRequests.map((req) => (
                  <option key={req._id} value={req._id}>
                    {req.sender?.fullName} ↔ {req.recipient?.fullName} ({req.offeredSkill?.skillName} /{' '}
                    {req.wantedSkill?.skillName})
                  </option>
                ))}
              </select>
            </div>

            {selectedRequest && (
              <div>
                <label htmlFor="session-skill" className="block text-sm font-medium text-slate-700">
                  Skill Being Taught in This Session
                </label>
                <select
                  id="session-skill"
                  value={skillSlug}
                  onChange={(e) => {
                    const nextSlug = e.target.value;
                    setSkillSlug(nextSlug);
                    const skillName =
                      nextSlug === selectedRequest.offeredSkill.canonicalSlug
                        ? selectedRequest.offeredSkill.skillName
                        : selectedRequest.wantedSkill.skillName;
                    setTitle(`${skillName} Session`);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value={selectedRequest.offeredSkill.canonicalSlug}>
                    {selectedRequest.offeredSkill.skillName} (Taught by {selectedRequest.sender?.fullName})
                  </option>
                  <option value={selectedRequest.wantedSkill.canonicalSlug}>
                    {selectedRequest.wantedSkill.skillName} (Taught by {selectedRequest.recipient?.fullName})
                  </option>
                </select>
              </div>
            )}
          </>
        )}

        <div>
          <label htmlFor="session-title" className="block text-sm font-medium text-slate-700">
            Session Title
          </label>
          <input
            id="session-title"
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="session-start" className="block text-sm font-medium text-slate-700">
              Date & Starting Time
            </label>
            <input
              id="session-start"
              type="datetime-local"
              required
              value={dateTimeLocal}
              onChange={(e) => setDateTimeLocal(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="session-duration" className="block text-sm font-medium text-slate-700">
              Duration (minutes)
            </label>
            <select
              id="session-duration"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={90}>90 minutes</option>
              <option value={120}>120 minutes</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="session-mode" className="block text-sm font-medium text-slate-700">
              Learning Mode
            </label>
            <select
              id="session-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {LEARNING_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="session-tz" className="block text-sm font-medium text-slate-700">
              Reference Timezone
            </label>
            <select
              id="session-tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="session-details" className="block text-sm font-medium text-slate-700">
            Meeting Link or Location Details
          </label>
          <input
            id="session-details"
            type="text"
            value={meetingDetails}
            onChange={(e) => setMeetingDetails(e.target.value)}
            placeholder="e.g., https://meet.google.com/... or Central Library Study Room 2"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isReschedule ? 'Save Session Updates' : 'Propose Session'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
