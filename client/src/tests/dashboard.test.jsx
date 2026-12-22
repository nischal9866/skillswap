import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import * as authService from '../services/authService';
import * as userService from '../services/userService';
import * as skillService from '../services/skillService';
import * as matchService from '../services/matchService';
import * as exchangeService from '../services/exchangeService';
import * as sessionService from '../services/sessionService';

vi.mock('../services/authService');
vi.mock('../services/userService');
vi.mock('../services/skillService');
vi.mock('../services/matchService');
vi.mock('../services/exchangeService');
vi.mock('../services/sessionService');

const mockUser = {
  _id: 'user-a',
  fullName: 'Alice Python',
  email: 'alice@example.com',
  bio: 'Full-stack engineer',
  location: { city: 'Kathmandu', country: 'Nepal' },
  languages: ['English'],
  preferredMode: 'Online',
  timezone: 'UTC',
  availability: [{ day: 'Mon', slot: 'Evening' }],
  discoverable: true,
  onboardingCompleted: true,
  reputation: { averageRating: 4.9, reviewCount: 3 },
  skillsOffered: [
    {
      _id: 'off-1',
      skillName: 'Python Programming',
      canonicalSlug: 'python-programming',
      category: 'Programming and Technology',
      proficiencyLevel: 'Expert',
      preferredFormat: 'Online',
      description: 'Backend APIs',
    },
  ],
  skillsWanted: [
    {
      _id: 'want-1',
      skillName: 'Graphic Design',
      canonicalSlug: 'graphic-design',
      category: 'Design and Creativity',
      currentLevel: 'Beginner',
      learningGoal: 'Design UI assets',
    },
  ],
};

function renderAuthenticated(route) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Frontend Core Workflows (Skills, Profile, Matching, Requests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getCurrentUser.mockResolvedValue(mockUser);
    skillService.listCatalogueSkills.mockResolvedValue([
      { _id: 'cat-1', name: 'React.js', category: 'Programming and Technology' },
    ]);
    sessionService.listSessions.mockResolvedValue([]);
  });

  it('updates profile in SettingsPage and displays confirmation message', async () => {
    const user = userEvent.setup();
    userService.updateMyProfile.mockResolvedValueOnce({ ...mockUser, bio: 'Updated bio text' });

    renderAuthenticated('/settings');
    await screen.findByRole('heading', { name: /profile & account settings/i });

    const bioInput = screen.getByLabelText(/short biography/i);
    await user.clear(bioInput);
    await user.type(bioInput, 'Updated bio text');
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Settings and profile updated successfully.'
    );
  });

  it('adds and deletes skills in MySkillsPage', async () => {
    const user = userEvent.setup();
    skillService.addOfferedSkill.mockResolvedValueOnce({
      ...mockUser,
      skillsOffered: [
        ...mockUser.skillsOffered,
        {
          _id: 'off-2',
          skillName: 'React.js',
          canonicalSlug: 'react-js',
          category: 'Programming and Technology',
          proficiencyLevel: 'Advanced',
          preferredFormat: 'Online',
        },
      ],
    });
    skillService.deleteUserSkill.mockResolvedValueOnce({
      ...mockUser,
      skillsOffered: mockUser.skillsOffered,
    });

    renderAuthenticated('/skills');
    await screen.findByText('Python Programming');

    await user.click(screen.getByRole('button', { name: /add offered/i }));
    await user.type(screen.getByLabelText(/skill name/i), 'React.js');
    await user.click(screen.getByRole('button', { name: /add skill/i }));

    expect(await screen.findByText('React.js')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete react\.js/i }));
    await waitFor(() => {
      expect(screen.queryByText('React.js')).not.toBeInTheDocument();
    });
  });

  it('renders loading state, matching results with score breakdown, and error fallback in DiscoverPartnersPage', async () => {
    const user = userEvent.setup();
    let resolveMatches;
    matchService.getMatches.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveMatches = resolve;
      })
    );

    renderAuthenticated('/discover');
    expect(await screen.findByText(/calculating reciprocal compatibility/i)).toBeInTheDocument();

    resolveMatches({
      matches: [
        {
          partner: {
            _id: 'user-b',
            fullName: 'Bob Designer',
            location: { city: 'London', country: 'UK' },
            preferredMode: 'Online',
            languages: ['English'],
            skillsOffered: [
              {
                _id: 'b-off-1',
                skillName: 'Graphic Design',
                canonicalSlug: 'graphic-design',
                proficiencyLevel: 'Advanced',
              },
            ],
            reputation: { averageRating: 5, reviewCount: 2 },
          },
          compatibility: {
            score: 95,
            breakdown: {
              reciprocalCompatibility: 40,
              proficiencySuitability: 20,
              availabilityCompatibility: 15,
              learningFormatCompatibility: 10,
              languageCompatibility: 10,
              reputationReliability: 0,
            },
            partnerTeachesMe: [
              { canonicalSlug: 'graphic-design', skillName: 'Graphic Design', teacherLevel: 'Advanced' },
            ],
            iTeachPartner: [
              { canonicalSlug: 'python-programming', skillName: 'Python Programming', learnerLevel: 'Beginner' },
            ],
            matchReasons: ['Can teach you Graphic Design', 'Wants to learn Python Programming from you'],
          },
        },
      ],
      pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
      needsSkillsSetup: false,
    });

    expect(await screen.findByText('Bob Designer')).toBeInTheDocument();
    expect(screen.getByText('95% Match')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /view compatibility breakdown/i }));
    expect(screen.getByText(/reciprocal skills: 40\/40/i)).toBeInTheDocument();
  });

  it('displays error message when matching API fails', async () => {
    matchService.getMatches.mockRejectedValueOnce({ userMessage: 'Unable to load learning partner matches.' });

    renderAuthenticated('/discover');
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load learning partner matches.');
  });

  it('accepts an incoming exchange request in ExchangeRequestsPage', async () => {
    const user = userEvent.setup();
    const pendingReq = {
      _id: 'req-1',
      sender: { _id: 'user-b', fullName: 'Bob Designer' },
      recipient: { _id: 'user-a', fullName: 'Alice Python' },
      offeredSkill: { skillName: 'Graphic Design', canonicalSlug: 'graphic-design' },
      wantedSkill: { skillName: 'Python Programming', canonicalSlug: 'python-programming' },
      proposedMode: 'Online',
      message: 'Happy to swap lessons!',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    exchangeService.listExchangeRequests.mockResolvedValueOnce([pendingReq]);
    exchangeService.updateExchangeRequestStatus.mockResolvedValueOnce({
      ...pendingReq,
      status: 'Accepted',
    });

    renderAuthenticated('/requests');
    expect(await screen.findByText('Bob Designer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^accept$/i }));
    expect(await screen.findByRole('status')).toHaveTextContent('Exchange request accepted.');
    expect(screen.getByRole('button', { name: /schedule session/i })).toBeInTheDocument();
  });
});
