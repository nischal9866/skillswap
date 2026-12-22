import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { LEARNING_MODES, PROFICIENCY_LEVELS, SKILL_CATEGORIES } from '../../constants';
import * as skillService from '../../services/skillService';

export default function SkillFormModal({
  isOpen,
  onClose,
  mode = 'offered', // 'offered' | 'wanted'
  initialSkill = null,
  onSaved,
}) {
  const isEditing = Boolean(initialSkill);
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState(mode === 'offered' ? 'Intermediate' : 'Beginner');
  const [preferredFormat, setPreferredFormat] = useState('Online');
  const [notes, setNotes] = useState('');
  const [catalogue, setCatalogue] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialSkill) {
      setSkillName(initialSkill.skillName || '');
      setCategory(initialSkill.category || SKILL_CATEGORIES[0]);
      setLevel(
        mode === 'offered'
          ? initialSkill.proficiencyLevel || 'Intermediate'
          : initialSkill.currentLevel || 'Beginner'
      );
      setPreferredFormat(initialSkill.preferredFormat || 'Online');
      setNotes(mode === 'offered' ? initialSkill.description || '' : initialSkill.learningGoal || '');
    } else {
      setSkillName('');
      setCategory(SKILL_CATEGORIES[0]);
      setLevel(mode === 'offered' ? 'Intermediate' : 'Beginner');
      setPreferredFormat('Online');
      setNotes('');
    }
    skillService
      .listCatalogueSkills()
      .then(setCatalogue)
      .catch(() => setCatalogue([]));
  }, [isOpen, initialSkill, mode]);

  const filteredSuggestions = catalogue
    .filter((item) => item.name.toLowerCase().includes(skillName.trim().toLowerCase()))
    .slice(0, 6);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (skillName.trim().length < 2) {
      setError('Skill name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      let updatedUser;
      if (isEditing) {
        const payload =
          mode === 'offered'
            ? {
                skillName: skillName.trim(),
                category,
                proficiencyLevel: level,
                preferredFormat,
                description: notes.trim(),
              }
            : {
                skillName: skillName.trim(),
                category,
                currentLevel: level,
                learningGoal: notes.trim(),
              };
        updatedUser = await skillService.updateUserSkill(initialSkill._id, payload);
      } else if (mode === 'offered') {
        updatedUser = await skillService.addOfferedSkill({
          skillName: skillName.trim(),
          category,
          proficiencyLevel: level,
          preferredFormat,
          description: notes.trim(),
        });
      } else {
        updatedUser = await skillService.addWantedSkill({
          skillName: skillName.trim(),
          category,
          currentLevel: level,
          learningGoal: notes.trim(),
        });
      }
      onSaved(updatedUser);
      onClose();
    } catch (err) {
      setError(err.userMessage || 'Unable to save skill.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isEditing
          ? `Edit ${mode === 'offered' ? 'Teaching' : 'Learning'} Skill`
          : `Add ${mode === 'offered' ? 'Skill I Can Teach' : 'Skill I Want to Learn'}`
      }
      subtitle="Canonical skill names help match you accurately with reciprocal partners."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert type="error" message={error} onClose={() => setError('')} />

        <div>
          <label htmlFor="skill-name" className="block text-sm font-medium text-slate-700">
            Skill Name
          </label>
          <input
            id="skill-name"
            type="text"
            required
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="e.g., Python Programming, Graphic Design, Spanish"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {skillName.trim().length > 0 && filteredSuggestions.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {filteredSuggestions.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => {
                    setSkillName(s.name);
                    setCategory(s.category);
                  }}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="skill-category" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <select
            id="skill-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="skill-level" className="block text-sm font-medium text-slate-700">
              {mode === 'offered' ? 'Proficiency Level' : 'Current Knowledge Level'}
            </label>
            <select
              id="skill-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {PROFICIENCY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {mode === 'offered' && (
            <div>
              <label htmlFor="skill-format" className="block text-sm font-medium text-slate-700">
                Preferred Teaching Format
              </label>
              <select
                id="skill-format"
                value={preferredFormat}
                onChange={(e) => setPreferredFormat(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {LEARNING_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="skill-notes" className="block text-sm font-medium text-slate-700">
            {mode === 'offered' ? 'Short Description' : 'Learning Goal'}
          </label>
          <textarea
            id="skill-notes"
            rows={3}
            maxLength={400}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              mode === 'offered'
                ? 'Describe your experience or what topics you enjoy teaching.'
                : 'Describe what you hope to build or achieve.'
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Add Skill'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
