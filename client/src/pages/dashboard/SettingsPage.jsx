import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { COMMON_TIMEZONES, LEARNING_MODES } from '../../constants';
import * as userService from '../../services/userService';
import AvailabilityGrid from '../../components/forms/AvailabilityGrid';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';

export default function SettingsPage() {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.location?.city || '');
  const [country, setCountry] = useState(user?.location?.country || '');
  const [languagesText, setLanguagesText] = useState((user?.languages || ['English']).join(', '));
  const [preferredMode, setPreferredMode] = useState(user?.preferredMode || 'Online');
  const [timezone, setTimezone] = useState(user?.timezone || 'UTC');
  const [availability, setAvailability] = useState(user?.availability || []);
  const [discoverable, setDiscoverable] = useState(user?.discoverable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const languages = languagesText
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);

      const updated = await userService.updateMyProfile({
        fullName: fullName.trim(),
        avatarUrl: avatarUrl.trim(),
        bio: bio.trim(),
        location: { city: city.trim(), country: country.trim() },
        languages: languages.length > 0 ? languages : ['English'],
        preferredMode,
        timezone,
        availability,
        discoverable,
      });
      setUser(updated);
      setSuccess('Settings and profile updated successfully.');
    } catch (err) {
      setError(err.userMessage || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile &amp; Account Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your profile, timezone, availability, and discovery privacy up to date.
        </p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-name" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="set-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-avatar" className="block text-sm font-medium text-slate-700">
              Profile Image URL
            </label>
            <input
              id="set-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-bio" className="block text-sm font-medium text-slate-700">
            Short Biography
          </label>
          <textarea
            id="set-bio"
            rows={3}
            maxLength={600}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-city" className="block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              id="set-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-country" className="block text-sm font-medium text-slate-700">
              Country
            </label>
            <input
              id="set-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="set-lang" className="block text-sm font-medium text-slate-700">
              Languages
            </label>
            <input
              id="set-lang"
              type="text"
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="set-mode" className="block text-sm font-medium text-slate-700">
              Preferred Mode
            </label>
            <select
              id="set-mode"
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
            <label htmlFor="set-tz" className="block text-sm font-medium text-slate-700">
              Time Zone
            </label>
            <select
              id="set-tz"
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

        <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <input
            type="checkbox"
            checked={discoverable}
            onChange={(e) => setDiscoverable(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <div>
            <span className="block text-sm font-medium text-slate-900">
              Allow partner discovery
            </span>
            <span className="block text-xs text-slate-500">
              When disabled, your profile is hidden from matching recommendations and new exchange requests.
            </span>
          </div>
        </label>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
