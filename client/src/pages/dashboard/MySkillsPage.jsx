import { useState } from 'react';
import { BookOpen, Edit2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import * as skillService from '../../services/skillService';
import SkillFormModal from '../../components/skills/SkillFormModal';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

export default function MySkillsPage() {
  const { user, setUser } = useAuth();
  const [modalState, setModalState] = useState({ open: false, mode: 'offered', skill: null });
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const offered = user?.skillsOffered || [];
  const wanted = user?.skillsWanted || [];

  async function handleDelete(skillId) {
    setError('');
    setSuccess('');
    setBusyId(skillId);
    try {
      const updatedUser = await skillService.deleteUserSkill(skillId);
      setUser(updatedUser);
      setSuccess('Skill removed from your profile.');
    } catch (err) {
      setError(err.userMessage || 'Unable to delete skill.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Skills</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage the skills you can teach and the skills you want to learn. Duplicate canonical
          entries are automatically prevented.
        </p>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />
      <Alert type="success" message={success} onClose={() => setSuccess('')} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Skills Offered */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Skills I Can Teach ({offered.length})</h2>
              <p className="text-xs text-slate-500">Share your strengths and teaching format.</p>
            </div>
            <Button
              size="sm"
              onClick={() => setModalState({ open: true, mode: 'offered', skill: null })}
            >
              <Plus className="h-4 w-4" />
              Add Offered
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {offered.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No offered skills yet"
                description="Add a skill you can teach so others can match with you."
              />
            ) : (
              offered.map((skill) => (
                <div key={skill._id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{skill.skillName}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {skill.category} • {skill.preferredFormat}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="emerald">{skill.proficiencyLevel}</Badge>
                      <button
                        type="button"
                        aria-label={`Edit ${skill.skillName}`}
                        onClick={() => setModalState({ open: true, mode: 'offered', skill })}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === skill._id}
                        aria-label={`Delete ${skill.skillName}`}
                        onClick={() => handleDelete(skill._id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {skill.description && <p className="mt-2 text-xs text-slate-600">{skill.description}</p>}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Skills Wanted */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Skills I Want to Learn ({wanted.length})</h2>
              <p className="text-xs text-slate-500">Define your current level and learning goals.</p>
            </div>
            <Button
              size="sm"
              onClick={() => setModalState({ open: true, mode: 'wanted', skill: null })}
            >
              <Plus className="h-4 w-4" />
              Add Wanted
            </Button>
          </div>

          <div className="mt-4 space-y-3">
            {wanted.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No wanted skills yet"
                description="Add skills you want to learn to unlock reciprocal matching."
              />
            ) : (
              wanted.map((skill) => (
                <div key={skill._id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{skill.skillName}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{skill.category}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="indigo">{skill.currentLevel}</Badge>
                      <button
                        type="button"
                        aria-label={`Edit ${skill.skillName}`}
                        onClick={() => setModalState({ open: true, mode: 'wanted', skill })}
                        className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === skill._id}
                        aria-label={`Delete ${skill.skillName}`}
                        onClick={() => handleDelete(skill._id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {skill.learningGoal && <p className="mt-2 text-xs text-slate-600">{skill.learningGoal}</p>}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <SkillFormModal
        isOpen={modalState.open}
        onClose={() => setModalState({ open: false, mode: 'offered', skill: null })}
        mode={modalState.mode}
        initialSkill={modalState.skill}
        onSaved={(updatedUser) => {
          setUser(updatedUser);
          setSuccess(modalState.skill ? 'Skill updated successfully.' : 'Skill added successfully.');
        }}
      />
    </div>
  );
}
