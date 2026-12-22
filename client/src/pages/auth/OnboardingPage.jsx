import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { COMMON_TIMEZONES, LEARNING_MODES } from '../../constants';
import * as userService from '../../services/userService';
import * as skillService from '../../services/skillService';
import AvailabilityGrid from '../../components/forms/AvailabilityGrid';
import SkillFormModal from '../../components/skills/SkillFormModal';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.location?.city || '');
  const [country, setCountry] = useState(user?.location?.country || '');
  const [languagesText, setLanguagesText] = useState((user?.languages || ['English']).join(', '));
  const [preferredMode, setPreferredMode] = useState(user?.preferredMode || 'Online');
  const [timezone, setTimezone] = useState(user?.timezone || 'UTC');
  const [availability, setAvailability] = useState(user?.availability || []);
  const [skillModalMode, setSkillModalMode] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSaveProfileStep(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const languages = languagesText
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);

      const updated = await userService.updateMyProfile({
        bio: bio.trim(),
        location: { city: city.trim(), country: country.trim() },
        languages: languages.length > 0 ? languages : ['English'],
        preferredMode,
        timezone,
        availability,
      });
      setUser(updated);
      setStep(2);
    } catch (err) {
      setError(err.userMessage || 'Unable to save profile details.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSkill(skillId) {
    setError('');
    try {
      const updated = await skillService.deleteUserSkill(skillId);
      setUser(updated);
    } catch (err) {
      setError(err.userMessage || 'Failed to remove skill.');
    }
  }

  async function handleFinishOnboarding() {
    setError('');
    setSaving(true);
    try {
      const updated = await userService.updateMyProfile({ onboardingCompleted: true });
      setUser(updated);
      navigate('/discover', { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Unable to complete onboarding.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Complete Your SkillSwap Onboarding</h1>
        <p className="mt-1 text-sm text-slate-600">
          Set up your learning preferences and add skills so our matching engine can find reciprocal partners.
        </p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-4">
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
            step === 1
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>1. Profile &amp; Availability</span>
        </div>
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
            step === 2
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
              : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          <span>2. Skills Offered &amp; Wanted</span>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {step === 1 ? (
        <form onSubmit={handleSaveProfileStep} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <label htmlFor="onb-bio" className="block text-sm font-medium text-slate-700">
              Short Biography
            </label>
            <textarea
              id="onb-bio"
              rows={3}
              maxLength={600}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell partners about your background and what motivates you to swap skills."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="onb-city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="onb-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Kathmandu"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="onb-country" className="block text-sm font-medium text-slate-700">
                Country
              </label>
              <input
                id="onb-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g., Nepal"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="onb-languages" className="block text-sm font-medium text-slate-700">
                Languages (comma-separated)
              </label>
              <input
                id="onb-languages"
                type="text"
                value={languagesText}
                onChange={(e) => setLanguagesText(e.target.value)}
                placeholder="English, Spanish"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="onb-mode" className="block text-sm font-medium text-slate-700">
                Preferred Mode
              </label>
              <select
                id="onb-mode"
                value={preferredMode}
                onChange={(e) => setPreferredMode(e.target.value)}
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
              <label htmlFor="onb-tz" className="block text-sm font-medium text-slate-700">
                Time Zone
              </label>
              <select
                id="onb-tz"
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
            <p className="mb-2 block text-sm font-medium text-slate-700">Weekly Availability</p>
            <AvailabilityGrid value={availability} onChange={setAvailability} />
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save &amp; Continue to Skills
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          {/* Skills Offered */}
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Skills You Can Teach</h2>
                <p className="text-xs text-slate-500">Add at least one skill you can share with others.</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setSkillModalMode('offered')}>
                <Plus className="h-4 w-4" /> Add Offered Skill
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              {(user?.skillsOffered || []).length === 0 ? (
                <p className="text-sm text-slate-500">No teaching skills added yet.</p>
              ) : (
                user.skillsOffered.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">{s.skillName}</span>
                      <Badge tone="emerald">{s.proficiencyLevel}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s._id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Skills Wanted */}
          <div className="border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Skills You Want to Learn</h2>
                <p className="text-xs text-slate-500">Add at least one skill you want to learn in exchange.</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setSkillModalMode('wanted')}>
                <Plus className="h-4 w-4" /> Add Wanted Skill
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              {(user?.skillsWanted || []).length === 0 ? (
                <p className="text-sm text-slate-500">No learning skills added yet.</p>
              ) : (
                user.skillsWanted.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">{s.skillName}</span>
                      <Badge tone="indigo">{s.currentLevel}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s._id)}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-5">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back to Profile
            </Button>
            <Button onClick={handleFinishOnboarding} loading={saving}>
              Complete Onboarding &amp; Find Partners
            </Button>
          </div>
        </div>
      )}

      <SkillFormModal
        isOpen={Boolean(skillModalMode)}
        onClose={() => setSkillModalMode(null)}
        mode={skillModalMode || 'offered'}
        onSaved={(updatedUser) => setUser(updatedUser)}
      />
    </div>
  );
}
