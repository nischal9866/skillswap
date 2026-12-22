import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Globe, MapPin, Send, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import * as userService from '../../services/userService';
import * as sessionService from '../../services/sessionService';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';
import Spinner from '../../components/common/Spinner';
import RequestModal from '../../components/requests/RequestModal';
import { formatDateTime, formatJoinedDate } from '../../utils/formatters';

export default function PublicProfilePage() {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviewsData, setReviewsData] = useState({ reviews: [], reputation: { averageRating: 0, reviewCount: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState('');

  const isOwnProfile = currentUser && String(currentUser._id) === String(id);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [userData, revData] = await Promise.all([
          userService.getPublicProfile(id),
          sessionService.getUserReviews(id),
        ]);
        if (!active) return;
        setProfile(userData);
        setReviewsData(revData);
      } catch (err) {
        if (!active) return;
        setError(err.userMessage || 'Unable to load profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner label="Loading user profile..." />;
  if (error) return <Alert type="error" message={error} className="mx-auto max-w-4xl my-8" />;
  if (!profile) return null;

  const locationStr = [profile.location?.city, profile.location?.country].filter(Boolean).join(', ');

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Alert type="success" message={requestSuccess} onClose={() => setRequestSuccess('')} />

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <Avatar src={profile.avatarUrl} name={profile.fullName} size="xl" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{profile.fullName}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                {locationStr && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {locationStr}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-4 w-4" />
                  {profile.timezone || 'UTC'}
                </span>
                <span>• {profile.preferredMode}</span>
                {profile.createdAt && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Joined {formatJoinedDate(profile.createdAt)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {(profile.languages || []).map((lang) => (
                  <Badge key={lang} tone="neutral">
                    {lang}
                  </Badge>
                ))}
                {reviewsData.reputation?.reviewCount > 0 && (
                  <Badge tone="amber">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {reviewsData.reputation.averageRating.toFixed(1)} ({reviewsData.reputation.reviewCount} reviews)
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 gap-3">
            {isOwnProfile ? (
              <Link
                to="/settings"
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Edit Profile
              </Link>
            ) : isAuthenticated ? (
              <Button onClick={() => setRequestOpen(true)}>
                <Send className="h-4 w-4" />
                Request Exchange
              </Button>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Login to Request Exchange
              </Link>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="mt-5 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
            {profile.bio}
          </p>
        )}
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Skills Offered</h2>
          <div className="mt-4 space-y-3">
            {(profile.skillsOffered || []).length === 0 ? (
              <p className="text-sm text-slate-500">No offered skills listed yet.</p>
            ) : (
              profile.skillsOffered.map((s) => (
                <div key={s._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{s.skillName}</span>
                    <Badge tone="emerald">{s.proficiencyLevel}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {s.category} • {s.preferredFormat}
                  </p>
                  {s.description && <p className="mt-2 text-xs text-slate-600">{s.description}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Skills Wanted</h2>
          <div className="mt-4 space-y-3">
            {(profile.skillsWanted || []).length === 0 ? (
              <p className="text-sm text-slate-500">No learning goals listed yet.</p>
            ) : (
              profile.skillsWanted.map((s) => (
                <div key={s._id} className="rounded-lg border border-slate-100 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{s.skillName}</span>
                    <Badge tone="indigo">{s.currentLevel}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{s.category}</p>
                  {s.learningGoal && <p className="mt-2 text-xs text-slate-600">{s.learningGoal}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Availability & Reviews */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Availability</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(profile.availability || []).length === 0 ? (
              <p className="text-sm text-slate-500">Flexible / Not specified</p>
            ) : (
              profile.availability.map((a, idx) => (
                <Badge key={`${a.day}-${a.slot}-${idx}`} tone="neutral">
                  {a.day} {a.slot}
                </Badge>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            Peer Reviews ({reviewsData.reviews.length})
          </h2>
          <div className="mt-4 space-y-4">
            {reviewsData.reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet.</p>
            ) : (
              reviewsData.reviews.map((review) => (
                <div key={review._id} className="border-b border-slate-100 pb-4 last:border-none last:pb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={review.reviewer?.avatarUrl} name={review.reviewer?.fullName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{review.reviewer?.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {review.session?.skillName} • {formatDateTime(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge tone="amber">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {review.rating}/5
                    </Badge>
                  </div>
                  {review.comment && <p className="mt-2 text-sm text-slate-600">{review.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <RequestModal
        isOpen={requestOpen}
        onClose={() => setRequestOpen(false)}
        partner={profile}
        onSuccess={() => setRequestSuccess(`Exchange request sent to ${profile.fullName}!`)}
      />
    </div>
  );
}
