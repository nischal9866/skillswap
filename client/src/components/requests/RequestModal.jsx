import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { LEARNING_MODES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import * as exchangeService from '../../services/exchangeService';

export default function RequestModal({ isOpen, onClose, partner, suggestedOfferedSlug = '', suggestedWantedSlug = '', onSuccess }) {
  const { user } = useAuth();
  const [offeredSkillSlug, setOfferedSkillSlug] = useState('');
  const [wantedSkillSlug, setWantedSkillSlug] = useState('');
  const [proposedMode, setProposedMode] = useState('Online');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const myOffered = user?.skillsOffered || [];
  const partnerOffered = partner?.skillsOffered || [];

  useEffect(() => {
    if (!isOpen || !partner) return;
    setError('');
    setOfferedSkillSlug(suggestedOfferedSlug || myOffered[0]?.canonicalSlug || '');
    setWantedSkillSlug(suggestedWantedSlug || partnerOffered[0]?.canonicalSlug || '');
    setProposedMode(partner.preferredMode || user?.preferredMode || 'Online');
    setMessage('');
  }, [isOpen, partner, suggestedOfferedSlug, suggestedWantedSlug, myOffered, partnerOffered, user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!offeredSkillSlug || !wantedSkillSlug) {
      setError('Please select both the skill you offer and the skill you want to learn.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await exchangeService.createExchangeRequest({
        recipientId: partner._id,
        offeredSkillSlug,
        wantedSkillSlug,
        proposedMode,
        message: message.trim(),
      });
      onSuccess?.(created);
      onClose();
    } catch (err) {
      setError(err.userMessage || 'Failed to send exchange request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Request Skill Exchange with ${partner?.fullName || 'Partner'}`}
      subtitle="Propose which skills you want to trade."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} onClose={() => setError('')} />

        {myOffered.length === 0 ? (
          <Alert
            type="info"
            message="You need to add at least one skill you can teach under My Skills before sending a request."
          />
        ) : (
          <>
            <div>
              <label htmlFor="req-offered" className="block text-sm font-medium text-slate-700">
                Skill You Will Teach
              </label>
              <select
                id="req-offered"
                value={offeredSkillSlug}
                onChange={(e) => setOfferedSkillSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {myOffered.map((s) => (
                  <option key={s.canonicalSlug} value={s.canonicalSlug}>
                    {s.skillName} ({s.proficiencyLevel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="req-wanted" className="block text-sm font-medium text-slate-700">
                Skill You Want to Learn from {partner?.fullName}
              </label>
              <select
                id="req-wanted"
                value={wantedSkillSlug}
                onChange={(e) => setWantedSkillSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {partnerOffered.map((s) => (
                  <option key={s.canonicalSlug} value={s.canonicalSlug}>
                    {s.skillName} ({s.proficiencyLevel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="req-mode" className="block text-sm font-medium text-slate-700">
                Proposed Mode
              </label>
              <select
                id="req-mode"
                value={proposedMode}
                onChange={(e) => setProposedMode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {LEARNING_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="req-message" className="block text-sm font-medium text-slate-700">
                Introduction Message
              </label>
              <textarea
                id="req-message"
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your learning goals and suggested weekly availability..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          {myOffered.length > 0 && partnerOffered.length > 0 && (
            <Button type="submit" loading={submitting}>
              Send Request
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
