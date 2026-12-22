import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, ChevronDown, ChevronUp, MapPin, Send, Star } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { getScoreTone } from '../../utils/formatters';

export default function MatchCard({ match, onRequestExchange }) {
  const { partner, compatibility } = match;
  const [showBreakdown, setShowBreakdown] = useState(false);

  const locationLabel = [partner.location?.city, partner.location?.country].filter(Boolean).join(', ');
  const b = compatibility.breakdown;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar src={partner.avatarUrl} name={partner.fullName} size="md" />
            <div>
              <Link
                to={`/users/${partner._id}`}
                className="text-base font-semibold text-slate-900 hover:text-indigo-600"
              >
                {partner.fullName}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {locationLabel && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {locationLabel}
                  </span>
                )}
                <span>• {partner.preferredMode}</span>
                {partner.reputation?.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {partner.reputation.averageRating.toFixed(1)} ({partner.reputation.reviewCount})
                  </span>
                )}
              </div>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-bold ${getScoreTone(
              compatibility.score
            )}`}
          >
            {compatibility.score}% Match
          </span>
        </div>

        {partner.bio && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{partner.bio}</p>}

        {/* Two-way Skill Exchange Box */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              They Can Teach You
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {compatibility.partnerTeachesMe.map((s) => (
                <Badge key={s.canonicalSlug} tone="emerald">
                  {s.skillName} ({s.teacherLevel})
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              You Can Teach Them
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {compatibility.iTeachPartner.map((s) => (
                <Badge key={s.canonicalSlug} tone="indigo">
                  {s.skillName} ({s.learnerLevel} learner)
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Explainable Reasons */}
        <ul className="mt-3 space-y-1 text-xs text-slate-600">
          {compatibility.matchReasons.slice(0, 3).map((reason) => (
            <li key={reason} className="flex items-center gap-1.5">
              <ArrowLeftRight className="h-3 w-3 shrink-0 text-indigo-500" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        {/* Expandable 100-point Breakdown */}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowBreakdown((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <span>{showBreakdown ? 'Hide' : 'View'} compatibility breakdown</span>
            {showBreakdown ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showBreakdown && (
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div>Reciprocal Skills: {b.reciprocalCompatibility}/40</div>
              <div>Proficiency Fit: {b.proficiencySuitability}/20</div>
              <div>Availability Overlap: {b.availabilityCompatibility}/15</div>
              <div>Format Fit: {b.learningFormatCompatibility}/10</div>
              <div>Language Fit: {b.languageCompatibility}/10</div>
              <div>Reputation: {b.reputationReliability}/5</div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <Link
          to={`/users/${partner._id}`}
          className="text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          View Profile
        </Link>
        <Button size="sm" onClick={() => onRequestExchange(match)}>
          <Send className="h-3.5 w-3.5" />
          Request Exchange
        </Button>
      </div>
    </div>
  );
}
