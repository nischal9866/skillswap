import { useEffect, useState } from 'react';
import { Globe, MapPin, Send, Star } from 'lucide-react';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Spinner from '../common/Spinner';
import * as sessionService from '../../services/sessionService';
import { formatDateTime } from '../../utils/formatters';

export default function PartnerDetailsModal({ isOpen, onClose, match, onRequestExchange }) {
  const partner = match?.partner;
  const [reviewsData, setReviewsData] = useState({ reviews: [], reputation: { averageRating: 0, reviewCount: 0 } });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !partner?._id) return;
    let active = true;
    setLoading(true);
    sessionService
      .getUserReviews(partner._id)
      .then((res) => {
        if (active) setReviewsData(res);
      })
      .catch(() => {
        if (active) setReviewsData({ reviews: [], reputation: { averageRating: 0, reviewCount: 0 } });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, partner?._id]);

  if (!partner) return null;
  const locationLabel = [partner.location?.city, partner.location?.country].filter(Boolean).join(', ');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={partner.fullName}
      subtitle="Partner profile & peer reviews"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <Avatar src={partner.avatarUrl} name={partner.fullName} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                {locationLabel && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {locationLabel}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" />
                  {partner.timezone || 'UTC'}
                </span>
                <span>• {partner.preferredMode}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(partner.languages || []).map((lang) => (
                  <Badge key={lang} tone="neutral">
                    {lang}
                  </Badge>
                ))}
                {partner.reputation?.reviewCount > 0 && (
                  <Badge tone="amber">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {partner.reputation.averageRating.toFixed(1)} ({partner.reputation.reviewCount})
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => {
              onClose();
              onRequestExchange(match);
            }}
          >
            <Send className="h-3.5 w-3.5" />
            Request Exchange
          </Button>
        </div>

        {partner.bio && (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
            {partner.bio}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills Offered</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(partner.skillsOffered || []).map((s) => (
                <Badge key={s._id || s.canonicalSlug} tone="emerald">
                  {s.skillName} · {s.proficiencyLevel}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills Wanted</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(partner.skillsWanted || []).map((s) => (
                <Badge key={s._id || s.canonicalSlug} tone="blue">
                  {s.skillName} · {s.currentLevel}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {(partner.availability || []).length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Availability</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {partner.availability.map((a, idx) => (
                <Badge key={`${a.day}-${a.slot}-${idx}`} tone="neutral">
                  {a.day} {a.slot}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-slate-200 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Peer Reviews ({reviewsData.reviews.length})
          </p>
          {loading ? (
            <Spinner label="Loading reviews..." />
          ) : reviewsData.reviews.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">No reviews recorded yet.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {reviewsData.reviews.slice(0, 4).map((review) => (
                <div key={review._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {review.reviewer?.fullName} · {review.session?.skillName}
                    </span>
                    <span className="font-medium text-amber-700">{review.rating}/5</span>
                  </div>
                  {review.comment && <p className="mt-1 text-xs text-slate-600">{review.comment}</p>}
                  <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(review.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
