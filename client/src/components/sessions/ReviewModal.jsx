import { useState } from 'react';
import { Star } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import * as sessionService from '../../services/sessionService';

export default function ReviewModal({ isOpen, onClose, session, partnerName, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const review = await sessionService.submitSessionReview(session._id, {
        rating,
        comment: comment.trim(),
      });
      onSubmitted?.(review);
      onClose();
    } catch (err) {
      setError(err.userMessage || 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Review Exchange with ${partnerName || 'Partner'}`}
      subtitle={session ? `Session: ${session.title}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} onClose={() => setError('')} />

        <div>
          <span className="block text-sm font-medium text-slate-700">Rating</span>
          <div className="mt-2 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`Rate ${value} out of 5`}
                className="rounded-lg p-1.5 hover:bg-amber-50"
              >
                <Star
                  className={`h-7 w-7 ${
                    value <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-sm font-semibold text-slate-700">{rating} / 5</span>
          </div>
        </div>

        <div>
          <label htmlFor="review-comment" className="block text-sm font-medium text-slate-700">
            Feedback (Optional)
          </label>
          <textarea
            id="review-comment"
            rows={4}
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the session structure, communication, and clarity?"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Submit Review
          </Button>
        </div>
      </form>
    </Modal>
  );
}
